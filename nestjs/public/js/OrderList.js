document.addEventListener("DOMContentLoaded", () => {
  // 通过检查cookie中的connect.sid字段来判断用户是否登录
  function isUserLoggedIn() {
    const cookies = document.cookie.split(';');
    return cookies.some(cookie => cookie.trim().startsWith('connect.sid='));
  }
  
  // 标记用户是否已登录
  const userLoggedInStatus = isUserLoggedIn();
  
  // 获取当前登录用户ID
  let userId = null;
  
  // 尝试从页面元素或全局变量中获取用户ID
  if (typeof window.currentUserId !== 'undefined') {
    userId = window.currentUserId;
  } else if (document.querySelector('meta[name="user-id"]')) {
    const userIdMeta = document.querySelector('meta[name="user-id"]');
    const userIdContent = userIdMeta.getAttribute('content');
    if (userIdContent && userIdContent.trim() !== '') {
      userId = userIdContent;
    }
  }
  
  const orderTableBody = document.getElementById("order-table-body");
  const searchDiagnosisInput = document.getElementById("search-diagnosis");
  const searchStartDateInput = document.getElementById("search-start-date");
  const searchEndDateInput = document.getElementById("search-end-date");
  const searchModuleSelect = document.getElementById("search-module");
  const searchDoctorSelect = document.getElementById("search-doctor");
  const searchOrderTypeSelect = document.getElementById("search-order-type");
  const searchGroupNameInput = document.getElementById("search-group-name");
  const searchCustomerNameInput = document.getElementById("search-customer-name");
  const searchCustomerPhoneInput = document.getElementById("search-customer-phone");
  const adviceModuleSelect = document.getElementById("advice-module-select");
  const doctorSelect = document.getElementById("doctor-select");
  const searchButton = document.getElementById("search-btn");
  const resetButton = document.getElementById("reset-btn");
  const checkAllCheckbox = document.getElementById("check-all");
  const submitButton = document.getElementById("submit-button");
  
  // 添加搜索区域展开/收起功能
  const toggleSearchBtn = document.getElementById("toggle-search-btn");
  const searchArea = document.querySelector(".search-area");
  
  // 简化搜索框元素
  const searchCustomerNameCollapsed = document.getElementById("search-customer-name-collapsed");
  const searchStartDateCollapsed = document.getElementById("search-start-date-collapsed");
  const searchEndDateCollapsed = document.getElementById("search-end-date-collapsed");
  const searchBtnCollapsed = document.getElementById("search-btn-collapsed");
  const resetBtnCollapsed = document.getElementById("reset-btn-collapsed");
  
  // 从本地存储获取搜索区域状态
  const isSearchAreaCollapsed = localStorage.getItem('orderList_searchAreaCollapsed') === 'true';
  
  // 初始化搜索区域状态
  if (isSearchAreaCollapsed) {
    searchArea.classList.add('collapsed');
    toggleSearchBtn.classList.add('collapsed');
  }
  
  // 同步展开/收起状态的输入框值
  function syncInputValues(fromCollapsed = false) {
    if (fromCollapsed) {
      // 从收起状态同步到展开状态
      searchCustomerNameInput.value = searchCustomerNameCollapsed.value;
      searchStartDateInput.value = searchStartDateCollapsed.value;
      searchEndDateInput.value = searchEndDateCollapsed.value;
    } else {
      // 从展开状态同步到收起状态
      searchCustomerNameCollapsed.value = searchCustomerNameInput.value;
      searchStartDateCollapsed.value = searchStartDateInput.value;
      searchEndDateCollapsed.value = searchEndDateInput.value;
    }
  }
  
  // 分页相关元素
  const pageSizeSelect = document.getElementById("page-size");
  const firstPageBtn = document.getElementById("first-page");
  const prevPageBtn = document.getElementById("prev-page");
  const nextPageBtn = document.getElementById("next-page");
  const lastPageBtn = document.getElementById("last-page");
  const currentPageEl = document.getElementById("current-page");
  const totalPagesEl = document.getElementById("total-pages");
  const currentRangeEl = document.getElementById("current-range");
  const totalCountEl = document.getElementById("total-count");
  
  // 分页状态变量
  let currentPage = 1;
  let pageSize = 10;
  let totalPages = 1;
  let totalCount = 0;

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.id = 'cancel-button';
  cancelButton.className = 'btn btn-danger ms-2';
  cancelButton.textContent = '取消分配';
  
  // 将取消按钮添加到提交按钮后面
  submitButton.parentNode.insertBefore(cancelButton, submitButton.nextSibling);

  // 添加确认对话框
  const modalHtml = `
    <div class="modal fade" id="cancelConfirmModal" tabindex="-1" aria-labelledby="cancelConfirmModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="cancelConfirmModalLabel">确认取消分配</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <p>您确定要取消以下订单的管理模块和医生分配吗？</p>
            <div id="selectedOrdersList" class="mt-3"></div>
            <div class="alert alert-warning mt-3">
              <i class="fas fa-exclamation-triangle me-2"></i>
              警告：取消分配后，这些订单的建议内容将无法保留，并且用户将无法登录客户端。
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
            <button type="button" class="btn btn-danger" onclick="confirmCancel()">确认取消</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // 如果模态框不存在，则添加到页面
  if (!document.getElementById('cancelConfirmModal')) {
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  // 取消按钮点击事件
  cancelButton.addEventListener('click', () => {
    const selectedOrders = [];
    document.querySelectorAll(".order-checkbox").forEach((checkbox) => {
      if (checkbox.checked) {
        const row = checkbox.closest('tr');
        selectedOrders.push({
          orderId: checkbox.getAttribute("rowKey"),
          name: row.cells[2].textContent,
          phone: row.cells[3].textContent
        });
      }
    });

    if (selectedOrders.length === 0) {
      showMessage({
        message: "请选择要取消分配的订单",
        type: "warning"
      });
      return;
    }

    const ordersList = document.getElementById('selectedOrdersList');
    ordersList.innerHTML = selectedOrders.map(order => `
      <div class="mb-2">
        <strong>客户姓名：</strong>${order.name}
        <strong class="ms-3">手机号：</strong>${order.phone}
      </div>
    `).join('');

    const modal = new bootstrap.Modal(document.getElementById('cancelConfirmModal'));
    modal.show();
  });

  // 确认取消的处理函数
  window.confirmCancel = async function() {
    const selectedOrderIds = [];
    document.querySelectorAll(".order-checkbox").forEach((checkbox) => {
      if (checkbox.checked) {
        selectedOrderIds.push(checkbox.getAttribute("rowKey"));
      }
    });

    try {
      const response = await fetch('/api/orders/cancel-assignment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderIds: selectedOrderIds
        })
      });

      if (!response.ok) {
        throw new Error('取消分配失败');
      }

      // 关闭模态框
      const modal = bootstrap.Modal.getInstance(document.getElementById('cancelConfirmModal'));
      modal.hide();

      showMessage({
        message: "已成功取消所选订单的分配",
        type: "success"
      });

      // 重新加载订单列表
      await fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
    } catch (error) {
      console.error('Error canceling assignments:', error);
      showMessage({
        message: `取消分配失败：${error.message}`,
        type: "error"
      });
    }
  };

  let orders = [];
  let filteredOrders = [];

  // 设置默认日期为昨天
  const today = new Date();
  today.setDate(today.getDate() - 1);
  const yesterdayStr = today.toISOString().split("T")[0];
  
  // 从 localStorage 恢复搜索值，如果没有则使用默认值
  const savedDiagnosis = localStorage.getItem('orderList_diagnosis') || "";
  const savedStartDate = localStorage.getItem('orderList_startDate') || yesterdayStr;
  const savedEndDate = localStorage.getItem('orderList_endDate') || yesterdayStr;
  const savedModule = localStorage.getItem('orderList_module') || "";
  const savedDoctor = localStorage.getItem('orderList_doctor') || "";
  const savedOrderType = localStorage.getItem('orderList_orderType') || "";
  const savedGroupName = localStorage.getItem('orderList_groupName') || "";
  const savedPageSize = localStorage.getItem('orderList_pageSize') || "10";
  let savedCustomerName = localStorage.getItem('orderList_customerName') || "";
  let savedCustomerPhone = localStorage.getItem('orderList_customerPhone') || "";

  // 设置初始值
  searchDiagnosisInput.value = savedDiagnosis;
  searchStartDateInput.value = savedStartDate;
  searchEndDateInput.value = savedEndDate;
  searchGroupNameInput.value = savedGroupName;
  pageSize = parseInt(savedPageSize);
  pageSizeSelect.value = savedPageSize;

  // 添加客户姓名和手机号搜索变量
  // let searchCustomerNameInput;
  // let searchCustomerPhoneInput;
  // let savedCustomerName = '';
  // let savedCustomerPhone = '';
  searchCustomerNameInput.value = savedCustomerName;
  searchCustomerPhoneInput.value = savedCustomerPhone;

  // 添加回车键触发搜索功能
  function handleEnterKeySearch(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchButton.click();
    }
  }

  // 重置搜索条件
  function resetSearch() {
    searchDiagnosisInput.value = "";
    searchStartDateInput.value = yesterdayStr;
    searchEndDateInput.value = yesterdayStr;
    searchModuleSelect.value = "";
    searchDoctorSelect.value = "";
    searchOrderTypeSelect.value = "";
    searchGroupNameInput.value = "";
    searchCustomerNameInput.value = '';
    searchCustomerPhoneInput.value = '';
    currentPage = 1;
    pageSize = 10;
    pageSizeSelect.value = "10";

    localStorage.removeItem('orderList_diagnosis');
    localStorage.removeItem('orderList_startDate');
    localStorage.removeItem('orderList_endDate');
    localStorage.removeItem('orderList_module');
    localStorage.removeItem('orderList_doctor');
    localStorage.removeItem('orderList_orderType');
    localStorage.removeItem('orderList_groupName');
    localStorage.removeItem('orderList_pageSize');
    savedCustomerName = '';
    savedCustomerPhone = '';
    localStorage.removeItem('orderList_customerName');
    localStorage.removeItem('orderList_customerPhone');

    fetchOrders(yesterdayStr, yesterdayStr);
  }

  // 保存搜索值到 localStorage
  function saveSearchValues() {
    localStorage.setItem('orderList_diagnosis', searchDiagnosisInput.value);
    localStorage.setItem('orderList_startDate', searchStartDateInput.value);
    localStorage.setItem('orderList_endDate', searchEndDateInput.value);
    localStorage.setItem('orderList_module', searchModuleSelect.value);
    localStorage.setItem('orderList_doctor', searchDoctorSelect.value);
    localStorage.setItem('orderList_orderType', searchOrderTypeSelect.value);
    localStorage.setItem('orderList_groupName', searchGroupNameInput.value);
    localStorage.setItem('orderList_pageSize', pageSize.toString());
    
    // 判断使用哪个输入框的值
    if (searchArea.classList.contains('collapsed')) {
      savedCustomerName = searchCustomerNameCollapsed.value;
    } else {
      savedCustomerName = searchCustomerNameInput.value;
    }
    savedCustomerPhone = searchCustomerPhoneInput.value;
    localStorage.setItem('orderList_customerName', searchCustomerNameInput.value);
    localStorage.setItem('orderList_customerPhone', searchCustomerPhoneInput.value);
  }

  // 初始化管理模块选项
  async function initModuleOptions() {
    try {
      const response = await fetch("/api/advice-module");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const modules = await response.json();

      // 清空现有选项
      searchModuleSelect.innerHTML = '<option value="">全部管理模块</option>';
      adviceModuleSelect.innerHTML = '<option value="">请选择管理模块</option>';

      // 添加选项
      modules.forEach(module => {
        // 为搜索区域的下拉框添加选项
        const searchOption = document.createElement('option');
        searchOption.value = module.ID;
        searchOption.textContent = module.name;
        searchModuleSelect.appendChild(searchOption);

        // 为底部工具栏的下拉框添加选项
        const adviceOption = document.createElement('option');
        adviceOption.value = module.ID;
        adviceOption.textContent = module.name;
        adviceModuleSelect.appendChild(adviceOption);
      });

      // 恢复保存的选择
      if (savedModule) {
        searchModuleSelect.value = savedModule;
      }
    } catch (error) {
      console.error("Failed to fetch advice modules:", error);
      showMessage('获取管理模块列表失败，请刷新页面重试');
    }
  }

  // 初始化医生选项
  async function initDoctorOptions() {
    try {
      const response = await fetch("/api/users/order-doctors");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const doctors = await response.json();

      // 清空现有选项
      searchDoctorSelect.innerHTML = '<option value="">全部医生</option>';
      doctorSelect.innerHTML = '<option value="">请选择医生</option>';

      // 添加选项
      doctors.forEach(doctor => {
        // 为搜索区域的下拉框添加选项
        const searchOption = document.createElement('option');
        searchOption.value = doctor.ID;
        searchOption.textContent = doctor.name;
        searchDoctorSelect.appendChild(searchOption);

        // 为底部工具栏的下拉框添加选项
        const doctorOption = document.createElement('option');
        doctorOption.value = doctor.ID;
        doctorOption.textContent = doctor.name;
        doctorSelect.appendChild(doctorOption);
      });

      // 恢复保存的选择
      if (savedDoctor) {
        searchDoctorSelect.value = savedDoctor;
      }
    } catch (error) {
      console.error("Failed to fetch doctors:", error);
      showMessage('获取医生列表失败，请刷新页面重试');
    }
  }

  // 获取有订单的日期列表
  async function getDatesWithOrders() {
    try {
      const response = await fetch('/api/orders/dates-with-orders');
      if (!response.ok) {
        throw new Error('Failed to fetch dates with orders');
      }
      const dates = await response.json();
      return dates;
    } catch (error) {
      console.error('Error fetching dates with orders:', error);
      return [];
    }
  }

  // 获取诊断名称列表并设置搜索提示
  async function setupDiagnosisSearch() {
    try {
      const response = await fetch('/api/orders/diagnosis-names');
      if (!response.ok) {
        throw new Error('Failed to fetch diagnosis names');
      }
      const diagnosisNames = await response.json();
      
      // 创建 datalist 元素
      const datalist = document.createElement('datalist');
      datalist.id = 'diagnosis-list';
      
      // 添加选项
      diagnosisNames.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        datalist.appendChild(option);
      });
      
      // 添加到页面
      document.body.appendChild(datalist);
      
      // 将 datalist 与输入框关联
      searchDiagnosisInput.setAttribute('list', 'diagnosis-list');
    } catch (error) {
      console.error('Error setting up diagnosis search:', error);
    }
  }

  // 初始化日期选择器
  async function initializeDatePicker() {
    const datesWithOrders = await getDatesWithOrders();
    
    const commonConfig = {
      dateFormat: "Y-m-d",
      locale: "zh",
      inline: false,
      // 移除 disable 和 enable 配置，允许选择任何日期
      onReady: function(selectedDates, dateStr, instance) {
        const customStyle = document.createElement('style');
        customStyle.innerHTML = `
          /* 日期样式 */
          .flatpickr-calendar .flatpickr-day:not(.prevMonthDay):not(.nextMonthDay) {
            color: #333 !important;
            background-color: transparent !important;
          }
          
          /* 上个月和下个月的日期 */
          .flatpickr-calendar .flatpickr-day.prevMonthDay,
          .flatpickr-calendar .flatpickr-day.nextMonthDay {
            color: #ccc !important;
            opacity: 1 !important;
          }
          
          /* 选中的日期 */
          .flatpickr-calendar .flatpickr-day.selected {
            background-color: #1a73e8 !important;
            color: white !important;
            border-color: #1a73e8 !important;
            font-weight: 600 !important;
          }
          
          /* 鼠标悬停效果 */
          .flatpickr-calendar .flatpickr-day:hover {
            background-color: #d2e3fc !important;
          }
        `;
        instance.calendarContainer.appendChild(customStyle);
      }
    };

    // 初始化开始日期选择器
    const startDatePicker = flatpickr(searchStartDateInput, {
      ...commonConfig,
      defaultDate: savedStartDate,
      onChange: function(selectedDates, dateStr) {
        endDatePicker.set('minDate', dateStr);
        
        if (searchEndDateInput.value) {
          if (new Date(searchEndDateInput.value) < new Date(dateStr)) {
            endDatePicker.setDate(dateStr);
          }
        }
        saveSearchValues();
      }
    });

    // 初始化结束日期选择器
    const endDatePicker = flatpickr(searchEndDateInput, {
      ...commonConfig,
      defaultDate: savedEndDate,
      minDate: savedStartDate,
      onChange: function(selectedDates, dateStr) {
        saveSearchValues();
      }
    });
  }
  
  // 更新分页信息显示
  function updatePaginationInfo(totalItems, currentPage, pageSize) {
    totalCount = totalItems;
    totalPages = Math.ceil(totalItems / pageSize);
    
    // 计算当前页显示的记录范围
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);
    
    // 更新页面显示
    currentPageEl.textContent = currentPage;
    totalPagesEl.textContent = totalPages;
    currentRangeEl.textContent = totalItems > 0 ? `${start}-${end}` : '0-0';
    totalCountEl.textContent = totalItems;
    
    // 启用/禁用分页按钮
    firstPageBtn.classList.toggle('disabled', currentPage <= 1);
    prevPageBtn.classList.toggle('disabled', currentPage <= 1);
    nextPageBtn.classList.toggle('disabled', currentPage >= totalPages);
    lastPageBtn.classList.toggle('disabled', currentPage >= totalPages);
  }
  
  // 获取特定日期范围的订单数据
  const fetchOrders = async (startDate, endDate) => {
    try {
      // 检查用户是否已登录（通过cookie判断）
        window.globalLoading.show();
      
      const moduleId = searchModuleSelect.value;
      const doctorId = searchDoctorSelect.value;
      
      // 判断使用哪个输入框的值
      let customerName = '';
      if (searchArea.classList.contains('collapsed') && searchCustomerNameCollapsed) {
        customerName = searchCustomerNameCollapsed.value || '';
      } else if (searchCustomerNameInput) {
        customerName = searchCustomerNameInput.value || '';
      }
      
      const customerPhone = searchCustomerPhoneInput?.value || '';

      let url = `/api/orders/past-day?startDate=${startDate}&endDate=${endDate}`;
      
      if (moduleId) {
        url += `&moduleId=${moduleId}`;
      }
      
      if (doctorId) {
        url += `&doctorId=${doctorId}`;
      }

      if (customerName) {
        url += `&customerName=${encodeURIComponent(customerName)}`;
      }

      if (customerPhone) {
        url += `&customerPhone=${encodeURIComponent(customerPhone)}`;
      }
      
      // 添加分页参数
      url += `&page=${currentPage}&limit=${pageSize}`;
      
      console.log("Fetching orders with URL:", url);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // 服务器现在返回的是包含分页信息的对象
      const result = await response.json();
      console.log("Fetched Orders Result:", result);
      
      // 解构获取订单数据和分页信息
      if (result && result.data) {
        orders = result.data;
        
        // 更新分页信息
        if (result.pagination) {
          updatePaginationInfo(
            result.pagination.total, 
            result.pagination.currentPage, 
            result.pagination.limit
          );
        }
        
        // 进行本地搜索过滤
        await searchAsync();
      } else {
        // 如果没有数据，清空表格并显示提示信息
        orders = [];
        renderOrders([]);
        updatePaginationInfo(0, 1, pageSize);
      }
      
      // 只在用户登录时隐藏 loading 效果
        window.globalLoading.hide();
    } catch (error) {
      // 只在用户登录时隐藏 loading 效果
        window.globalLoading.hide();
      
      console.error("Failed to fetch orders:", error);
      // 发生错误时清空表格并显示错误信息
      orders = [];
      renderOrders([]);
      updatePaginationInfo(0, 1, pageSize);
      showMessage({
        message: "获取订单数据失败，请重试",
        type: "error"
      });
    }
  };

  async function searchAsync() {
    const searchTerm = searchDiagnosisInput.value.toLowerCase();
    const orderType = searchOrderTypeSelect.value;
    const groupName = searchGroupNameInput.value.toLowerCase();
    const customerName = searchCustomerNameInput?.value.toLowerCase() || '';
    const customerPhone = searchCustomerPhoneInput?.value.toLowerCase() || '';
    
    console.log("Search filters:", { 
      searchTerm, 
      orderType, 
      groupName, 
      customerName, 
      customerPhone 
    });
    console.log("Orders before filtering:", orders);
    
    filteredOrders = orders.filter(order => {
      const matchDiagnosis = !searchTerm || 
        (order.diagnosisNames && order.diagnosisNames.toLowerCase().includes(searchTerm));
      
      const matchOrderType = !orderType || 
        order.Order_Type === orderType;
      
      const matchGroupName = !groupName || 
        (order.Check_Group_Name && order.Check_Group_Name.toLowerCase().includes(groupName));
      
      // 使用 name 或 Customer_Name 字段
      const matchCustomerName = !customerName || 
        ((order.name && order.name.toLowerCase().includes(customerName)) || 
         (order.Customer_Name && order.Customer_Name.toLowerCase().includes(customerName)));
      
      // 使用 phone 或 Customer_Phone 字段
      const matchCustomerPhone = !customerPhone || 
        ((order.phone && order.phone.toLowerCase().includes(customerPhone)) || 
         (order.Customer_Phone && order.Customer_Phone.toLowerCase().includes(customerPhone)));
      
      console.log("Order filtering details:", {
        orderId: order.OrderID,
        customerName: order.Customer_Name || order.name,
        customerPhone: order.Customer_Phone || order.phone,
        matchDiagnosis,
        matchOrderType,
        matchGroupName,
        matchCustomerName,
        matchCustomerPhone
      });
      
      return matchDiagnosis && matchOrderType && matchGroupName && matchCustomerName && matchCustomerPhone;
    });
    
    console.log("Orders after filtering:", filteredOrders);
    renderOrders(filteredOrders);
  }

  function updateCheckAllState() {
    const checkAllCheckbox = document.getElementById('check-all');
    const orderCheckboxes = document.querySelectorAll('.order-checkbox');
    const checkedCount = document.querySelectorAll('.order-checkbox:checked').length;
    
    if (orderCheckboxes.length > 0) {
      checkAllCheckbox.checked = checkedCount === orderCheckboxes.length;
      checkAllCheckbox.indeterminate = checkedCount > 0 && checkedCount < orderCheckboxes.length;
    } else {
      checkAllCheckbox.checked = false;
      checkAllCheckbox.indeterminate = false;
    }
  }

  // 修改现有的 renderOrders 函数，添加状态图标
  async function renderOrders(data) {
    // 确保在渲染新数据前清空表格
    orderTableBody.innerHTML = "";
    
    console.log("Rendering Orders:", data);
    if (!data || data.length === 0) {
        const row = document.createElement("tr");
        row.innerHTML = '<td colspan="14" class="text-center">没有找到相关订单</td>';
        orderTableBody.appendChild(row);
        return;
    }

    // 直接渲染订单数据，不再获取最新建议日志
    data.forEach((order, index) => {
        // 创建状态图标
        const robotIcon = `<i class="fas fa-robot status-icon ${order.AI_Created === 1 ? 'active' : 'inactive'}"></i>`;
        const humanIcon = `<i class="fas fa-user status-icon ${order.AI_Created === 0 ? 'active' : 'inactive'}"></i>`;

        // 格式化订单时间为年月日时分
        const orderTime = new Date(order.Order_Time);
        const formattedTime = orderTime.getFullYear() + '-' + 
                           String(orderTime.getMonth() + 1).padStart(2, '0') + '-' + 
                           String(orderTime.getDate()).padStart(2, '0') + '  ' + 
                           String(orderTime.getHours()).padStart(2, '0') + ':' + 
                           String(orderTime.getMinutes()).padStart(2, '0');

        // 计算年龄
        let age = '-';
        if (order.birthday) {
            const birthDate = new Date(order.birthday);
            const today = new Date();
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                calculatedAge--;
            }
            age = calculatedAge.toString();
        }

        // 计算序号，考虑分页
        const rowNumber = (currentPage - 1) * pageSize + index + 1;

        const html = `
            <tr class="table-row">
                <td><input type="checkbox" class="order-checkbox" rowKey="${order.OrderID}"></td>
                <td>${rowNumber}</td>
                <td>${order.name || '-'}</td>
                <td>${order.phone || '-'}</td>
                <td>${order.gender || '-'}</td>
                <td>${age}</td>
                <td>${formattedTime}</td>
                <td>${order.Order_Type || ''}</td>
                <td>${order.Check_Group_Name || ''}</td>
                <td>${order.diagnosisNames || '-'}</td>
                <td>${order.Advice_Module_ID ? (order.AdviceModuleName || '已分配') : '-'}</td>
                <td>${order.managerName || '-'}</td>
                <td>${order.doctorName || '-'}</td>
                <td style="text-align: center">${robotIcon}${humanIcon}</td>
                <td>
                    <button type="button" class="btn btn-primary btn-sm btn-edit">
                        编辑建议
                    </button>
                </td>
            </tr>
        `;

        orderTableBody.insertAdjacentHTML('beforeend', html);
        const row = orderTableBody.lastElementChild;
        
        // 添加编辑按钮点击事件
        const editBtn = row.querySelector('.btn-edit');
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.location.href = `/AdviceEdit/${order.OrderID}`;
        });

        // 添加行点击事件
        row.addEventListener('click', (e) => {
            if (e.target.closest('.btn-edit')) {
                return;
            }
            const checkbox = row.querySelector('.order-checkbox');
            checkbox.checked = !checkbox.checked;
            checkbox.dispatchEvent(new Event('change'));
            row.classList.toggle('table-active', checkbox.checked);
        });

        // 添加复选框点击事件
        const checkbox = row.querySelector('.order-checkbox');
        checkbox.addEventListener('click', (e) => {
            e.stopPropagation();
            row.classList.toggle('table-active', e.target.checked);
            updateCheckAllState();
        });
    });

    // 更新选中状态
    updateCheckAllState();
  }

  // 分页按钮事件处理
  firstPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage = 1;
      fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
    }
  });
  
  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
    }
  });
  
  nextPageBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
    }
  });
  
  lastPageBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage = totalPages;
      fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
    }
  });
  
  // 每页显示数量选择器
  pageSizeSelect.addEventListener('change', () => {
    pageSize = parseInt(pageSizeSelect.value);
    currentPage = 1; // 切换每页数量时，返回第一页
    saveSearchValues();
    fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
  });

  // 填充医生下拉菜单
  const populateDoctors = async () => {
    try {
      const response = await fetch("/api/users/order-doctors");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const doctors = await response.json();
      console.log("Fetched Doctors:", doctors);

      const doctorSelect = document.getElementById("doctor-select");
      doctorSelect.innerHTML = '<option value="">请选择医生</option>';
      doctors.forEach((doctor) => {
        const option = document.createElement("option");
        option.value = doctor.ID;
        option.textContent = doctor.name;
        doctorSelect.appendChild(option);
      });
    } catch (error) {
      console.error("Failed to fetch doctors:", error);
      showMessage({
        message: "获取医生列表失败，请刷新页面重试",
        type: "error"
      });
    }
  };

  // 填充 Advice_Module 下拉菜单
  const populateAdviceModules = async () => {
    try {
      const response = await fetch("/api/advice-module");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const adviceModules = await response.json();
      // console.log("Fetched Advice Modules:", adviceModules); // 添加日志记录

      const adviceModuleSelect = document.getElementById(
        "advice-module-select"
      );
      adviceModuleSelect.innerHTML = '<option value="">请选择管理模块</option>'; // 清空容器
      adviceModules.forEach((module) => {
        if (module.ID !== undefined && module.name !== undefined) {
          const option = document.createElement("option");
          option.value = module.ID;
          option.textContent = module.name;
          adviceModuleSelect.appendChild(option);
        } else {
          console.error("Undefined ID or Name in Advice Module:", module); // 添加日志记录
        }
      });
    } catch (error) {
      console.error("Failed to fetch advice modules:", error);
    }
  };

  // 初始化订单类型选项
  async function initOrderTypes() {
    try {
      const response = await fetch("/api/orders/order-types");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const orderTypes = await response.json();
      
      // 清空现有选项
      searchOrderTypeSelect.innerHTML = '<option value="">全部订单类型</option>';
      
      // 添加选项
      orderTypes.forEach(type => {  
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        searchOrderTypeSelect.appendChild(option);
      });

      // 恢复保存的选择
      if (savedOrderType) {
        searchOrderTypeSelect.value = savedOrderType;
      }
    } catch (error) {
      console.error("Failed to fetch order types:", error);
      showMessage('获取订单类型列表失败，请刷新页面重试');
    }
  }

  // 事件监听器
  searchButton.addEventListener('click', () => {
    currentPage = 1; // 搜索时重置为第一页
    saveSearchValues();
    fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
  });
  
  resetButton.addEventListener('click', () => {
    // 先清空所有搜索条件
    searchDiagnosisInput.value = "";
    searchStartDateInput.value = yesterdayStr;
    searchEndDateInput.value = yesterdayStr;
    searchModuleSelect.value = "";
    searchDoctorSelect.value = "";
    searchOrderTypeSelect.value = "";
    searchGroupNameInput.value = "";
    searchCustomerNameInput.value = '';
    searchCustomerPhoneInput.value = '';

    // 然后清除 localStorage
    localStorage.removeItem('orderList_diagnosis');
    localStorage.removeItem('orderList_startDate');
    localStorage.removeItem('orderList_endDate');
    localStorage.removeItem('orderList_module');
    localStorage.removeItem('orderList_doctor');
    localStorage.removeItem('orderList_orderType');
    localStorage.removeItem('orderList_groupName');
    localStorage.removeItem('orderList_customerName');
    localStorage.removeItem('orderList_customerPhone');

    // 最后获取数据
    fetchOrders(yesterdayStr, yesterdayStr);
  });
  
  // 修改这些事件监听器，只保存值而不触发搜索
  searchModuleSelect.addEventListener('change', saveSearchValues);
  searchDoctorSelect.addEventListener('change', saveSearchValues);
  searchDiagnosisInput.addEventListener('input', saveSearchValues);
  searchOrderTypeSelect.addEventListener('change', saveSearchValues);
  searchGroupNameInput.addEventListener('input', saveSearchValues);
  searchCustomerNameInput.addEventListener('input', saveSearchValues);
  searchCustomerPhoneInput.addEventListener('input', saveSearchValues);
  
  // 添加回车键触发搜索的事件监听器
  searchDiagnosisInput.addEventListener('keydown', handleEnterKeySearch);
  searchGroupNameInput.addEventListener('keydown', handleEnterKeySearch);
  searchCustomerNameInput.addEventListener('keydown', handleEnterKeySearch);
  searchCustomerPhoneInput.addEventListener('keydown', handleEnterKeySearch);

  // 全选复选框
  checkAllCheckbox.addEventListener("change", (event) => {
    const isChecked = event.target.checked;
    const checkboxes = document.querySelectorAll(".order-checkbox");
    checkboxes.forEach((checkbox) => {
      checkbox.checked = isChecked;
      // 触发 change 事件
      checkbox.dispatchEvent(new Event('change'));
      // 更新行的选中状态
      checkbox.closest('tr').classList.toggle('table-active', isChecked);
    });
  });

  // 阻止全选复选框的点击事件冒泡
  checkAllCheckbox.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // 提交按钮
  submitButton.addEventListener("click", async () => {
    const selectedOrders = [];
    const selectedDoctorId = document.getElementById("doctor-select").value;
    const selectedAdviceModuleId = document.getElementById("advice-module-select").value;
    const selectedAdviceModuleName = document.getElementById("advice-module-select").options[
      document.getElementById("advice-module-select").selectedIndex
    ].text;

    if (!selectedDoctorId || !selectedAdviceModuleId) {
      showMessage({
        message: "请选择医生和管理模块",
        type: "warning",
      });
      return;
    }

    // 获取选中的订单
    document.querySelectorAll(".order-checkbox").forEach((checkbox) => {
      if (checkbox.checked) {
        const orderId = checkbox.getAttribute("rowKey");
        const orderInfo = orders.find((item) => item.OrderID === orderId);
        if (orderInfo) {
          selectedOrders.push(orderInfo);
        }
      }
    });
    
    if (selectedOrders.length === 0) {
      showMessage({
        message: "请选择订单",
        type: "warning",
      });
      return;
    }

    try {
      // 获取当前登录用户的ID
      const currentUserResponse = await fetch('/api/users/current');
      if (!currentUserResponse.ok) {
        throw new Error('Failed to get current user information');
      }
      const currentUser = await currentUserResponse.json();

      // 获取选中的建议模块的所有建议类型
      const adviceTypesResponse = await fetch(`/api/advice-module-advice-type/${selectedAdviceModuleId}`);
      if (!adviceTypesResponse.ok) {
        throw new Error('获取建议类型失败');
      }
      const adviceTypeIds = await adviceTypesResponse.json();
      
      if (!adviceTypeIds || adviceTypeIds.length === 0) {
        throw new Error('所选建议模块没有关联的建议类型');
      }

      // 提交所有选中的订单
      const advicePromises = selectedOrders.flatMap((order) => {
        // 为每个订单的每个建议类型创建建议记录
        return adviceTypeIds.map(adviceTypeId => {
          const adviceData = {
            orderId: order.OrderID,
            adviceModuleId: parseInt(selectedAdviceModuleId),
            adviceTypeId: adviceTypeId,
            promptId: null,
            adviceText: "",
            assignUserId: currentUser.ID,
            adviceUserId: parseInt(selectedDoctorId),
            enable: 0
          };

          return fetch("/api/advice/create-or-update", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(adviceData),
          }).then(async response => {
            const data = await response.json();
            if (!response.ok) {
              throw new Error(data.message || `提交订单 ${order.OrderID} 失败`);
            }
            return data;
          });
        });
      });

      await Promise.all(advicePromises);
      
      // 更新本地数据
      selectedOrders.forEach(order => {
        const orderInList = orders.find(o => o.OrderID === order.OrderID);
        if (orderInList) {
          orderInList.Advice_Module_ID = selectedAdviceModuleId;
          orderInList.AdviceModuleName = selectedAdviceModuleName;
        }
      });

      showMessage({
        message: "建议已成功提交",
        type: "success",
      });
      
      // 重新获取最新数据
      await fetchOrders(savedStartDate, savedEndDate);
    } catch (error) {
      console.error("Failed to submit advice:", error);
      showMessage({
        message: error.message || "提交失败，请重试",
        type: "error"
      });
    }
  });

  // 返回顶部和底部按钮功能
  const scrollTopBtn = document.getElementById('scroll-top');
  const scrollBottomBtn = document.getElementById('scroll-bottom');
  const tableBodyContainer = document.querySelector('.table-body-container');

  // 添加切换搜索区域展开/收起的事件
  if (toggleSearchBtn) {
    toggleSearchBtn.addEventListener('click', () => {
      searchArea.classList.toggle('collapsed');
      toggleSearchBtn.classList.toggle('collapsed');
      
      // 切换状态时同步输入框值
      if (searchArea.classList.contains('collapsed')) {
        // 从展开状态同步到收起状态
        syncInputValues(false);
        tableBodyContainer.style.maxHeight = 'calc(100vh - 160px)';
        localStorage.setItem('orderList_searchAreaCollapsed', 'true');
      } else {
        // 从收起状态同步到展开状态
        syncInputValues(true);
        tableBodyContainer.style.maxHeight = 'calc(100vh - 380px)';
        localStorage.setItem('orderList_searchAreaCollapsed', 'false');
      }
    });
  }

  // 为简化搜索区域添加事件监听
  if (searchBtnCollapsed) {
    searchBtnCollapsed.addEventListener('click', () => {
      syncInputValues(true);
      searchButton.click();
    });
  }

  if (resetBtnCollapsed) {
    resetBtnCollapsed.addEventListener('click', () => {
      // 重置收起状态的输入框
      searchCustomerNameCollapsed.value = '';
      searchStartDateCollapsed.value = yesterdayStr;
      searchEndDateCollapsed.value = yesterdayStr;
      
      // 同步到展开状态的搜索区域
      syncInputValues(true);
      
      // 执行主重置按钮的点击事件
      resetButton.click();
    });
  }

  // 同步初始值到收起状态的输入框
  if (searchCustomerNameCollapsed && searchStartDateCollapsed && searchEndDateCollapsed) {
    searchCustomerNameCollapsed.value = savedCustomerName || '';
    searchStartDateCollapsed.value = savedStartDate;
    searchEndDateCollapsed.value = savedEndDate;
    
    // 添加回车键触发搜索事件
    searchCustomerNameCollapsed.addEventListener('keydown', handleEnterKeySearch);
    searchStartDateCollapsed.addEventListener('keydown', handleEnterKeySearch);
    searchEndDateCollapsed.addEventListener('keydown', handleEnterKeySearch);
  }

  // 如果搜索区域已收起，调整表格高度
  if (isSearchAreaCollapsed && tableBodyContainer) {
    tableBodyContainer.style.maxHeight = 'calc(100vh - 160px)';
  } else if (tableBodyContainer) {
    tableBodyContainer.style.maxHeight = 'calc(100vh - 380px)';
  }

  // 返回顶部
  scrollTopBtn.addEventListener('click', () => {
    tableBodyContainer.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // 返回底部
  scrollBottomBtn.addEventListener('click', () => {
    tableBodyContainer.scrollTo({
      top: tableBodyContainer.scrollHeight,
      behavior: 'smooth'
    });
  });

  // 控制按钮显示/隐藏
  tableBodyContainer.addEventListener('scroll', () => {
    const scrollTop = tableBodyContainer.scrollTop;
    const scrollHeight = tableBodyContainer.scrollHeight;
    const clientHeight = tableBodyContainer.clientHeight;
    
    // 当表格内容区域滚动超过100px时显示返回顶部按钮
    scrollTopBtn.style.display = scrollTop > 100 ? 'flex' : 'none';
    
    // 当距离底部超过100px时显示返回底部按钮
    scrollBottomBtn.style.display = (scrollHeight - scrollTop - clientHeight) > 100 ? 'flex' : 'none';
  });

  // 修改初始化页面数据函数
  async function initializePageData() {
    try {
      // 先初始化其他组件
      await Promise.all([
        initModuleOptions(),
        initDoctorOptions(),
        initializeDatePicker(),
        setupDiagnosisSearch(),
        initOrderTypes()
      ]);

      // 在所有组件初始化完成后，再设置搜索条件
      searchDiagnosisInput.value = savedDiagnosis;
      searchStartDateInput.value = savedStartDate;
      searchEndDateInput.value = savedEndDate;
      searchModuleSelect.value = savedModule;
      searchDoctorSelect.value = savedDoctor;
      searchOrderTypeSelect.value = savedOrderType;
      searchGroupNameInput.value = savedGroupName;
      searchCustomerNameInput.value = savedCustomerName;
      searchCustomerPhoneInput.value = savedCustomerPhone;
      
      // 使用保存的日期范围获取订单数据
      await fetchOrders(savedStartDate, savedEndDate);
    } catch (error) {
      console.error('Error initializing page:', error);
      showMessage('页面初始化失败，请刷新重试');
    }
  }

  // 修改 visibilitychange 事件监听器
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      // 当页面变为可见时，重新获取数据
      if (searchStartDateInput.value && searchEndDateInput.value) {
        // 保存当前的搜索条件
        const currentCustomerName = searchCustomerNameInput.value;
        const currentCustomerPhone = searchCustomerPhoneInput.value;
        
        // 获取数据
        fetchOrders(searchStartDateInput.value, searchEndDateInput.value).then(() => {
          // 恢复搜索条件
          searchCustomerNameInput.value = currentCustomerName;
          searchCustomerPhoneInput.value = currentCustomerPhone;
        });
      } else {
        // 如果没有日期范围，使用默认的昨天日期
        const today = new Date();
        today.setDate(today.getDate() - 1);
        const yesterdayStr = today.toISOString().split("T")[0];
        fetchOrders(yesterdayStr, yesterdayStr);
      }
    }
  });

  // 初始化页面时执行一次搜索
  initializePageData();
  initOrderTypes();

  // 加载订单数据
  async function loadOrders(page = 1) {
    try {
      // 使用cookie判断用户是否已登录
        window.globalLoading.show();
      
      const limit = parseInt(document.getElementById('page-size').value);
      const startDate = document.getElementById('search-start-date').value;
      const endDate = document.getElementById('search-end-date').value;
      const moduleId = document.getElementById('search-module').value;
      const doctorId = document.getElementById('search-doctor').value;
      const customerName = document.getElementById('search-customer-name').value;
      const customerPhone = document.getElementById('search-customer-phone').value;

      const response = await fetch(`/api/orders/past-day?page=${page}&limit=${limit}&startDate=${startDate}&endDate=${endDate}&moduleId=${moduleId}&doctorId=${doctorId}&customerName=${customerName}&customerPhone=${customerPhone}`);
      
      if (!response.ok) {
        throw new Error('加载数据失败');
      }

      const data = await response.json();
      
      // 更新表格数据
      updateTable(data.data);
      
      // 更新分页信息
      updatePagination(data.meta);
      
      // 更新缓存
      updateCache(data);
      
    } catch (error) {
      console.error('加载订单数据失败:', error);
      showMessage('加载数据失败，请重试', 'error');
    } finally {
      // 使用cookie判断用户是否已登录
        window.globalLoading.hide();
    }
  }

  // 提交选中订单
  async function submitSelectedOrders() {
    try {
      // 使用cookie判断用户是否已登录
        window.globalLoading.show();
      
      const selectedOrders = getSelectedOrders();
      if (selectedOrders.length === 0) {
        showMessage('请选择要提交的订单', 'warning');
        // 如果没有选中的订单，隐藏loading
          window.globalLoading.hide();
        return;
      }

      const moduleId = document.getElementById('advice-module-select').value;
      const doctorId = document.getElementById('doctor-select').value;

      if (!moduleId || !doctorId) {
        showMessage('请选择管理模块和医生', 'warning');
        // 如果没有选择模块或医生，隐藏loading
          window.globalLoading.hide();
        return;
      }

      const response = await fetch('/api/orders/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderIds: selectedOrders,
          moduleId: parseInt(moduleId),
          doctorId: parseInt(doctorId)
        })
      });

      if (!response.ok) {
        throw new Error('提交失败');
      }

      const result = await response.json();
      showMessage('提交成功', 'success');
      
      // 清空选择
      clearSelection();
      
      // 刷新数据
      loadOrders(currentPage);
      
    } catch (error) {
      console.error('提交订单失败:', error);
      showMessage('提交失败，请重试', 'error');
      
      // 使用cookie判断用户是否已登录
        window.globalLoading.hide();
    }
  }
});
