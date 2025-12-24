document.addEventListener("DOMContentLoaded", function () {
  let isEditing = false;
  const positionId = $('#session-data').data('position-id');
  const userId = $('#session-data').data('user-id');
  let passwordPolicy = null;

  // 获取DOM元素
  const messageContainer = document.createElement('div');
  messageContainer.id = 'messageContainer';
  messageContainer.style.position = 'fixed';
  messageContainer.style.top = '20px';
  messageContainer.style.right = '20px';
  messageContainer.style.zIndex = '9999';
  document.body.appendChild(messageContainer);

  const usersTableBody = document.getElementById("usersTableBody");
  const addUserForm = document.getElementById("addUserForm");
  const editUserForm = document.getElementById("editUserForm");
  const changePasswordForm = document.getElementById("changePasswordForm");
  const addUserModal = new bootstrap.Modal(document.getElementById('addUserModal'));
  const editUserModal = new bootstrap.Modal(document.getElementById('editUserModal'));
  const changePasswordModal = new bootstrap.Modal(document.getElementById('changePasswordModal'));

  // 重写模态框的hide方法，确保强制清理
  const originalHide = addUserModal.hide;
  addUserModal.hide = function() {
    originalHide.call(this);
    setTimeout(() => forceCleanupModals(), 100);
  };

  const originalEditHide = editUserModal.hide;
  editUserModal.hide = function() {
    originalEditHide.call(this);
    setTimeout(() => forceCleanupModals(), 100);
  };

  const originalPasswordHide = changePasswordModal.hide;
  changePasswordModal.hide = function() {
    originalPasswordHide.call(this);
    setTimeout(() => forceCleanupModals(), 100);
  };
  
  // 重置表单
  function resetForm() {
    addUserForm.reset();
    editUserForm.reset();
    changePasswordForm.reset();
    document.getElementById("submitButton").textContent = "提交";
    isEditing = false;
    currentUserId = null;
  }

  // 清理模态框遮罩层的通用函数
  function cleanupModalBackdrop() {
    // 立即清理
    const backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.remove();
    }
    // 移除body上的modal-open类
    document.body.classList.remove('modal-open');
    // 重置body的样式
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    
    // 延迟再次清理，确保完全清理
    setTimeout(() => {
      const remainingBackdrop = document.querySelector('.modal-backdrop');
      if (remainingBackdrop) {
        remainingBackdrop.remove();
      }
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }, 100);
  }

  // 强制清理所有模态框相关元素
  function forceCleanupModals() {
    // 清理所有遮罩层
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => backdrop.remove());
    
    // 清理body样式
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    
    // 清理所有模态框的show类
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      modal.classList.remove('show');
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
      modal.removeAttribute('aria-modal');
    });
  }

  // 监听模态框隐藏事件
  document.getElementById('addUserModal').addEventListener('hidden.bs.modal', function () {
    resetForm();
    cleanupModalBackdrop();
  });

  document.getElementById('editUserModal').addEventListener('hidden.bs.modal', function () {
    resetForm();
    cleanupModalBackdrop();
  });

  document.getElementById('changePasswordModal').addEventListener('hidden.bs.modal', function () {
    resetForm();
    cleanupModalBackdrop();
  });

  // 添加全局点击事件监听器，处理遮罩层点击
  document.addEventListener('click', function(event) {
    // 如果点击的是遮罩层
    if (event.target.classList.contains('modal-backdrop')) {
      forceCleanupModals();
    }
  });

  // 添加页面加载完成后的清理检查
  document.addEventListener('DOMContentLoaded', function() {
    // 定期检查并清理残留的遮罩层
    setInterval(() => {
      const backdrops = document.querySelectorAll('.modal-backdrop');
      if (backdrops.length > 0) {
        const visibleModals = document.querySelectorAll('.modal.show');
        if (visibleModals.length === 0) {
          // 如果有遮罩层但没有可见的模态框，强制清理
          forceCleanupModals();
        }
      }
    }, 1000);
  });

  const groupIdSelect = document.getElementById("groupId");
  const departmentIdSelect = document.getElementById("departmentId");
  const campusIdSelect = document.getElementById("campusId");
  const positionIdSelect = document.getElementById("positionId");

  // 当前登录是否为超级管理员账号
  let isAdmin = positionId === 1;

  // 用户列表
  let users = []

  // 当前用户id
  let currentUserId = null

  // 加载下拉选项数据
  async function loadSelectOptions() {
    try {
      console.log('Loading select options...');
      console.log('Current user position:', positionId, 'isAdmin:', isAdmin);
      // 加载所有选择框的选项
      const [groups, departments, campuses, positions] = await Promise.all([
        fetch("/api/groups").then(res => res.json()),
        fetch("/api/department").then(res => res.json()),
        fetch("/api/campus").then(res => res.json()),
        fetch("/api/position").then(res => res.json())
      ]);

      console.log('Loaded data:', {
        groups,
        departments,
        campuses,
        positions
      });

      // 填充选择框
      ['add', 'edit'].forEach(prefix => {
        fillSelectOptions(`${prefix}UserForm`, 'groupId', groups);
        fillSelectOptions(`${prefix}UserForm`, 'departmentId', departments);
        fillSelectOptions(`${prefix}UserForm`, 'campusId', campuses);
        fillSelectOptions(`${prefix}UserForm`, 'positionId', positions);
      });
    } catch (error) {
      console.error("Error loading select options:", error);
      showMessage("加载选项数据失败，请刷新页面重试", "error");
    }
  }

  function fillSelectOptions(formId, selectId, options) {
    const select = document.querySelector(`#${formId} select[name="${selectId}"]`);
    if (!select) {
      console.error(`Select element not found: ${formId} ${selectId}`);
      return;
    }
    
    select.innerHTML = '<option value="">请选择</option>';
    options.forEach(option => {
      const optionId = option.ID;
      // 移除对管理员选项的过滤，允许所有选项显示
      const optionElement = document.createElement("option");
      optionElement.value = optionId;
      optionElement.textContent = option.name;
      select.appendChild(optionElement);
    });
  }

  // 加载用户列表
  async function loadUsers() {
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      
      usersTableBody.innerHTML = ""; // 清空表格
      
      const username = localStorage.getItem("username");
      const adminUser = data.find(user => user.username === username && user.position?.ID === 1);
      
      let userList = adminUser ? data : data.filter(user => user.position?.ID !== 1);
      users = userList;

      userList.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${user.username}</td>
          <td>${user.name}</td>
          <td>${user.phone || ''}</td>
          <td>${user.group?.name || ''}</td>
          <td>${user.campus?.name || ''}</td>
          <td>${user.department?.name || ''}</td>
          <td>${user.position?.name || ''}</td>
          <td><span class="badge ${user.enable ? 'bg-success' : 'bg-danger'}">${user.enable ? '启用' : '禁用'}</span></td>
          <td>
            <button type="button" class="btn btn-warning btn-sm mx-1" onclick="editUser('${user.ID}')">编辑</button>
            <button type="button" class="btn btn-info btn-sm mx-1" onclick="showChangePassword('${user.ID}')">修改密码</button>
            <button type="button" class="btn btn-${user.enable ? 'danger' : 'success'} btn-sm" onclick="toggleUserStatus('${user.ID}', ${user.enable})">
              ${user.enable ? '禁用' : '启用'}
            </button>
          </td>
        `;
        usersTableBody.appendChild(row);
      });
    } catch (error) {
      console.error("Error loading users:", error);
      showMessage("加载用户列表失败，请刷新页面重试", "error");
    }
  }

  // 显示消息
  function showMessage(message, type = "success") {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.style.fontSize = '1rem';
    alertDiv.style.fontWeight = '500';
    alertDiv.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
    alertDiv.innerHTML = `
      ${type === 'error' ? '<i class="bi bi-exclamation-triangle-fill me-2"></i>' : ''}
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    messageContainer.appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 3000);
  }

  // 获取密码策略
  async function fetchPasswordPolicy() {
    try {
      const response = await fetch('/api/password/policy');
      if (!response.ok) {
        throw new Error('获取密码策略失败');
      }
      passwordPolicy = await response.json();
      
      // 在添加用户和修改密码表单中显示密码策略提示
      if (passwordPolicy && passwordPolicy.enabled) {
        const policyHint = `<small class="text-muted d-block mt-1 password-policy-hint">${passwordPolicy.description || '请设置安全的密码'}</small>`;
        
        // 添加用户表单
        const addPasswordInput = document.querySelector('#addUserForm [name="password"]');
        if (addPasswordInput && addPasswordInput.parentNode) {
          const existingHint = addPasswordInput.parentNode.querySelector('.password-policy-hint');
          if (!existingHint) {
            addPasswordInput.parentNode.insertAdjacentHTML('beforeend', policyHint);
          }
        }
        
        // 修改密码表单
        const changePasswordInput = document.querySelector('#changePasswordForm [name="password"]');
        if (changePasswordInput && changePasswordInput.parentNode) {
          const existingHint = changePasswordInput.parentNode.querySelector('.password-policy-hint');
          if (!existingHint) {
            changePasswordInput.parentNode.insertAdjacentHTML('beforeend', policyHint);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching password policy:', error);
    }
  }

  // 验证密码是否符合策略
  async function validatePasswordPolicy(password) {
    try {
      const response = await fetch('/api/password/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      });
      
      if (!response.ok) {
        throw new Error('密码验证失败');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error validating password:', error);
      return { isValid: false, errors: ['密码验证失败'] };
    }
  }

  // 添加密码验证函数
  async function validatePasswords(form, password1Selector, password2Selector) {
    const password1 = form.querySelector(password1Selector);
    const password2 = form.querySelector(password2Selector);
    
    if (password1.value !== password2.value) {
      // 添加错误样式
      password1.classList.add('is-invalid');
      password2.classList.add('is-invalid');
      
      // 移除之前的错误提示（如果存在）
      const existingFeedback = form.querySelectorAll('.invalid-feedback');
      existingFeedback.forEach(el => el.remove());
      
      // 添加错误提示
      const feedback = document.createElement('div');
      feedback.className = 'invalid-feedback';
      feedback.style.display = 'block';
      feedback.style.marginTop = '0.5rem';
      feedback.style.position = 'relative';
      feedback.style.zIndex = '10';
      feedback.textContent = '两次输入的密码不一致';
      password2.parentNode.appendChild(feedback);
      
      showMessage("两次输入的密码不一致", "error");
      return false;
    }
    
    // 验证密码策略
    const policyValidation = await validatePasswordPolicy(password1.value);
    if (!policyValidation.isValid) {
      password1.classList.add('is-invalid');
      password2.classList.add('is-invalid');
      
      const existingFeedback = form.querySelectorAll('.invalid-feedback');
      existingFeedback.forEach(el => el.remove());
      
      const feedback = document.createElement('div');
      feedback.className = 'invalid-feedback';
      feedback.style.display = 'block';
      feedback.style.marginTop = '0.5rem';
      feedback.style.position = 'relative';
      feedback.style.zIndex = '10';
      feedback.textContent = policyValidation.errors.join('；');
      password2.parentNode.appendChild(feedback);
      
      showMessage(policyValidation.errors.join('；'), "error");
      return false;
    }
    
    // 移除错误样式
    password1.classList.remove('is-invalid');
    password2.classList.remove('is-invalid');
    return true;
  }

  loadSelectOptions();
  loadUsers();
  fetchPasswordPolicy();

  // 添加用户表单提交
  addUserForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(this);
    
    // 验证必填字段（仅用户名、姓名、密码）
    const requiredFields = ['username', 'name', 'password'];
    for (const field of requiredFields) {
      if (!formData.get(field)) {
        showMessage(`请填写${field === 'username' ? '用户名' : 
                           field === 'name' ? '姓名' : 
                           '密码'}`, "error");
        return;
      }
    }

    // 验证密码确认和策略
    const isValid = await validatePasswords(this, '[name="password"]', '[name="confirmPassword"]');
    if (!isValid) {
      return;
    }

    // 移除前端密码哈希处理
    const password = formData.get('password');

    // 构造用户数据，确保ID字段为数字类型
    const userData = {
      username: formData.get('username'),
      name: formData.get('name'),
      password: password,
      phone: formData.get('phone'),
      groupId: parseInt(formData.get('groupId')),
      campusId: parseInt(formData.get('campusId')),
      departmentId: parseInt(formData.get('departmentId')),
      positionId: parseInt(formData.get('positionId')),
      tcccUserId: formData.get('tcccUserId') || null
    };
    
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '添加用户失败');
      }
      
      addUserModal.hide();
      showMessage("用户添加成功");
      loadUsers();
      this.reset();
    } catch (error) {
      console.error("Error adding user:", error);
      showMessage(error.message || "添加用户失败", "error");
    }
  });

  // 编辑用户表单提交
  editUserForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(this);
    
    // 验证必填字段（仅用户名、姓名）
    const requiredFields = ['username', 'name'];
    for (const field of requiredFields) {
      if (!formData.get(field)) {
        showMessage(`请填写${field === 'username' ? '用户名' : '姓名'}`, "error");
        return;
      }
    }
    
    // 构造用户数据，确保ID字段为数字类型
    const userData = {
      username: formData.get('username'),
      name: formData.get('name'),
      phone: formData.get('phone'),
      groupId: formData.get('groupId') ? parseInt(formData.get('groupId')) : null,
      campusId: formData.get('campusId') ? parseInt(formData.get('campusId')) : null,
      departmentId: formData.get('departmentId') ? parseInt(formData.get('departmentId')) : null,
      positionId: formData.get('positionId') ? parseInt(formData.get('positionId')) : null,
      tcccUserId: formData.get('tcccUserId') || null,
      canCallOut: document.getElementById('edit-can-call-out').checked,
      canReceiveCall: document.getElementById('edit-can-receive-call').checked
    };
    
    try {
      const response = await fetch(`/api/users/${currentUserId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '更新用户失败');
      }
      
      editUserModal.hide();
      showMessage("用户信息更新成功");
      loadUsers();
      this.reset();
    } catch (error) {
      console.error("Error updating user:", error);
      showMessage(error.message || "更新用户失败", "error");
    }
  });

  // 修改密码表单提交
  changePasswordForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    
    // 验证密码确认和策略
    const isValid = await validatePasswords(this, '[name="password"]', '[name="confirmPassword"]');
    if (!isValid) {
      return;
    }

    // 移除前端密码哈希处理，直接发送明文密码
    const password = this.querySelector('[name="password"]').value;
    
    try {
      const response = await fetch(`/api/users/${currentUserId}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password })
      });
      
      if (!response.ok) throw new Error(await response.text());
      
      changePasswordModal.hide();
      showMessage("密码修改成功");
    } catch (error) {
      console.error("Error changing password:", error);
      showMessage(error.message || "修改密码失败", "error");
    }
  });

  // 切换用户状态
  window.toggleUserStatus = async function(userId, currentEnable) {
    try {
      if (!userId) {
        throw new Error('用户ID不能为空');
      }

      const action = currentEnable ? 'disable' : 'enable';
      console.log(`Toggling user ${userId} status to ${action}`);
      
      const response = await fetch(`/api/users/${userId}/${action}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '操作失败');
      }
      
      showMessage(`用户${currentEnable ? '禁用' : '启用'}成功`);
      await loadUsers(); // 重新加载用户列表
    } catch (error) {
      console.error("Error toggling user status:", error);
      showMessage(error.message || "操作失败", "error");
    }
  };

  // 显示编辑用户模态框
  window.editUser = function(userId) {
    console.log('Editing user:', userId);
    currentUserId = parseInt(userId); // 确保 userId 是数字类型
    const user = users.find(u => u.ID === parseInt(userId));
    
    if (!user) {
      console.error('User not found:', userId);
      showMessage('找不到用户信息', 'error');
      return;
    }
    
    console.log('Found user:', user);
    
    const form = document.getElementById('editUserForm');
    try {
      form.querySelector('[name="username"]').value = user.username || '';
      form.querySelector('[name="name"]').value = user.name || '';
      form.querySelector('[name="phone"]').value = user.phone || '';
      form.querySelector('[name="groupId"]').value = user.groupId || user.group?.ID || '';
      form.querySelector('[name="campusId"]').value = user.campusId || user.campus?.ID || '';
      form.querySelector('[name="departmentId"]').value = user.departmentId || user.department?.ID || '';
      form.querySelector('[name="positionId"]').value = user.positionId || user.position?.ID || '';
      form.querySelector('[name="tcccUserId"]').value = user.tcccUserId || '';
      
      // 设置呼叫权限复选框状态
      document.getElementById('edit-can-call-out').checked = user.canCallOut || false;
      document.getElementById('edit-can-receive-call').checked = user.canReceiveCall || false;
      
      editUserModal.show();
    } catch (error) {
      console.error('Error setting form values:', error);
      showMessage('加载用户信息失败', 'error');
    }
  };

  // 显示修改密码模态框
  window.showChangePassword = function(userId) {
    currentUserId = userId;
    const form = document.getElementById('changePasswordForm');
    form.reset();
    changePasswordModal.show();
  };
});
