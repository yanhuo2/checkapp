// 随访功能JavaScript
document.addEventListener('DOMContentLoaded', function() {
  const orderId = document.getElementById('order-id')?.value;
  // 不使用userId，但保留以备后续使用
  // const userId = $('#session-data').data('user-id');
  let customerId = document.getElementById('edit-customer-primary-id')?.value;
  // 不使用customerPhone，但保留以备后续使用
  // const customerPhone = document.getElementById('customer-phone')?.textContent;
  
  // 如果没有直接获取到customerId，尝试从其他地方获取
  if (!customerId) {
    // 从URL获取orderId
    const urlParams = new URLSearchParams(window.location.search);
    const orderIdFromUrl = orderId || urlParams.get('orderID') || urlParams.get('orderId');
    
    if (orderIdFromUrl) {
      // 如果有orderId，尝试通过API获取对应的客户ID
      fetch(`/api/orders/${orderIdFromUrl}`)
        .then((response) => response.json())
        .then((data) => {
          // 与AdviceEdit.js保持一致的获取方式
          const orderData = data[0] || (data.data && data.data[0]) || data.data || data;
          customerId = 
            orderData.Customer_ID ||
            orderData.customer_ID ||
            orderData.customerId ||
            orderData.ID ||
            '-';
          
          if (customerId && customerId !== '-') {
            console.log('从订单API获取到客户ID:', customerId);
            // 初始化随访功能
            initFollowupFeature();
            
            // 检查当前是否在随访标签页，如果是则加载数据
            checkAndLoadFollowupData();
          } else {
            console.error('无法从订单中获取客户ID');
            showNoDataTip('无法获取客户ID');
          }
        })
        .catch((error) => {
          console.error('获取订单数据失败:', error);
          showNoDataTip('获取订单数据失败');
        });
    } else {
      console.error('无法获取订单ID');
      showNoDataTip('无法获取订单ID');
    }
  } else {
    // 已经有customerId，直接初始化
    initFollowupFeature();
    
    // 检查当前是否在随访标签页，如果是则加载数据
    checkAndLoadFollowupData();
  }
  
  // 检查当前是否在随访标签页，如果是则加载数据
  function checkAndLoadFollowupData() {
    // 获取当前激活的标签
    const activeTab = document.querySelector('.medical-tab-link.active');
    if (activeTab && activeTab.getAttribute('data-type') === 'follow-up') {
      console.log('当前在随访标签页，自动加载数据');
      // 确保随访内容区域可见
      const followupContent = document.getElementById('follow-up-content');
      if (followupContent) {
        followupContent.classList.remove('d-none');
      }
      
      // 如果已经初始化了loadFollowupData函数，调用它加载数据
      if (typeof window.loadFollowupData === 'function') {
        setTimeout(() => {
          window.loadFollowupData();
        }, 100); // 短暂延迟确保DOM已完全准备好
      }
    }
  }
  
  // 随访功能初始化
  function initFollowupFeature() {
    // 获取随访Tab元素
    const followupTab = document.querySelector('.medical-tab-link[data-target="follow-up-content"]');
    const followupContent = document.getElementById('follow-up-content');
    
    if (!followupTab || !followupContent) {
      console.error('无法找到随访相关元素');
      return;
    }
    
    // 添加日期选择框的样式和提示文本
    const style = document.createElement('style');
    style.textContent = `
      .date-input-container {
        position: relative;
        cursor: pointer;
      }
      
      .date-input-container input[type="date"] {
        position: relative;
        color: #495057;
        z-index: 2;
        background-color: #fff;
        border: 1px solid #ced4da;
        border-radius: 0.25rem;
        cursor: pointer;
        width: 100%;
        height: 38px;
        padding: 0.375rem 0.75rem;
        appearance: none;
        -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
        background-repeat: no-repeat;
        background-position: right 0.75rem center;
        background-size: 16px 12px;
      }
      
      .date-input-container input[type="date"]::-webkit-calendar-picker-indicator {
        opacity: 0;
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        cursor: pointer;
      }
      
      /* 显示标签当没有值且未聚焦时 */
      .date-input-container input[type="date"]:not([data-has-value]):not(:focus) ~ label {
        opacity: 1;
      }
      
      /* 隐藏标签当有值或聚焦时 */
      .date-input-container input[type="date"][data-has-value] ~ label,
      .date-input-container input[type="date"]:focus ~ label {
        opacity: 0;
      }
      
      .date-input-container label {
        position: absolute;
        background-color: #fff;
        pointer-events: none;
        left: 12px;
        top: 9px;
        transition: all 0.2s ease;
        color: #212529;
        z-index: 2;
        margin: 0;
        font-size: 1rem;
        font-weight: 400;
        line-height: 1.5;
        display: block;
        opacity: 1;
      }
      
      /* 确保按钮样式一致 */
      #followup-search-btn,
      #followup-reset-btn {
        height: 38px;
        font-size: 0.875rem;
        padding: 0.375rem 0.75rem;
      }
      
      /* 筛选区域统一间距 */
      .followup-filter .row > div {
        padding-left: 8px;
        padding-right: 8px;
      }
      
      /* 统一表单控件样式 */
      .followup-filter .form-select,
      .followup-filter .form-control,
      .followup-filter .btn {
        box-shadow: none;
        transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
      }
      
      .followup-filter .form-select:focus,
      .followup-filter .form-control:focus,
      .followup-filter .btn:focus {
        border-color: #86b7fe;
        box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
      }
    `;
    document.head.appendChild(style);
    
    // 移除"开发中"提示，添加随访功能界面
    followupContent.innerHTML = `
      <div class="followup-container">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h3>随访记录</h3>
          <button id="add-followup-btn" class="btn btn-primary">
            <i class="fas fa-plus me-2"></i>添加随访
          </button>
        </div>
        
        <!-- 筛选区域 -->
        <div class="followup-filter mb-4">
          <div class="row g-2">
            <div class="col-md-2">
              <select id="followup-type-filter" class="form-select">
                <option value="">全部随访类型</option>
              </select>
            </div>
            <div class="col-md-2">
              <select id="followup-status-filter" class="form-select">
                <option value="">全部随访状态</option>
              </select>
            </div>
            <div class="col-md-2">
              <select id="followup-role-filter" class="form-select">
                <option value="">全部随访角色</option>
              </select>
            </div>
            <div class="col-md-2">
              <div class="date-input-container">
                <input type="date" id="followup-date-start" class="form-control">
                <label for="followup-date-start">随访日期开始</label>
              </div>
            </div>
            <div class="col-md-2">
              <div class="date-input-container">
                <input type="date" id="followup-date-end" class="form-control">
                <label for="followup-date-end">随访日期结束</label>
              </div>
            </div>
            <div class="col-md-1">
              <button id="followup-reset-btn" class="btn btn-outline-secondary w-100">
                <i class="fas fa-undo me-1"></i>重置
              </button>
            </div>
            <div class="col-md-1">
              <button id="followup-search-btn" class="btn btn-outline-primary w-100">
                <i class="fas fa-search me-1"></i>搜索
              </button>
            </div>
          </div>
        </div>
        
        <!-- 随访记录表格 -->
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th>序号</th>
                <th>随访日期</th>
                <th>随访类型</th>
                <th>随访角色</th>
                <th >随访内容</th>
                <th>下次随访</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody id="followup-list">
              <tr>
                <td colspan="9" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                  </div>
                  <p class="mt-2">加载中...</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- 无数据提示 -->
        <div id="no-followup-tip" class="alert alert-info text-center d-none">
          <i class="fas fa-info-circle me-2"></i>暂无随访记录
        </div>
      </div>
    `;
    
    // 添加随访模态框
    addFollowupModal();
    
    // 加载字典数据
    loadFollowupDictionaries();
    
    // 监听Tab点击事件，加载随访数据
    followupTab.addEventListener('click', function() {
      loadFollowupData();
    });
    
    // 添加随访按钮点击事件
    document.getElementById('add-followup-btn').addEventListener('click', function() {
      showAddFollowupModal();
    });
    
    // 搜索按钮点击事件
    document.getElementById('followup-search-btn').addEventListener('click', function() {
      loadFollowupData();
    });
    
    // 重置按钮点击事件
    document.getElementById('followup-reset-btn').addEventListener('click', function() {
      // 重置所有筛选条件
      document.getElementById('followup-type-filter').value = '';
      document.getElementById('followup-status-filter').value = '';
      document.getElementById('followup-role-filter').value = '';
      
      // 重置日期选择器
      const dateStart = document.getElementById('followup-date-start');
      const dateEnd = document.getElementById('followup-date-end');
      
      // 清空值
      dateStart.value = '';
      dateEnd.value = '';
      
      // 移除data-has-value属性
      dateStart.removeAttribute('data-has-value');
      dateEnd.removeAttribute('data-has-value');
      
      // 手动触发blur事件
      dateStart.blur();
      dateEnd.blur();
      
      // 重新加载数据
      loadFollowupData();
    });
    
    // 初始化日期输入框
    setTimeout(() => {
      const dateInputs = document.querySelectorAll('.date-input-container input[type="date"]');
      if (dateInputs.length > 0) {
        initDateInputs(dateInputs);
        
        // 确保标签正确显示
        updateDateLabelsVisibility();
      }
    }, 100);
  }
  
  // 更新日期标签的可见性
  function updateDateLabelsVisibility() {
    const dateInputs = document.querySelectorAll('.date-input-container input[type="date"]');
    dateInputs.forEach(input => {
      // 为每个日期输入框设置data-has-value属性，用于CSS选择器
      if (input.value) {
        input.setAttribute('data-has-value', 'true');
      } else {
        input.removeAttribute('data-has-value');
      }
    });
  }
  
  // 通用函数：初始化日期输入框功能
  function initDateInputs(inputs) {
    inputs.forEach(input => {
      // 初始化时设置data-has-value属性
      if (input.value) {
        input.setAttribute('data-has-value', 'true');
      }
      
      // 添加点击事件，确保点击输入框时打开日期选择器
      input.addEventListener('click', function(e) {
        this.showPicker();
      });
      
      // 添加输入监听，确保值变化时更新标签显示
      input.addEventListener('change', function() {
        if (this.value) {
          this.setAttribute('data-has-value', 'true');
        } else {
          this.removeAttribute('data-has-value');
        }
      });
      
      // 添加容器点击事件，确保点击容器时也能打开日期选择器
      const container = input.closest('.date-input-container');
      if (container) {
        container.addEventListener('click', function(e) {
          // 确保不是点击了输入框本身（避免事件重复触发）
          if (e.target !== input) {
            input.focus();
            input.showPicker();
          }
        });
      }
    });
  }
  
  // 添加随访模态框
  function addFollowupModal() {
    // 创建模态框HTML
    const modalHtml = `
      <div class="modal fade" id="followup-modal" tabindex="-1" aria-labelledby="followupModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="followupModalLabel">添加随访记录</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <form id="followup-form">
                <input type="hidden" id="followup-id" name="followup-id">
                <input type="hidden" id="followup-customer-id" name="followup-customer-id">
                <input type="hidden" id="followup-operator" name="followup-operator">
                
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="followup-type" class="form-label">随访类型 <span class="text-danger">*</span></label>
                    <select class="form-select" id="followup-type" name="followup-type" required>
                      <option value="">请选择随访类型</option>
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label for="followup-status" class="form-label">随访状态 <span class="text-danger">*</span></label>
                    <select class="form-select" id="followup-status" name="followup-status" required>
                      <option value="">请选择随访状态</option>
                    </select>
                  </div>
                </div>
                
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="followup-role-id" class="form-label">随访角色 <span class="text-danger">*</span></label>
                    <select class="form-select" id="followup-role-id" name="followup-role-id" required>
                      <option value="">请选择随访角色</option>
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label for="followup-staff-id" class="form-label">随访人员 <span class="text-danger">*</span></label>
                    <select class="form-select" id="followup-staff-id" name="followup-staff-id" required>
                      <option value="">请选择随访人员</option>
                    </select>
                  </div>
                </div>
                
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="followup-date" class="form-label">随访日期 <span class="text-danger">*</span></label>
                    <input type="date" class="form-control" id="followup-date" name="followup-date" required>
                  </div>
                  <div class="col-md-6">
                    <label for="followup-next-date" class="form-label">下次随访日期</label>
                    <input type="date" class="form-control" id="followup-next-date" name="followup-next-date">
                  </div>
                </div>
                
                <div class="mb-3">
                  <label for="followup-content" class="form-label">随访内容</label>
                  <textarea class="form-control" id="followup-content" name="followup-content" rows="5" placeholder="请输入随访内容..."></textarea>
                </div>
              </form>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
              <button type="button" class="btn btn-primary" id="save-followup-btn">保存</button>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // 添加模态框到页面
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 保存按钮点击事件
    document.getElementById('save-followup-btn').addEventListener('click', function() {
      saveFollowup();
    });

    // 监听角色选择变化，加载对应人员
    document.getElementById('followup-role-id').addEventListener('change', function() {
      const roleId = this.value;
      const roleText = this.options[this.selectedIndex]?.text || '';
      
      // 加载该角色下的人员
      if (roleId) {
        loadStaffByRoleId(roleId);
      } else {
        // 如果没有选择角色，清空人员下拉框
        const staffSelect = document.getElementById('followup-staff-id');
        staffSelect.innerHTML = '<option value="">请选择随访人员</option>';
      }
    });
  }
  
  // 加载字典数据
  async function loadFollowupDictionaries() {
    try {
      // 加载随访类型
      const typeResponse = await fetch('/api/followup/dictionary/FOLLOWUP_TYPE');
      if (!typeResponse.ok) {
        throw new Error('获取随访类型失败');
      }
      const typeData = await typeResponse.json();
      
      // 加载随访状态
      const statusResponse = await fetch('/api/followup/dictionary/FOLLOWUP_STATUS');
      if (!statusResponse.ok) {
        throw new Error('获取随访状态失败');
      }
      const statusData = await statusResponse.json();
      
      // 加载随访角色
      const rolesResponse = await fetch('/api/followup/roles/all');
      if (!rolesResponse.ok) {
        throw new Error('获取随访角色失败');
      }
      const rolesData = await rolesResponse.json();
      
      // 填充筛选下拉框
      const typeFilter = document.getElementById('followup-type-filter');
      const statusFilter = document.getElementById('followup-status-filter');
      const roleFilter = document.getElementById('followup-role-filter');
      
      // 填充表单下拉框
      const typeSelect = document.getElementById('followup-type');
      const statusSelect = document.getElementById('followup-status');
      const roleSelect = document.getElementById('followup-role-id');
      
      // 清空现有选项
      typeFilter.innerHTML = '<option value="">全部随访类型</option>';
      statusFilter.innerHTML = '<option value="">全部随访状态</option>';
      roleFilter.innerHTML = '<option value="">全部随访角色</option>';
      typeSelect.innerHTML = '<option value="">请选择随访类型</option>';
      statusSelect.innerHTML = '<option value="">请选择随访状态</option>';
      roleSelect.innerHTML = '<option value="">请选择随访角色</option>';
      
      // 添加随访类型选项
      if (typeData && typeData.data) {
        typeData.data.forEach(item => {
          // 筛选下拉框
          typeFilter.innerHTML += `<option value="${item.id}">${item.name}</option>`;
          // 表单下拉框
          typeSelect.innerHTML += `<option value="${item.id}">${item.name}</option>`;
        });
      }
      
      // 添加随访状态选项
      if (statusData && statusData.data) {
        statusData.data.forEach(item => {
          // 筛选下拉框
          statusFilter.innerHTML += `<option value="${item.id}">${item.name}</option>`;
          // 表单下拉框
          statusSelect.innerHTML += `<option value="${item.id}">${item.name}</option>`;
        });
      }
      
      // 添加随访角色选项，排除系统管理员(ID=1)
      if (rolesData && rolesData.data) {
        rolesData.data.forEach(role => {
          // 排除系统管理员角色
          if (role.ID !== 1 && !role.Name.includes('管理员')) {
            // 筛选下拉框
            roleFilter.innerHTML += `<option value="${role.ID}">${role.Name}</option>`;
            // 表单下拉框
            roleSelect.innerHTML += `<option value="${role.ID}">${role.Name}</option>`;
          }
        });
      }
    } catch (error) {
      console.error('加载字典数据失败:', error);
      showMessage({ type: 'error', message: '加载字典数据失败: ' + error.message });
    }
  }
  
  // 根据角色ID加载人员
  window.loadStaffByRoleId = async function(roleId) {
    try {
      const staffSelect = document.getElementById('followup-staff-id');
      staffSelect.innerHTML = '<option value="">加载中...</option>';
      
      const response = await fetch(`/api/followup/staff/role/${roleId}`);
      if (!response.ok) {
        throw new Error('获取人员列表失败');
      }
      
      const data = await response.json();
      
      // 清空并重新填充下拉框
      staffSelect.innerHTML = '<option value="">请选择随访人员</option>';
      
      if (data && data.data && data.data.length > 0) {
        data.data.forEach(staff => {
          staffSelect.innerHTML += `<option value="${staff.ID}">${staff.Name}</option>`;
        });
      } else {
        staffSelect.innerHTML = '<option value="">该角色下暂无人员</option>';
      }
    } catch (error) {
      console.error('加载人员失败:', error);
      const staffSelect = document.getElementById('followup-staff-id');
      staffSelect.innerHTML = '<option value="">加载人员失败</option>';
    }
  }
  
  // 加载随访数据
  window.loadFollowupData = async function() {
    try {
      console.log('开始加载随访数据，客户ID:', customerId);
      
      if (!customerId) {
        console.error('无法获取客户ID');
        showNoDataTip('无法获取客户ID，请刷新页面重试');
        return;
      }
      
      // 显示加载状态
      const followupList = document.getElementById('followup-list');
      if (!followupList) {
        console.error('无法找到随访列表元素');
        return;
      }
      
      followupList.innerHTML = `
        <tr>
          <td colspan="9" class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">加载中...</p>
          </td>
        </tr>
      `;
      
      // 获取筛选条件
      const typeFilter = document.getElementById('followup-type-filter')?.value || '';
      const statusFilter = document.getElementById('followup-status-filter')?.value || '';
      const roleFilter = document.getElementById('followup-role-filter')?.value || '';
      const dateStart = document.getElementById('followup-date-start')?.value || '';
      const dateEnd = document.getElementById('followup-date-end')?.value || '';
      
      // 构建查询参数
      let url = `/api/followup/customer/${customerId}/details`;
      const queryParams = [];
      
      if (typeFilter) queryParams.push(`typeId=${typeFilter}`);
      if (statusFilter) queryParams.push(`statusId=${statusFilter}`);
      if (roleFilter) queryParams.push(`roleId=${roleFilter}`);
      if (dateStart) queryParams.push(`dateStart=${dateStart}`);
      if (dateEnd) queryParams.push(`dateEnd=${dateEnd}`);
      
      if (queryParams.length > 0) {
        url += '?' + queryParams.join('&');
      }
      
      console.log('请求随访数据URL:', url);
      
      // 请求数据
      const response = await fetch(url);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('获取随访记录失败:', response.status, errorText);
        throw new Error(`获取随访记录失败: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('获取到随访数据:', data);
      
      // 渲染数据
      window.renderFollowupList(data.data || []);
    } catch (error) {
      console.error('加载随访数据失败:', error);
      showNoDataTip('加载随访数据失败: ' + error.message);
    }
  }
  
  // 渲染随访列表
  window.renderFollowupList = function(followups) {
    try {
      console.log('开始渲染随访列表，数据条数:', followups?.length || 0);
      
      const followupList = document.getElementById('followup-list');
      const noDataTip = document.getElementById('no-followup-tip');
      
      if (!followupList || !noDataTip) {
        console.error('无法找到随访列表或提示元素');
        return;
      }
      
      if (!followups || followups.length === 0) {
        followupList.innerHTML = '';
        noDataTip.classList.remove('d-none');
        return;
      }
      
      // 隐藏无数据提示
      noDataTip.classList.add('d-none');
      
      // 按照时间倒序排序
      followups.sort((a, b) => {
        const dateA = new Date(a.followupDate || 0);
        const dateB = new Date(b.followupDate || 0);
        return dateB - dateA; // 降序，最新的在前面
      });
      
      // 生成表格行
      let html = '';
      followups.forEach((item, index) => {
        // 处理内容显示，截取前50个字符
        const contentPreview = item.content 
          ? (item.content.length > 50 ? item.content.substring(0, 50) + '...' : item.content)
          : '';
        
        // 优先使用角色名称，如果没有则使用角色文本
        const roleDisplay = item.roleName || item.followupRole || '-';
        
        // 计算倒序序号
        const reverseIndex = followups.length - index;
        
        html += `
          <tr>
            <td>${reverseIndex}</td>
            <td>${window.formatDate(item.followupDate)}</td>
            <td>${item.followupTypeName || '-'}</td>
            <td>${roleDisplay} ${item.staffName ? `(${item.staffName})` : ''}</td>
            <td title="${item.content || ''}" style="word-wrap: break-word; white-space: normal; min-width: 350px;">${item.content || '-'}</td>
            <td>${item.nextFollowupDate ? window.formatDate(item.nextFollowupDate) : '-'}</td>
            <td>
              <span class="badge bg-${window.getStatusColor(item.statusName)}">${item.statusName || '-'}</span>
            </td>
            <td>${window.formatDate(item.createTime)}</td>
            <td>
              <div class="d-flex justify-content-end">
                <button class="btn btn-sm btn-outline-primary me-2 edit-followup-btn" data-id="${item.ID}">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger delete-followup-btn" data-id="${item.ID}">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      });
      
      followupList.innerHTML = html;
      
      // 添加编辑和删除事件
      document.querySelectorAll('.edit-followup-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const id = this.getAttribute('data-id');
          window.editFollowup(id);
        });
      });
      
      document.querySelectorAll('.delete-followup-btn').forEach(btn => {
        btn.addEventListener('click', function() {
          const id = this.getAttribute('data-id');
          window.deleteFollowup(id);
        });
      });
      
      console.log('随访列表渲染完成');
    } catch (error) {
      console.error('渲染随访列表失败:', error);
      const followupList = document.getElementById('followup-list');
      if (followupList) {
        followupList.innerHTML = `
          <tr>
            <td colspan="9" class="text-center py-4 text-danger">
              <i class="fas fa-exclamation-triangle me-2"></i>
              渲染随访列表失败: ${error.message}
            </td>
          </tr>
        `;
      }
    }
  }
  
  // 显示添加随访模态框
  function showAddFollowupModal() {
    // 检查是否有客户ID
    if (!customerId) {
      showMessage({ type: 'error', message: '无法获取客户ID，请先选择一个客户' });
      return;
    }
    
    // 重置表单
    document.getElementById('followup-form').reset();
    document.getElementById('followup-id').value = '';
    document.getElementById('followup-customer-id').value = customerId;
    
    // 设置默认日期为今天
    document.getElementById('followup-date').value = formatDateForInput(new Date());
    
    // 设置操作人为当前登录用户ID
    const userId = $('#session-data').data('user-id');
    document.getElementById('followup-operator').value = userId;
    
    // 更新模态框标题
    document.getElementById('followupModalLabel').textContent = '添加随访记录';
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('followup-modal'));
    modal.show();
  }
  
  // 编辑随访记录
  window.editFollowup = async function(id) {
    try {
      // 请求随访记录数据
      const response = await fetch(`/api/followup/${id}`);
      if (!response.ok) {
        throw new Error('获取随访记录失败');
      }
      
      const data = await response.json();
      const followup = data.data;
      
      if (!followup) {
        throw new Error('随访记录不存在');
      }
      
      // 填充表单
      document.getElementById('followup-id').value = followup.ID;
      document.getElementById('followup-customer-id').value = followup.customerId;
      document.getElementById('followup-type').value = followup.dictId;
      document.getElementById('followup-date').value = formatDateForInput(followup.followupDate);
      document.getElementById('followup-status').value = followup.statusDictId;
      document.getElementById('followup-next-date').value = followup.nextFollowupDate ? formatDateForInput(followup.nextFollowupDate) : '';
      document.getElementById('followup-content').value = followup.content || '';
      
      // 设置操作人（如果有）或使用当前登录用户ID
      document.getElementById('followup-operator').value = followup.operatorBy || $('#session-data').data('user-id');
      
      // 先设置角色ID
      if (followup.roleId) {
        document.getElementById('followup-role-id').value = followup.roleId;
        
        // 手动触发角色变化事件，加载对应的人员列表
        await loadStaffByRoleId(followup.roleId);
        
        // 延迟设置人员ID，确保人员列表已加载
        setTimeout(() => {
          if (followup.staffId) {
            document.getElementById('followup-staff-id').value = followup.staffId;
          }
        }, 500);
      }
      
      // 更新模态框标题
      document.getElementById('followupModalLabel').textContent = '编辑随访记录';
      
      // 显示模态框
      const modal = new bootstrap.Modal(document.getElementById('followup-modal'));
      modal.show();
    } catch (error) {
      console.error('编辑随访记录失败:', error);
      showMessage({ type: 'error', message: '编辑随访记录失败: ' + error.message });
    }
  }
  
  // 保存随访记录
  async function saveFollowup() {
    try {
      // 表单验证
      const form = document.getElementById('followup-form');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      
      // 获取表单数据
      const id = document.getElementById('followup-id').value;
      const followupCustomerId = document.getElementById('followup-customer-id').value || customerId;
      
      // 验证客户ID
      if (!followupCustomerId) {
        showMessage({ type: 'error', message: '无法获取客户ID，请刷新页面重试' });
        return;
      }
      
      const dictId = document.getElementById('followup-type').value;
      const roleId = document.getElementById('followup-role-id').value;
      const staffId = document.getElementById('followup-staff-id').value;
      const followupDate = document.getElementById('followup-date').value;
      const statusDictId = document.getElementById('followup-status').value;
      const nextFollowupDate = document.getElementById('followup-next-date').value;
      
      // 验证必填字段
      if (!dictId) {
        showMessage({ type: 'error', message: '请选择随访类型' });
        return;
      }
      
      if (!roleId) {
        showMessage({ type: 'error', message: '请选择随访角色' });
        return;
      }
      
      if (!staffId) {
        showMessage({ type: 'error', message: '请选择随访人员' });
        return;
      }
      
      if (!followupDate) {
        showMessage({ type: 'error', message: '请选择随访日期' });
        return;
      }
      
      if (!statusDictId) {
        showMessage({ type: 'error', message: '请选择随访状态' });
        return;
      }
      
      // 获取当前登录用户ID作为操作人
      const operatorBy = document.getElementById('followup-operator').value || $('#session-data').data('user-id');
      
      const content = document.getElementById('followup-content').value;
      
      // 构建请求数据
      const followupData = {
        customerId: parseInt(followupCustomerId),
        dictId: parseInt(dictId),
        roleId: roleId ? parseInt(roleId) : null,
        staffId: staffId ? parseInt(staffId) : null,
        followupDate,
        statusDictId: parseInt(statusDictId),
        nextFollowupDate: nextFollowupDate || null,
        operatorBy,
        content
      };
      
      console.log('保存随访数据:', followupData);
      
      // 发送请求
      let response;
      if (id) {
        // 更新
        response = await fetch(`/api/followup/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(followupData)
        });
      } else {
        // 新增
        response = await fetch('/api/followup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(followupData)
        });
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '保存随访记录失败');
      }
      
      // 关闭模态框
      const modal = bootstrap.Modal.getInstance(document.getElementById('followup-modal'));
      modal.hide();
      
      // 显示成功提示
      showMessage({ type: 'success', message: id ? '更新随访记录成功' : '添加随访记录成功' });
      
      // 重新加载数据
      loadFollowupData();
    } catch (error) {
      console.error('保存随访记录失败:', error);
      showMessage({ type: 'error', message: '保存随访记录失败: ' + error.message });
    }
  }
  
  // 删除随访记录
  window.deleteFollowup = async function(id) {
    try {
      // 确认删除
      if (!confirm('确定要删除这条随访记录吗？')) {
        return;
      }
      
      // 发送删除请求
      const response = await fetch(`/api/followup/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('删除随访记录失败');
      }
      
      // 显示成功提示
      showMessage({ type: 'success', message: '删除随访记录成功' });
      
      // 重新加载数据
      loadFollowupData();
    } catch (error) {
      console.error('删除随访记录失败:', error);
      showMessage({ type: 'error', message: '删除随访记录失败: ' + error.message });
    }
  }
  
  // 显示无数据提示
  window.showNoDataTip = function(message = '暂无随访记录') {
    const followupList = document.getElementById('followup-list');
    const noDataTip = document.getElementById('no-followup-tip');
    
    followupList.innerHTML = '';
    noDataTip.classList.remove('d-none');
    noDataTip.textContent = message;
  }
  
  // 格式化日期显示
  window.formatDate = function(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  }
  
  // 格式化日期为input格式
  window.formatDateForInput = function(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }
  
  // 获取状态颜色
  window.getStatusColor = function(status) {
    if (!status) return 'secondary';
    
    switch (status) {
      case '待随访':
        return 'warning';
      case '已随访':
        return 'success';
      case '已完成':
        return 'primary';
      case '已取消':
        return 'secondary';
      case '拒绝参与':
        return 'danger';
      default:
        return 'info';
    }
  }
  
  // 显示消息提示
  window.showMessage = function(options) {
    const { type = 'info', message = '', duration = 3000 } = options;
    
    // 检查是否已经有message.js提供的showMessage函数
    if (typeof window.showMessage === 'function' && window.showMessage !== arguments.callee) {
      // 如果已经有全局showMessage函数，使用它
      return window.showMessage(options);
    }
    
    // 否则使用简单的alert
    alert(message);
  }
}); 