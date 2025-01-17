document.addEventListener("DOMContentLoaded", () => {
  const orderTableBody = document.getElementById("order-table-body");
  const searchDiagnosisInput = document.getElementById("search-diagnosis");
  const searchStartDateInput = document.getElementById("search-start-date");
  const searchEndDateInput = document.getElementById("search-end-date");
  const checkAllCheckbox = document.getElementById("check-all");
  const submitButton = document.getElementById("submit-button");

  let orders = [];

  // 设置默认日期为昨天
  const today = new Date();
  today.setDate(today.getDate() - 1);
  const yesterdayStr = today.toISOString().split("T")[0];
  
  // 从 localStorage 恢复搜索值，如果没有则使用默认值
  const savedDiagnosis = localStorage.getItem('orderList_diagnosis') || "BMI";
  const savedStartDate = localStorage.getItem('orderList_startDate') || yesterdayStr;
  const savedEndDate = localStorage.getItem('orderList_endDate') || yesterdayStr;
  
  // 设置诊断名称搜索框的值和 placeholder
  searchDiagnosisInput.value = savedDiagnosis;
  searchDiagnosisInput.placeholder = "诊断名称";

  // 保存搜索值到 localStorage
  function saveSearchValues() {
    localStorage.setItem('orderList_diagnosis', searchDiagnosisInput.value);
    localStorage.setItem('orderList_startDate', searchStartDateInput.value);
    localStorage.setItem('orderList_endDate', searchEndDateInput.value);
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
      disable: [
        function(date) {
          return date > new Date();
        }
      ],
      // 修改启用日期的逻辑
      enable: datesWithOrders,
      // 添加自定义样式
      onReady: function(selectedDates, dateStr, instance) {
        const customStyle = document.createElement('style');
        customStyle.innerHTML = `
          /* 无订单数据的日期（禁用状态） */
          .flatpickr-calendar .flatpickr-day.flatpickr-disabled:not(.prevMonthDay):not(.nextMonthDay) {
            color: #aaa !important;
            opacity: 1 !important;
            background-color: transparent !important;
            cursor: default !important;
          }
          
          /* 有订单数据的日期（启用状态） */
          .flatpickr-calendar .flatpickr-day:not(.flatpickr-disabled):not(.prevMonthDay):not(.nextMonthDay) {
            color: #1a73e8 !important;
            background-color: #e8f0fe !important;
            font-weight: 600 !important;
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
          .flatpickr-calendar .flatpickr-day:not(.flatpickr-disabled):hover {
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
          fetchOrders(dateStr, searchEndDateInput.value);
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
        if (searchStartDateInput.value) {
          fetchOrders(searchStartDateInput.value, dateStr);
        }
        saveSearchValues();
      }
    });
  }
  
  // 获取特定日期范围的订单数据
  const fetchOrders = async (startDate, endDate) => {
    try {
      const response = await fetch(`/api/orders/past-day?startDate=${startDate}&endDate=${endDate}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      orders = await response.json();
      console.log("Fetched Orders:", orders);
      if (orders) {
        searchAsync();
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  };

  function searchAsync() {
    const searchTerm = searchDiagnosisInput.value.toLowerCase();
    console.log("Search Term:", searchTerm); // 打印搜索词
    
    // 根据诊断名称过滤订单
    const filteredOrders = orders.filter(order => {
      console.log("Filtering Order:", order); // 打印正在过滤的订单
      
      // 如果搜索词为空，返回所有订单
      if (!searchTerm) {
        return true;
      }
      
      // 如果有诊断名称，则进行搜索匹配
      if (order.diagnosisNames) {
        return order.diagnosisNames.toLowerCase().includes(searchTerm);
      }
      
      // 如果没有诊断名称，但搜索词为空，则显示
      return searchTerm === '';
    });
    
    console.log('Filtered Orders:', filteredOrders);
    renderOrders(filteredOrders);
  }

  // 在文件开头添加新的函数
  async function getLatestAdviceLog(orderId) {
    try {
        const response = await fetch(`/api/advice/latest-log/${orderId}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        if (result.code === 200) {
            return result.data;
        }
        console.error('Error response:', result);
        return null;
    } catch (error) {
        console.error(`Error fetching advice log for order ${orderId}:`, error);
        return null;
    }
  }

  // 修改现有的 renderOrders 函数，添加状态图标
  function renderOrders(data) {
    console.log("Rendering Orders:", data);
    orderTableBody.innerHTML = "";
    if (!data || data.length === 0) {
        const row = document.createElement("tr");
        row.innerHTML = '<td colspan="12" class="text-center">没有找到相关订单</td>';
        orderTableBody.appendChild(row);
        return;
    }

    data.forEach(async (order, index) => {
        // 获取最新的建议日志
        const latestLog = await getLatestAdviceLog(order.OrderID);

        // 创建状态图标
        const robotIcon = `<i class="fas fa-robot status-icon ${latestLog && latestLog.Is_AI_Generated ? 'active' : 'inactive'}"></i>`;
        const humanIcon = `<i class="fas fa-user status-icon ${latestLog && !latestLog.Is_AI_Generated ? 'active' : 'inactive'}"></i>`;

        const row = document.createElement("tr");
        row.className = 'table-row';
        row.innerHTML = `
            <td><input type="checkbox" class="order-checkbox" rowKey="${order.OrderID}"></td>
            <td>${index + 1}</td>
            <td>${order.name || '-'}</td>
            <td>${order.phone || '-'}</td>
            <td>${order.gender || '-'}</td>
            <td>${order.Order_Time || '-'}</td>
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
        `;

        // 添加编辑按钮点击事件
        const editBtn = row.querySelector('.btn-edit');
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // 阻止事件冒泡
            window.location.href = `/AdviceEdit/${order.OrderID}`;
        });

        // 添加行点击事件
        row.addEventListener('click', (e) => {
            // 如果点击的是编辑按钮，不处理
            if (e.target.closest('.btn-edit')) {
                return;
            }
            const checkbox = row.querySelector('.order-checkbox');
            checkbox.checked = !checkbox.checked;
            // 触发 change 事件
            checkbox.dispatchEvent(new Event('change'));
            // 更新行的选中状态
            row.classList.toggle('table-active', checkbox.checked);
        });

        // 添加复选框点击事件
        const checkbox = row.querySelector('.order-checkbox');
        checkbox.addEventListener('click', (e) => {
            e.stopPropagation(); // 阻止事件冒泡
            // 更新行的选中状态
            row.classList.toggle('table-active', e.target.checked);
        });

        orderTableBody.appendChild(row);
    });
  }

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
        option.value = doctor.id;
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
        if (module.id !== undefined && module.name !== undefined) {
          const option = document.createElement("option");
          option.value = module.id;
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

  // 搜索功能
  searchDiagnosisInput.addEventListener("input", () => {
    searchAsync();
    saveSearchValues();
  });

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
      
      // 提交所有选中的订单
      const advicePromises = selectedOrders.map((order) => {
        // 构建正确的请求数据格式
        const adviceData = {
          orderID: order.OrderID,
          adviceModuleId: parseInt(selectedAdviceModuleId),
          adviceTypeId: 1,
          promptId: null,
          adviceText: "",
          assignUserId: currentUser.id, // 使用当前登录用户的ID
          adviceUserId: parseInt(selectedDoctorId), // 使用选择的医生ID
          enable: 0
        };

        return fetch("/api/advice", {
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

  // 初始化页面数据
  async function initializePageData() {
    await Promise.all([
      populateDoctors(),
      populateAdviceModules(),
      initializeDatePicker(),
      setupDiagnosisSearch()
    ]);
    // 使用保存的日期范围获取订单数据
    await fetchOrders(savedStartDate, savedEndDate);
  }

  // 返回顶部和底部按钮功能
  const scrollTopBtn = document.getElementById('scroll-top');
  const scrollBottomBtn = document.getElementById('scroll-bottom');

  // 返回顶部
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // 返回底部
  scrollBottomBtn.addEventListener('click', () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth'
    });
  });

  // 控制按钮显示/隐藏
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // 当页面滚动超过100px时显示返回顶部按钮
    scrollTopBtn.style.display = scrollY > 100 ? 'flex' : 'none';
    
    // 当距离底部超过100px时显示返回底部按钮
    scrollBottomBtn.style.display = (pageHeight - scrollY) > 100 ? 'flex' : 'none';
  });

  // 添加页面可见性变化监听
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      // 当页面变为可见时，重新获取数据
      if (searchStartDateInput.value && searchEndDateInput.value) {
        fetchOrders(searchStartDateInput.value, searchEndDateInput.value);
      } else {
        // 如果没有日期范围，使用默认的昨天日期
        const today = new Date();
        today.setDate(today.getDate() - 1);
        const yesterdayStr = today.toISOString().split("T")[0];
        fetchOrders(yesterdayStr, yesterdayStr);
      }
    }
  });

  // 初始化页面
  initializePageData();
});
