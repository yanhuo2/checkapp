// 随访功能JavaScript
document.addEventListener('DOMContentLoaded', function() {
  const orderId = document.getElementById('order-id')?.value;
  const userId = $('#session-data').data('user-id');
  let customerId = document.getElementById('edit-customer-primary-id')?.value;
  const customerPhone = document.getElementById('customer-phone')?.textContent;
  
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
          } else {
            console.error('无法从订单中获取客户ID');
            showNoDataTip('无法获取客户ID');
          }
        })
        .catch(error => {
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
            <div class="col-md-3">
              <select id="followup-type-filter" class="form-select">
                <option value="">全部随访类型</option>
              </select>
            </div>
            <div class="col-md-3">
              <select id="followup-status-filter" class="form-select">
                <option value="">全部随访状态</option>
              </select>
            </div>
            <div class="col-md-3">
              <input type="text" id="followup-role-filter" class="form-control" placeholder="随访角色">
            </div>
            <div class="col-md-3">
              <button id="followup-search-btn" class="btn btn-outline-primary w-100">
                <i class="fas fa-search me-2"></i>搜索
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
                <th>随访内容</th>
                <th>下次随访</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody id="followup-list">
              <tr>
                <td colspan="8" class="text-center py-4">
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
                
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="followup-type" class="form-label">随访类型 <span class="text-danger">*</span></label>
                    <select class="form-select" id="followup-type" name="followup-type" required>
                      <option value="">请选择随访类型</option>
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label for="followup-role" class="form-label">随访角色 <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="followup-role" name="followup-role" placeholder="如医生、健管师等" required>
                  </div>
                </div>
                
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="followup-date" class="form-label">随访日期 <span class="text-danger">*</span></label>
                    <input type="date" class="form-control" id="followup-date" name="followup-date" required>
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
                    <label for="followup-next-date" class="form-label">下次随访日期</label>
                    <input type="date" class="form-control" id="followup-next-date" name="followup-next-date">
                  </div>
                  <div class="col-md-6">
                    <label for="followup-operator" class="form-label">操作人</label>
                    <input type="text" class="form-control" id="followup-operator" name="followup-operator">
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
      
      // 填充筛选下拉框
      const typeFilter = document.getElementById('followup-type-filter');
      const statusFilter = document.getElementById('followup-status-filter');
      
      // 填充表单下拉框
      const typeSelect = document.getElementById('followup-type');
      const statusSelect = document.getElementById('followup-status');
      
      // 清空现有选项
      typeFilter.innerHTML = '<option value="">全部随访类型</option>';
      statusFilter.innerHTML = '<option value="">全部随访状态</option>';
      typeSelect.innerHTML = '<option value="">请选择随访类型</option>';
      statusSelect.innerHTML = '<option value="">请选择随访状态</option>';
      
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
    } catch (error) {
      console.error('加载字典数据失败:', error);
      showMessage({ type: 'error', message: '加载字典数据失败: ' + error.message });
    }
  }
  
  // 加载随访数据
  async function loadFollowupData() {
    try {
      if (!customerId) {
        console.error('无法获取客户ID');
        showNoDataTip('无法获取客户ID');
        return;
      }
      
      // 显示加载状态
      const followupList = document.getElementById('followup-list');
      followupList.innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">加载中...</p>
          </td>
        </tr>
      `;
      
      // 获取筛选条件
      const typeFilter = document.getElementById('followup-type-filter').value;
      const statusFilter = document.getElementById('followup-status-filter').value;
      const roleFilter = document.getElementById('followup-role-filter').value;
      
      // 构建查询参数
      let url = `/api/followup/customer/${customerId}/details`;
      const queryParams = [];
      
      if (typeFilter) queryParams.push(`typeId=${typeFilter}`);
      if (statusFilter) queryParams.push(`statusId=${statusFilter}`);
      if (roleFilter) queryParams.push(`role=${encodeURIComponent(roleFilter)}`);
      
      if (queryParams.length > 0) {
        url += '?' + queryParams.join('&');
      }
      
      // 请求数据
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('获取随访记录失败');
      }
      
      const data = await response.json();
      
      // 渲染数据
      renderFollowupList(data.data || []);
    } catch (error) {
      console.error('加载随访数据失败:', error);
      showNoDataTip('加载随访数据失败: ' + error.message);
    }
  }
  
  // 渲染随访列表
  function renderFollowupList(followups) {
    const followupList = document.getElementById('followup-list');
    const noDataTip = document.getElementById('no-followup-tip');
    
    if (!followups || followups.length === 0) {
      followupList.innerHTML = '';
      noDataTip.classList.remove('d-none');
      return;
    }
    
    // 隐藏无数据提示
    noDataTip.classList.add('d-none');
    
    // 生成表格行
    let html = '';
    followups.forEach((item, index) => {
      // 处理内容显示，截取前50个字符
      const contentPreview = item.content 
        ? (item.content.length > 50 ? item.content.substring(0, 50) + '...' : item.content)
        : '';
      
      html += `
        <tr>
          <td>${index + 1}</td>
          <td>${formatDate(item.followupDate)}</td>
          <td>${item.followupTypeName || '-'}</td>
          <td>${item.followupRole || '-'}</td>
          <td title="${item.content || ''}">${contentPreview || '-'}</td>
          <td>${item.nextFollowupDate ? formatDate(item.nextFollowupDate) : '-'}</td>
          <td>
            <span class="badge bg-${getStatusColor(item.statusName)}">${item.statusName || '-'}</span>
          </td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-1 edit-followup-btn" data-id="${item.ID}">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger delete-followup-btn" data-id="${item.ID}">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>
      `;
    });
    
    followupList.innerHTML = html;
    
    // 添加编辑和删除事件
    document.querySelectorAll('.edit-followup-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const id = this.getAttribute('data-id');
        editFollowup(id);
      });
    });
    
    document.querySelectorAll('.delete-followup-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const id = this.getAttribute('data-id');
        deleteFollowup(id);
      });
    });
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
    
    // 设置默认操作人
    const userNameElement = document.querySelector('.user-name');
    const userName = userNameElement ? userNameElement.textContent.trim() : '';
    document.getElementById('followup-operator').value = userName;
    
    // 更新模态框标题
    document.getElementById('followupModalLabel').textContent = '添加随访记录';
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('followup-modal'));
    modal.show();
  }
  
  // 编辑随访记录
  async function editFollowup(id) {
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
      document.getElementById('followup-role').value = followup.followupRole || '';
      document.getElementById('followup-date').value = formatDateForInput(followup.followupDate);
      document.getElementById('followup-status').value = followup.statusDictId;
      document.getElementById('followup-next-date').value = followup.nextFollowupDate ? formatDateForInput(followup.nextFollowupDate) : '';
      document.getElementById('followup-operator').value = followup.operatorBy || '';
      document.getElementById('followup-content').value = followup.content || '';
      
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
      const followupRole = document.getElementById('followup-role').value;
      const followupDate = document.getElementById('followup-date').value;
      const statusDictId = document.getElementById('followup-status').value;
      const nextFollowupDate = document.getElementById('followup-next-date').value;
      const operatorBy = document.getElementById('followup-operator').value;
      const content = document.getElementById('followup-content').value;
      
      // 构建请求数据
      const followupData = {
        customerId: parseInt(followupCustomerId),
        dictId: parseInt(dictId),
        followupRole,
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
  async function deleteFollowup(id) {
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
  function showNoDataTip(message) {
    const followupList = document.getElementById('followup-list');
    const noDataTip = document.getElementById('no-followup-tip');
    
    followupList.innerHTML = '';
    noDataTip.classList.remove('d-none');
    noDataTip.textContent = message || '暂无随访记录';
  }
  
  // 格式化日期显示
  function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  }
  
  // 格式化日期为input格式
  function formatDateForInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }
  
  // 获取状态颜色
  function getStatusColor(status) {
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
  function showMessage(options) {
    // 检查是否有全局showMessage函数
    if (typeof window.showMessage === 'function') {
      window.showMessage(options);
    } else {
      // 如果没有，使用alert
      const prefix = options.type === 'error' ? '错误: ' : '';
      alert(prefix + options.message);
    }
  }
}); 