let currentUser = null;
let passwordPolicy = null;

// 显示消息提示
function showAlert(message, type = 'success') {
  const alertContainer = document.getElementById('alert-container');
  const alertId = `alert-${Date.now()}`;
  
  const alertHtml = `
    <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  
  alertContainer.insertAdjacentHTML('beforeend', alertHtml);
  
  // 3秒后自动关闭
  setTimeout(() => {
    const alertElement = document.getElementById(alertId);
    if (alertElement) {
      const bsAlert = new bootstrap.Alert(alertElement);
      bsAlert.close();
    }
  }, 3000);
}

// 获取当前用户信息
async function fetchCurrentUser() {
  try {
    // 从session-data元素获取用户ID
    const userId = document.getElementById('session-data').dataset.userId;
    if (!userId) {
      throw new Error('无法获取用户ID');
    }
    
    // 使用用户ID获取详细信息
    const response = await fetch(`/api/users/${userId}`);
    if (!response.ok) {
      throw new Error('获取用户信息失败');
    }
    
    currentUser = await response.json();
    
    // 填充个人信息
    populateUserInfo(currentUser);
    
    return currentUser;
  } catch (error) {
    console.error('Error fetching current user:', error);
    showAlert('获取用户信息失败，请刷新页面重试', 'danger');
  }
}

// 填充用户信息到表单
function populateUserInfo(user) {
  // 设置头部信息
  document.getElementById('profile-name').textContent = user.name || '未设置姓名';
  
  // 如果有职位信息，显示职位名称
  if (user.position && user.position.name) {
    document.getElementById('profile-position').textContent = user.position.name;
  } else {
    document.getElementById('profile-position').textContent = '未设置职位';
  }
  
  // 填充基本信息表单
  document.getElementById('username').value = user.username || '';
  document.getElementById('name').value = user.name || '';
  document.getElementById('phone').value = user.phone || '';
  
  // 填充只读信息
  if (user.group && user.group.name) {
    document.getElementById('group').value = user.group.name;
  }
  
  if (user.campus && user.campus.name) {
    document.getElementById('campus').value = user.campus.name;
  }
  
  if (user.department && user.department.name) {
    document.getElementById('department').value = user.department.name;
  }
  
  if (user.position && user.position.name) {
    document.getElementById('position').value = user.position.name;
  }
}

// 更新用户基本信息
async function updateUserInfo(formData) {
  try {
    if (!currentUser || !currentUser.ID) {
      throw new Error('用户信息未加载');
    }
    
    const userId = currentUser.ID;
    
    const updateData = {
      name: formData.get('name')
    };
    
    const response = await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || '更新用户信息失败');
    }
    
    // 更新成功，重新获取用户信息
    await fetchCurrentUser();
    
    showAlert('个人信息更新成功');
  } catch (error) {
    console.error('Error updating user info:', error);
    showAlert(error.message || '更新用户信息失败', 'danger');
  }
}

// 获取密码策略
async function fetchPasswordPolicy() {
  try {
    const response = await fetch('/api/password/policy');
    if (!response.ok) {
      throw new Error('获取密码策略失败');
    }
    passwordPolicy = await response.json();
    
    // 显示密码策略提示
    if (passwordPolicy && passwordPolicy.enabled) {
      const policyHint = document.createElement('small');
      policyHint.className = 'text-muted d-block mt-1';
      policyHint.textContent = passwordPolicy.description || '请设置安全的密码';
      
      const newPasswordInput = document.getElementById('new-password');
      if (newPasswordInput && newPasswordInput.parentNode) {
        const existingHint = newPasswordInput.parentNode.querySelector('.password-policy-hint');
        if (existingHint) {
          existingHint.remove();
        }
        policyHint.className += ' password-policy-hint';
        newPasswordInput.parentNode.appendChild(policyHint);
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

async function fetchPasswordPolicy() {
  try {
    const response = await fetch('/api/password/policy');
    if (!response.ok) throw new Error('获取密码策略失败');
    
    passwordPolicy = await response.json();
    
    if (passwordPolicy && passwordPolicy.enabled) {
      const policyHint = document.createElement('small');
      policyHint.className = 'text-muted d-block mt-1 password-policy-hint';
      policyHint.textContent = passwordPolicy.description || '请设置安全的密码';
      
      const newPasswordInput = document.getElementById('new-password');
      if (newPasswordInput && newPasswordInput.parentNode) {
        const existingHint = newPasswordInput.parentNode.querySelector('.password-policy-hint');
        if (existingHint) existingHint.remove();
        
        newPasswordInput.parentNode.appendChild(policyHint);
      }
    }
  } catch (error) {
    console.error('Error fetching password policy:', error);
  }
}

async function validatePasswordPolicy(password) {
  try {
    const response = await fetch('/api/password/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    
    if (!response.ok) throw new Error('密码验证失败');
    
    return await response.json();
  } catch (error) {
    console.error('Error validating password:', error);
    return { isValid: false, errors: ['密码验证失败'] };
  }
}

async function changePassword(formData) {
  try {
    if (!currentUser || !currentUser.ID) {
      throw new Error('用户信息未加载');
    }
    
    const userId = currentUser.ID;
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    
    // 验证密码策略
    const policyValidation = await validatePasswordPolicy(newPassword);
    if (!policyValidation.isValid) {
      throw new Error(policyValidation.errors.join('；'));
    }
    
    // 验证当前密码
    try {
      const validateResponse = await fetch('/api/auth/validate-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: userId,
          password: currentPassword
        })
      });
      
      if (!validateResponse.ok) {
        const errorData = await validateResponse.json();
        throw new Error(errorData.message || '当前密码不正确');
      }
    } catch (error) {
      console.error('Error validating password:', error);
      throw new Error('当前密码不正确');
    }
    
    // 更新密码
    try {
      const changeResponse = await fetch(`/api/users/${userId}/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          password: newPassword
        })
      });
      
      if (!changeResponse.ok) {
        const errorData = await changeResponse.json();
        throw new Error(errorData.message || '修改密码失败');
      }
      
      // 清空密码表单
      document.getElementById('password-form').reset();
      
      showAlert('密码修改成功');
    } catch (error) {
      console.error('Error changing password:', error);
      throw new Error('修改密码失败: ' + error.message);
    }
  } catch (error) {
    console.error('Password change process failed:', error);
    showAlert(error.message || '修改密码失败', 'danger');
  }
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
  fetchCurrentUser();
  fetchPasswordPolicy();
  
  // 获取密码策略
  fetchPasswordPolicy();
  
  // 处理基本信息表单提交
  document.getElementById('profile-form').addEventListener('submit', function(event) {
    event.preventDefault();
    const formData = new FormData(this);
    updateUserInfo(formData);
  });
  
  // 处理密码表单提交
  document.getElementById('password-form').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    // 验证两次输入的密码是否一致
    if (newPassword !== confirmPassword) {
      document.getElementById('confirm-password').classList.add('is-invalid');
      return;
    }
    
    document.getElementById('confirm-password').classList.remove('is-invalid');
    
    const formData = new FormData(this);
    changePassword(formData);
  });
  
  // 监听确认密码输入，实时验证
  document.getElementById('confirm-password').addEventListener('input', function() {
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = this.value;
    
    if (newPassword && confirmPassword) {
      if (newPassword !== confirmPassword) {
        this.classList.add('is-invalid');
      } else {
        this.classList.remove('is-invalid');
      }
    }
  });
}); 