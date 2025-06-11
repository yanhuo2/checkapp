document.addEventListener('DOMContentLoaded', () => {
  const orderId = document.getElementById('order-id').value;
  
  // 添加样式以确保内容不被遮挡
  addCustomStyles();
  
  // 初始化tab切换功能
  initTabSwitcher();
  
  // 默认加载体检记录
  loadAllPhysicalExamRecords(orderId);
  
  // 移除所有可能存在的事件监听器
  if (window.clickListenerAdded) {
    document.removeEventListener('click', handleExamItemClick);
    window.clickListenerAdded = false;
  }
  
  // 使用jQuery绑定点击事件（一次性绑定，适用于所有检查项目）
  if (window.jQuery) {
    console.log('使用jQuery绑定全局点击事件 - 事件委托方式');
    
    // 确保先解绑，避免重复绑定
    $(document).off('click', '.exam-item-header');
    
    // 使用jQuery事件委托，绑定点击事件
    $(document).on('click', '.exam-item-header', function(e) {
      e.preventDefault();
      e.stopPropagation();
      
      console.log('jQuery点击事件触发:', this);
      
      const $header = $(this);
      const $content = $header.next('.exam-item-content');
      const $icon = $header.find('.toggle-icon');
      
      console.log('将要操作的元素:', {
        header: $header.get(0),
        content: $content.get(0),
        icon: $icon.get(0)
      });
      
      // 切换内容显示/隐藏
      $content.toggleClass('collapsed');
      
      // 切换图标
      if ($icon.hasClass('fa-chevron-down')) {
        $icon.removeClass('fa-chevron-down').addClass('fa-chevron-up');
      } else {
        $icon.removeClass('fa-chevron-up').addClass('fa-chevron-down');
      }
    });
    
    // 特别为电子报告按钮添加事件处理
    $(document).off('click', '.report-btn');
    $(document).on('click', '.report-btn', function(e) {
      e.preventDefault();
      e.stopPropagation();
      
      const url = $(this).attr('href');
      if (url) {
        window.open(url, '_blank');
      }
    });
    
    window.jQueryEventsBound = true;
    console.log('jQuery事件绑定完成');
  }
  
  // 在DOM加载完成后预加载其他选项卡的内容
  setTimeout(() => {
    // 预加载咨询记录
    loadConsultation(orderId);
  }, 1500);  // 延迟1.5秒加载，确保主要内容优先显示

  function initTabSwitcher() {
    const tabLinks = document.querySelectorAll('.medical-tab-link');
    
    tabLinks.forEach((tab) => {
      tab.addEventListener('click', function(e) {
        e.preventDefault();
        
        // 移除所有tab的active类
        tabLinks.forEach((t) => t.classList.remove('active'));
        
        // 给当前点击的tab添加active类
        this.classList.add('active');
        
        // 隐藏所有内容区域
        const contentAreas = document.querySelectorAll('.medical-tab-content');
        contentAreas.forEach((area) => area.classList.add('d-none'));
        
        // 显示当前tab对应的内容区域
        const targetId = this.getAttribute('data-target');
        const targetContent = document.getElementById(targetId);
        if (targetContent) {
          targetContent.classList.remove('d-none');
        }
        
        // 根据tab类型加载相应数据
        const tabType = this.getAttribute('data-type');
        switch(tabType) {
          case 'physical-exam':
            loadAllPhysicalExamRecords(orderId);
            break;
          case 'consultation':
            loadConsultation(orderId);
            break;
          case 'health-service':
            loadHealthService(orderId);
            break;
          case 'follow-up':
            // 随访暂不实现
            break;
        }
      });
    });
  }

  // 加载客户的所有体检记录
  async function loadAllPhysicalExamRecords(orderId) {
    try {
      console.log('开始加载体检记录，订单ID:', orderId);
      
      if (!orderId) {
        console.error('未找到订单ID');
        document.getElementById('physical-exam-content').innerHTML = '<div class="alert alert-danger">未找到订单ID，无法加载体检记录</div>';
        return;
      }
      
      // 首先获取当前客户的所有订单
      console.log(`请求客户订单API: /api/orders/${orderId}`);
      let orderResponse = await fetch(`/api/orders/${orderId}`);
      
      if (!orderResponse.ok) {
        throw new Error(`获取订单信息失败: ${orderResponse.status} ${orderResponse.statusText}`);
      }
      
      let orderData = await orderResponse.json();
      console.log('获取的订单数据:', orderData);
      
      // 检查返回的数据格式，适配新的API格式
      let orderDetails;
      if (Array.isArray(orderData)) {
        orderDetails = orderData[0]; // 如果是数组，取第一个元素
      } else if (orderData.data && Array.isArray(orderData.data)) {
        orderDetails = orderData.data[0]; // 如果是新格式，取data数组的第一个元素
      } else {
        orderDetails = orderData; // 如果是单个对象
      }
      
      const customerId = orderDetails?.Customer_ID || orderDetails?.customer_id;
      
      if (!customerId) {
        throw new Error('未能从订单数据中获取客户ID');
      }
      
      console.log('提取的客户ID:', customerId);
      
      // 获取客户的所有订单
      console.log(`请求客户所有订单API: /api/orders/by-customer/${customerId}`);
      const allOrdersResponse = await fetch(`/api/orders/by-customer/${customerId}`);
      
      if (!allOrdersResponse.ok) {
        throw new Error(`获取客户所有订单失败: ${allOrdersResponse.status} ${allOrdersResponse.statusText}`);
      }
      
      // 解析订单数据，适配新格式
      const allOrdersData = await allOrdersResponse.json();
      let allOrders = [];
      
      // 正确处理不同格式的返回数据
      if (Array.isArray(allOrdersData)) {
        allOrders = allOrdersData;
      } else if (allOrdersData.data && Array.isArray(allOrdersData.data)) {
        allOrders = allOrdersData.data;
      } else if (allOrdersData.code === 200 && allOrdersData.data && Array.isArray(allOrdersData.data)) {
        // 处理带有code和message的新格式API响应
        allOrders = allOrdersData.data;
      }
      
      // 过滤掉可能混入的客户数据（有些API会将客户ID作为订单返回）
      allOrders = allOrders.filter(order => {
        // 确保它是订单而不是客户ID
        return order.Order_Code || order.Order_Time || order.pkg_name;
      });
      
      console.log('客户所有订单 (过滤后):', allOrders);
      
      // 更新订单数量
      if (allOrders.length > 0) {
        document.getElementById('order-count').textContent = allOrders.length || '';
      }
      
      // 请求当前订单的体检记录
      console.log(`请求体检记录API: /api/physical-exam-record/by-customer/${customerId}`);
      const response = await fetch(`/api/physical-exam-record/by-customer/${customerId}`);
      
      if (!response.ok) {
        throw new Error(`获取体检记录失败: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('通过客户ID获取的体检记录数据:', data);
      
      // 如果没有体检记录，尝试为每个订单创建虚拟记录
      if (!data || data.length === 0) {
        const virtualRecords = allOrders.map(order => ({
          ID: order.ID,
          userId: order.Customer_ID,
          orderId: order.ID,
          exam_date: order.Order_Time,
          pkg_name: order.pkg_name,
          // 其他字段设为默认值
          height: null,
          weight: null,
          bmi: null
        }));
        
        console.log('创建虚拟体检记录:', virtualRecords);
        
        if (virtualRecords.length > 0) {
          // 渲染虚拟记录
          renderMultiPhysicalExamRecords(virtualRecords, allOrders, orderId);
          return;
        }
        
        // 如果没有记录，显示空数据提示
        document.getElementById('multi-exam-records').innerHTML = '<div class="alert alert-info">暂无体检记录数据</div>';
        return;
      }
      
      if (data && data.length > 0) {
        // 更新体检记录数量
        document.getElementById('physical-exam-count').textContent = data.length || '';
        
        // 按照日期排序，最新的在前面
        const sortedRecords = data.sort((a, b) => 
          new Date(b.exam_date || '2000-01-01').getTime() - new Date(a.exam_date || '2000-01-01').getTime()
        );
        
        console.log('排序后的体检记录:', sortedRecords);
        
        // 检查是否有订单没有对应的体检记录
        const recordOrderIds = new Set(sortedRecords.map(record => record.orderId));
        const missingRecordOrders = allOrders.filter(order => !recordOrderIds.has(order.ID));
        
        console.log('没有体检记录的订单:', missingRecordOrders);
        
        // 为没有体检记录的订单创建虚拟记录
        const virtualRecords = missingRecordOrders.map(order => ({
          ID: order.ID,
          userId: order.Customer_ID,
          orderId: order.ID,
          exam_date: order.Order_Time,
          pkg_name: order.pkg_name,
          // 其他字段设为默认值
          height: null,
          weight: null,
          bmi: null
        }));
        
        // 合并实际记录和虚拟记录
        const allRecords = [...sortedRecords, ...virtualRecords];
        console.log('合并后的所有记录:', allRecords);
        
        // 渲染多个体检记录
        renderMultiPhysicalExamRecords(allRecords, allOrders, orderId);
        
        // 加载当前订单的检查项目
        console.log('开始加载当前订单的检查项目');
        loadExamItemsInPhysicalExam(orderId, customerId);
      } else {
        // 没有找到体检记录，显示空数据提示
        document.getElementById('multi-exam-records').innerHTML = '<div class="alert alert-info">暂无体检记录数据</div>';
      }
    } catch (error) {
      console.error('加载体检记录出错:', error);
      document.getElementById('physical-exam-content').innerHTML = `<div class="alert alert-danger">加载体检记录失败: ${error.message}</div>`;
    }
  }

  // 渲染多个体检记录
  async function renderMultiPhysicalExamRecords(records, orders, currentOrderId) {
    const container = document.getElementById('multi-exam-records');
    
    if (!container) return;
    
    // 清空容器
    container.innerHTML = '';
    
    // 创建一个主标题
    const mainTitle = document.createElement('h2');
    mainTitle.className = 'mb-4';
    mainTitle.textContent = '体检记录';
    container.appendChild(mainTitle);
    
    // 按照订单分组体检记录
    const recordsByOrder = {};
    
    // 先将记录按订单ID分组
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      
      // 优先使用orderId直接匹配
      if (record.orderId) {
        const matchedOrder = orders.find(order => order.ID === record.orderId);
        if (matchedOrder) {
          const orderId = matchedOrder.ID;
          if (!recordsByOrder[orderId]) {
            recordsByOrder[orderId] = {
              order: matchedOrder,
              records: []
            };
          }
          recordsByOrder[orderId].records.push(record);
          continue; // 已找到匹配，继续下一条记录
        }
      }
      
      // 如果没有直接匹配，尝试其他方式匹配
      let matchedOrder = null;
      
      // 1. 通过Customer_ID匹配
      matchedOrder = orders.find(order => 
        order.Customer_ID === (record.userId || record.Customer_ID)
      );
      
      // 2. 如果没找到，尝试通过order_id匹配
      if (!matchedOrder && record.order_id) {
        matchedOrder = orders.find(order => order.ID === record.order_id);
      }
      
      // 3. 如果仍然没找到，尝试通过日期匹配（不太精确，但可以作为备选）
      if (!matchedOrder && record.exam_date) {
        const examDate = new Date(record.exam_date).toDateString();
        matchedOrder = orders.find(order => {
          if (!order.Order_Time) return false;
          return new Date(order.Order_Time).toDateString() === examDate;
        });
      }
      
      if (matchedOrder) {
        const orderId = matchedOrder.ID;
        if (!recordsByOrder[orderId]) {
          recordsByOrder[orderId] = {
            order: matchedOrder,
            records: []
          };
        }
        recordsByOrder[orderId].records.push(record);
      } else {
        // 如果没有匹配的订单，创建一个虚拟订单ID
        const virtualOrderId = `virtual-${i}`;
        if (!recordsByOrder[virtualOrderId]) {
          recordsByOrder[virtualOrderId] = {
            order: {
              ID: virtualOrderId,
              pkg_name: record.pkg_name || '未知套餐',
              Order_Time: record.exam_date
            },
            records: []
          };
        }
        recordsByOrder[virtualOrderId].records.push(record);
      }
    }
    
    console.log('按订单分组后的记录:', recordsByOrder);
    
    // 确保所有订单都被包含，即使没有对应的体检记录
    orders.forEach(order => {
      const orderId = order.ID;
      if (!recordsByOrder[orderId]) {
        recordsByOrder[orderId] = {
          order: order,
          records: [{
            // 创建一个空的记录，确保每个订单都能显示
            ID: order.ID,
            userId: order.Customer_ID,
            orderId: order.ID,
            exam_date: order.Order_Time,
            pkg_name: order.pkg_name,
            // 其他字段设为默认值
            height: null,
            weight: null,
            bmi: null
          }]
        };
      }
    });
    
    // 将记录转换为数组并按日期排序（最新的在前面）
    const recordsArray = Object.entries(recordsByOrder).map(([orderId, data]) => {
      // 确保有日期，如果没有则使用默认日期
      const examDate = data.records[0]?.exam_date || data.order.Order_Time || '1970-01-01';
      return {
        orderId,
        data,
        examDate
      };
    });
    
    // 按日期降序排序（最新的在前面）
    recordsArray.sort((a, b) => {
      const dateA = new Date(a.examDate || '1970-01-01');
      const dateB = new Date(b.examDate || '1970-01-01');
      return dateB - dateA; // 降序排序，最新的在前面
    });
    
    // 按照排序后的顺序渲染记录
    for (let index = 0; index < recordsArray.length; index++) {
      const item = recordsArray[index];
      const orderId = item.orderId;
      const orderData = item.data;
      const matchedOrder = orderData.order;
      const orderRecords = orderData.records;
      
      if (orderRecords.length === 0) continue;
      
      // 使用最新的记录
      const record = orderRecords[0];
      
      // 获取记录日期
      let recordDate = '未知日期';
      if (record.exam_date) {
        recordDate = new Date(record.exam_date).toLocaleDateString('zh-CN');
      } else if (matchedOrder.Order_Time) {
        recordDate = new Date(matchedOrder.Order_Time).toLocaleDateString('zh-CN');
      }
      
      // 创建独立的记录块容器（每个订单一个独立的容器）
      const recordBlockContainer = document.createElement('div');
      recordBlockContainer.className = 'exam-record-block mb-5';
      recordBlockContainer.id = `exam-record-block-${orderId}`;
      
      // 创建记录容器
      const recordItem = document.createElement('div');
      recordItem.className = 'exam-record-item';
      
      // 获取套餐名称
      const packageName = matchedOrder.pkg_name || record.pkg_name || '未知套餐';
      
      // 创建记录标题
      const recordHeader = document.createElement('div');
      recordHeader.className = 'exam-record-header';
      recordHeader.innerHTML = `
        <h3>${packageName}</h3>
        <div class="d-flex align-items-center">
          <span class="exam-record-date me-3">${recordDate}</span>
          <i class="fas fa-chevron-down toggle-icon ${index === 0 ? 'up' : ''}"></i>
        </div>
      `;
      
      // 创建记录内容容器
      const recordContent = document.createElement('div');
      recordContent.className = `exam-record-content ${index === 0 ? '' : 'collapsed'}`;
      
      // 设置内容容器的唯一ID
      const recordId = `exam-record-${orderId}`;
      recordContent.id = recordId;
      
      // 先添加加载中提示
      recordContent.innerHTML = `
        <div class="text-center py-3">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-2">加载中...</p>
        </div>
      `;
      
      // 添加到记录容器
      recordItem.appendChild(recordHeader);
      recordItem.appendChild(recordContent);
      
      // 添加到记录块容器
      recordBlockContainer.appendChild(recordItem);
      
      // 添加到主容器
      container.appendChild(recordBlockContainer);
      
      // 绑定点击事件
      recordHeader.addEventListener('click', function() {
        const toggleIcon = this.querySelector('.toggle-icon');
        toggleIcon.classList.toggle('up');
        
        const content = this.nextElementSibling;
        if (content.classList.contains('collapsed')) {
          content.classList.remove('collapsed');
        } else {
          content.classList.add('collapsed');
        }
      });
      
      // 构建记录内容
      try {
        // 使用订单ID和记录构建内容
        const contentHTML = await buildExamRecordContent(record, String(matchedOrder.ID));
        const contentElement = document.getElementById(recordId);
        if (contentElement) {
          contentElement.innerHTML = contentHTML;
          
          // 获取电子报告URL
          let reportUrl = '';
          try {
            const reportResponse = await fetch(`/api/orders/report/${matchedOrder.ID}`);
            if (reportResponse.ok) {
              const reportData = await reportResponse.json();
              reportUrl = reportData.reportUrl || '';
            }
          } catch (error) {
            console.error('获取报告URL失败:', error);
          }
          
          // 更新记录标题，添加电子报告按钮
          if (reportUrl) {
            const recordHeaderElement = recordBlockContainer.querySelector('.exam-record-header');
            if (recordHeaderElement) {
              recordHeaderElement.innerHTML = `
                <h3>${packageName}</h3>
                <div class="d-flex align-items-center">
                  <a href="${reportUrl}" target="_blank" class="btn btn-sm btn-primary report-btn me-3">
                    <i class="fas fa-file-pdf me-1"></i>电子报告
                  </a>
                  <span class="exam-record-date me-3">${recordDate}</span>
                  <i class="fas fa-chevron-down toggle-icon ${index === 0 ? 'up' : ''}"></i>
                </div>
              `;
            }
          }
        } else {
          console.error(`找不到内容元素: ${recordId}`);
        }
      } catch (error) {
        console.error(`构建记录内容出错 (orderId: ${orderId}):`, error);
        const contentElement = document.getElementById(recordId);
        if (contentElement) {
          contentElement.innerHTML = `<div class="alert alert-danger">加载体检记录详情失败: ${error.message}</div>`;
        }
      }
    }
    
    // 如果没有找到任何记录，显示提示信息
    if (recordsArray.length === 0) {
      container.innerHTML += '<div class="alert alert-info">暂无体检记录数据</div>';
    }
  }

  // 构建单个体检记录的内容
  async function buildExamRecordContent(record, orderId) {
    try {
      console.log(`开始构建体检记录内容，订单ID: ${orderId}，记录:`, record);
      
      // 获取套餐信息
      console.log(`请求订单API: /api/orders/${orderId}`);
      const orderResponse = await fetch(`/api/orders/${orderId}`);
      if (!orderResponse.ok) {
        console.error(`获取订单信息失败: ${orderResponse.status} ${orderResponse.statusText}`);
        // 使用记录中的数据构建基本内容
        return buildBasicContentFromRecord(record);
      }
      
      const orderData = await orderResponse.json();
      console.log(`订单 ${orderId} 数据:`, orderData);
      
      // 适配不同格式的API返回
      const orderInfo = Array.isArray(orderData) ? (orderData[0] || {}) : 
                       (orderData.data && Array.isArray(orderData.data)) ? (orderData.data[0] || {}) : 
                       orderData;
      
      // 获取诊断情况
      const diagnosisNames =
        orderInfo.diagnosis_names ||
        orderInfo.diagnosisNames ||
        orderInfo.DiagnosisNames ||
        orderInfo.diagnosis_name ||
        '';
      
      const normalizedDiagnosisNames = diagnosisNames ? diagnosisNames.replace(/,/g, '，') : '';
      const diagnosisArray = normalizedDiagnosisNames
        ? normalizedDiagnosisNames
            .split(/，|\|\|\|/)
            .map((name) => name.trim())
            .filter(Boolean)
        : [];
      
      // 获取电子报告URL
      let reportUrl = orderInfo.reportUrl || '';
      if (!reportUrl) {
        try {
          const reportResponse = await fetch(`/api/orders/report/${orderId}`);
          if (reportResponse.ok) {
            const reportData = await reportResponse.json();
            reportUrl = reportData.reportUrl || '';
          }
        } catch (error) {
          console.error('获取报告URL失败:', error);
        }
      }
      
      // 获取检查项目
      let exams = [];
      let details = [];
      
      try {
        const examsResponse = await fetch(`/api/exam/by-order/${orderId}`);
        if (examsResponse.ok) {
          exams = await examsResponse.json();
          console.log(`订单${orderId}的检查项目数据:`, exams);
        }
        
        const detailsResponse = await fetch(`/api/exam-details/by-order/${orderId}`);
        if (detailsResponse.ok) {
          details = await detailsResponse.json();
          console.log(`订单${orderId}的检查项目详情数据:`, details);
        }
      } catch (error) {
        console.error(`获取检查项目数据出错 (orderId: ${orderId}):`, error);
      }
      
      // 检查项目是否存在
      const hasExams = exams && exams.length > 0;
      console.log(`订单${orderId}的检查项目数量:`, exams.length);
      
      // 保存检查项目和详情数据，供后续使用
      if (hasExams) {
        window.examData = window.examData || {};
        window.examData[orderId] = {
          exams: exams,
          details: details
        };
      }
      
      // 构建HTML
      let html = `
        <!-- 套餐信息 -->
        <div class="package-info-container mb-4">
          <div id="package-info-content-${orderId}" class="section-content">
            <div class="row">
              <div class="col-md-4">
                <div class="package-item">
                  <div class="package-label">套餐名称</div>
                  <div class="package-value">${orderInfo.pkg_name || record.pkg_name || '未知套餐'}</div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="package-item">
                  <div class="package-label">体检日期</div>
                  <div class="package-value">${orderInfo.Order_Time ? new Date(orderInfo.Order_Time).toLocaleDateString('zh-CN') : (record.exam_date ? new Date(record.exam_date).toLocaleDateString('zh-CN') : '未知')}</div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="package-item">
                  <div class="package-label">体检医院</div>
                  <div class="package-value">
                    ${orderInfo.data_source_name || '未知医院'} 
                    <span class="hospital-code">${orderInfo.Order_Code || ''}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 诊断情况 -->
        <div class="diagnosis-info-container mb-4">
          <div class="section-header d-flex justify-content-between align-items-center mb-3">
            <h3 class="mb-0">诊断情况</h3>
            <i class="fas fa-chevron-up toggle-section-icon" data-target="diagnosis-info-content-${orderId}"></i>
          </div>
          <div id="diagnosis-info-content-${orderId}" class="section-content">
            <div>
              ${diagnosisArray.length > 0 
                ? diagnosisArray.map(name => `<div class="diagnosis-badge">${name}</div>`).join('') 
                : '<span class="text-muted">暂无诊断信息</span>'}
            </div>
          </div>
        </div>
        
        <!-- 体格测量 -->
        <div class="physical-measurements-container mb-4">
          <div class="section-header d-flex justify-content-between align-items-center mb-3">
            <h3 class="mb-0">体格测量</h3>
            <i class="fas fa-chevron-up toggle-section-icon" data-target="physical-measurements-content-${orderId}"></i>
          </div>
          
          <div id="physical-measurements-content-${orderId}" class="section-content">
            <div class="row">
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">身高</div>
                  <div class="measurement-value">${record.height || '--'} <span class="unit">cm</span></div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">体重</div>
                  <div class="measurement-value">${record.weight || '--'} <span class="unit">kg</span></div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">BMI</div>
                  <div class="measurement-value">${record.bmi || '--'}</div>
                </div>
              </div>
            </div>
            <div class="row mt-4">
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">腰围</div>
                  <div class="measurement-value">${record.waist || '--'} <span class="unit">cm</span></div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">臀围</div>
                  <div class="measurement-value">${record.hip || '--'} <span class="unit">cm</span></div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">胸围</div>
                  <div class="measurement-value">${record.bust || '--'} <span class="unit">cm</span></div>
                </div>
              </div>
            </div>
            <div class="row mt-4">
              <div class="col-md-4">
                <div class="measurement-item">
                  <div class="measurement-label">血压</div>
                  <div class="measurement-value">
                    ${record.systolic_pressure || '--'}/${record.diastolic_pressure || '--'} <span class="unit">mmHg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      
      // 添加检查项目，确保每个订单都有自己独立的容器
      if (hasExams) {
        // 添加检查项目容器，使用唯一的orderId作为标识
        html += `
          <!-- 检查项目 -->
          <div class="exam-items-in-physical-container mt-5" id="exam-container-${orderId}">
            <div class="section-header d-flex justify-content-between align-items-center mb-3">
              <h3 class="mb-0">检查项目</h3>
              <i class="fas fa-chevron-up toggle-section-icon" data-target="exam-items-in-physical-${orderId}"></i>
            </div>
            <div id="exam-items-in-physical-${orderId}" class="section-content exam-items-container order-exams-${orderId}">
        `;
        
        // 按照项目分组详情数据
        const detailsByExam = {};
        if (details && details.length > 0) {
          details.forEach((detail) => {
            const examId = detail.Exam_Main_ID;
            if (!detailsByExam[examId]) {
              detailsByExam[examId] = [];
            }
            detailsByExam[examId].push(detail);
          });
        }
        
        // 渲染每个检查项目
        exams.forEach((exam) => {
          const examId = exam.ID;
          const examDetails = detailsByExam[examId] || [];
          
          // 判断检查类型
          const isImagingExam = isImagingType(examDetails);
          
          if (isImagingExam) {
            // 渲染影像类型检查（如肝胆脾检查）
            html += renderImagingExam(exam, examDetails);
          } else {
            // 渲染常规检查（如血常规）
            html += renderRegularExam(exam, examDetails);
          }
        });
        
        html += `
            </div>
          </div>
        `;
      } else {
        // 如果没有检查项目，显示提示信息
        html += `
          <!-- 检查项目 -->
          <div class="exam-items-in-physical-container mt-5">
            <div class="section-header d-flex justify-content-between align-items-center mb-3">
              <h3 class="mb-0">检查项目</h3>
              <i class="fas fa-chevron-up toggle-section-icon" data-target="no-exam-items-${orderId}"></i>
            </div>
            <div id="no-exam-items-${orderId}" class="section-content">
              <div class="alert alert-info">暂无检查项目数据</div>
            </div>
          </div>
        `;
      }
      
      return html;
    } catch (error) {
      console.error('构建体检记录内容出错:', error);
      return `<div class="alert alert-danger">加载体检记录详情失败: ${error.message}</div>`;
    }
  }
  
  // 从记录中构建基本内容（当无法获取订单信息时使用）
  function buildBasicContentFromRecord(record) {
    return `
      <!-- 套餐信息 -->
      <div class="package-info-container mb-4">
        <div class="row">
          <div class="col-md-4">
            <div class="package-item">
              <div class="package-label">套餐名称</div>
              <div class="package-value">${record.pkg_name || '未知套餐'}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="package-item">
              <div class="package-label">体检日期</div>
              <div class="package-value">${record.exam_date ? new Date(record.exam_date).toLocaleDateString('zh-CN') : '未知'}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="package-item">
              <div class="package-label">体检医院</div>
              <div class="package-value">未知医院</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 诊断情况 -->
      <div class="diagnosis-info-container mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h3>诊断情况</h3>
        </div>
        <div>
          <span class="text-muted">暂无诊断信息</span>
        </div>
      </div>
      
      <!-- 体格测量 -->
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4>体格测量</h4>
      </div>
      
      <div class="physical-measurements-container">
        <div class="row">
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">身高</div>
              <div class="measurement-value">${record.height || '--'} <span class="unit">cm</span></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">体重</div>
              <div class="measurement-value">${record.weight || '--'} <span class="unit">kg</span></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">BMI</div>
              <div class="measurement-value">${record.bmi || '--'}</div>
            </div>
          </div>
        </div>
        <div class="row mt-4">
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">腰围</div>
              <div class="measurement-value">${record.waist || '--'} <span class="unit">cm</span></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">臀围</div>
              <div class="measurement-value">${record.hip || '--'} <span class="unit">cm</span></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">胸围</div>
              <div class="measurement-value">${record.bust || '--'} <span class="unit">cm</span></div>
            </div>
          </div>
        </div>
        <div class="row mt-4">
          <div class="col-md-4">
            <div class="measurement-item">
              <div class="measurement-label">血压</div>
              <div class="measurement-value">
                ${record.systolic_pressure || '--'}/${record.diastolic_pressure || '--'} <span class="unit">mmHg</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 检查项目 -->
      <div class="exam-items-in-physical-container mt-5">
        <h3>检查项目</h3>
        <div class="alert alert-info">暂无检查项目数据</div>
      </div>
    `;
  }

  function renderPhysicalExamRecord(record) {
    const container = document.getElementById('physical-measurements');
    
    if (!container) return;
    
    let html = `
      <div class="row">
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">身高</div>
            <div class="measurement-value">${record.height || '--'} <span class="unit">cm</span></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">体重</div>
            <div class="measurement-value">${record.weight || '--'} <span class="unit">kg</span></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">BMI</div>
            <div class="measurement-value">${record.bmi || '--'}</div>
          </div>
        </div>
      </div>
      <div class="row mt-4">
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">腰围</div>
            <div class="measurement-value">${record.waist || '--'} <span class="unit">cm</span></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">臀围</div>
            <div class="measurement-value">${record.hip || '--'} <span class="unit">cm</span></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">胸围</div>
            <div class="measurement-value">${record.bust || '--'} <span class="unit">cm</span></div>
          </div>
        </div>
      </div>
      <div class="row mt-4">
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">血压</div>
            <div class="measurement-value">
              ${record.systolic_pressure || '--'}/${record.diastolic_pressure || '--'} <span class="unit">mmHg</span>
            </div>
          </div>
        </div>
      </div>
    `;
    
    container.innerHTML = html;
  }

  async function loadPackageInfo(orderId) {
    try {
      console.log('加载套餐信息，订单ID:', orderId);
      const response = await fetch(`/api/orders/${orderId}`);
      
      if (!response.ok) {
        throw new Error('获取订单信息失败');
      }
      
      const data = await response.json();
      console.log('套餐信息数据:', data);
      
      if (data && data.length > 0) {
        const orderData = data[0];
        
        // 获取医院信息
        if (orderData.hospital_id && orderData.system_id && orderData.api_id) {
          const hospitalResponse = await fetch(`/api/hospital/api/${orderData.api_id}`);
          if (hospitalResponse.ok) {
            const hospitalData = await hospitalResponse.json();
            console.log('医院信息:', hospitalData);
            
            // 渲染套餐信息
            renderPackageInfo(orderData, hospitalData);
          } else {
            renderPackageInfo(orderData);
          }
        } else {
          renderPackageInfo(orderData);
        }
        
        // 加载电子报告
        if (orderData.reportUrl) {
          document.getElementById('report-url-container').innerHTML = `
            <a href="${orderData.reportUrl}" target="_blank" class="btn btn-primary">
              <i class="fas fa-file-pdf me-1"></i>电子报告
            </a>
          `;
        } else {
          // 尝试从其他API获取报告URL
          loadReportUrl(orderId);
        }
      } else {
        // 如果没有数据，显示提示信息并移除加载中状态
        const container = document.getElementById('package-info');
        container.innerHTML = '<div class="alert alert-info">未找到套餐信息</div>';
        container.classList.remove('loading');
      }
    } catch (error) {
      console.error('加载套餐信息出错:', error);
      // 显示错误信息并移除加载中状态
      const container = document.getElementById('package-info');
      container.innerHTML = '<div class="alert alert-danger">加载套餐信息失败</div>';
      container.classList.remove('loading');
    }
  }

  function renderPackageInfo(orderData, hospitalData = null) {
    const container = document.getElementById('package-info');
    
    if (!container) return;
    
    // 格式化订单时间
    const orderTime = orderData.Order_Time 
      ? new Date(orderData.Order_Time).toLocaleDateString('zh-CN')
      : '未知';
    
    // 使用正确的字段名
    const packageName = orderData.pkg_name || '未知套餐';
    const hospitalName = orderData.data_source_name || (hospitalData ? hospitalData.name : '未知医院');
    const hospitalCode = orderData.Order_Code || '';
    
    console.log('渲染套餐信息:', {
      packageName,
      hospitalName,
      hospitalCode,
      orderTime
    });
    
    // 构建套餐信息HTML
    let html = `
      <div class="row">
        <div class="col-md-4">
          <div class="package-item">
            <div class="package-label">套餐名称</div>
            <div class="package-value">${packageName}</div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="package-item">
            <div class="package-label">体检日期</div>
            <div class="package-value">${orderTime}</div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="package-item">
            <div class="package-label">体检医院</div>
            <div class="package-value">
              ${hospitalName} 
              <span class="hospital-code">${hospitalCode}</span>
            </div>
          </div>
        </div>
      </div>
    `;
    
    container.innerHTML = html;
    
    // 移除加载中的状态
    container.classList.remove('loading');
  }

  async function loadReportUrl(orderId) {
    try {
      const response = await fetch(`/api/orders/report/${orderId}`);
      
      if (!response.ok) {
        throw new Error('获取报告URL失败');
      }
      
      const data = await response.json();
      
      if (data && data.reportUrl) {
        document.getElementById('report-url-container').innerHTML = `
          <a href="${data.reportUrl}" target="_blank" class="btn btn-primary">
            <i class="fas fa-file-pdf me-1"></i>电子报告
          </a>
        `;
      } else {
        document.getElementById('report-url-container').innerHTML = '<span class="text-muted">暂无电子报告</span>';
      }
    } catch (error) {
      console.error('加载报告URL出错:', error);
      document.getElementById('report-url-container').innerHTML = '<span class="text-danger">加载失败</span>';
    }
  }

  async function loadExamItems(orderId) {
    try {
      // 获取客户ID
      const customerId = document.getElementById('edit-customer-primary-id')?.value;
      
      if (!customerId) {
        console.error('未找到客户ID');
        document.getElementById('exam-items-content').innerHTML = '<div class="alert alert-danger">未找到客户ID，无法加载检查项目</div>';
        return;
      }
      
      // 获取客户所有订单
      const ordersResponse = await fetch(`/api/orders/by-customer/${customerId}`);
      
      if (!ordersResponse.ok) {
        throw new Error('获取客户订单失败');
      }
      
      const ordersData = await ordersResponse.json();
      
      if (!ordersData || ordersData.length === 0) {
        document.getElementById('exam-items-content').innerHTML = '<div class="alert alert-info">该客户暂无订单记录</div>';
        return;
      }
      
      // 获取所有订单ID
      const orderIds = ordersData.map((order) => order.ID);
      
      // 获取所有订单的检查项目
      const examPromises = orderIds.map((id) => 
        fetch(`/api/exam/by-order/${id}`)
          .then((res) => (res.ok ? res.json() : []))
          .catch((err) => {
            console.error(`获取订单${id}检查项目出错:`, err);
            return [];
          }),
      );
      
      const examResults = await Promise.all(examPromises);
      
      // 获取所有订单的检查项目详情
      const detailsPromises = orderIds.map((id) => 
        fetch(`/api/exam-details/by-order/${id}`)
          .then((res) => (res.ok ? res.json() : []))
          .catch((err) => {
            console.error(`获取订单${id}检查项目详情出错:`, err);
            return [];
          }),
      );
      
      const detailsResults = await Promise.all(detailsPromises);
      
      // 合并所有检查项目和详情
      const allExams = examResults.flat();
      const allDetails = detailsResults.flat();
      
      // 更新检查项目数量
      document.getElementById('exam-items-count').textContent = allExams.length || '';
      
      // 渲染检查项目和详情
      if (allExams.length > 0) {
        renderExamItems(allExams, allDetails);
      } else {
        document.getElementById('exam-items-content').innerHTML = '<div class="alert alert-info">暂无检查项目数据</div>';
      }
    } catch (error) {
      console.error('加载检查项目出错:', error);
      document.getElementById('exam-items-content').innerHTML = '<div class="alert alert-danger">加载检查项目失败</div>';
    }
  }

  function renderExamItems(exams, details) {
    const container = document.getElementById('exam-items-list');
    
    if (!container) return;
    
    if (!exams || exams.length === 0) {
      container.innerHTML = '<div class="alert alert-info">暂无检查项目数据</div>';
      return;
    }
    
    // 按照项目分组详情数据
    const detailsByExam = {};
    if (details && details.length > 0) {
      details.forEach((detail) => {
        const examId = detail.Exam_Main_ID;
        if (!detailsByExam[examId]) {
          detailsByExam[examId] = [];
        }
        detailsByExam[examId].push(detail);
      });
    }
    
    // 构建检查项目HTML
    let html = '';
    
    // 按照检查日期分组
    const examsByDate = {};
    exams.forEach((exam) => {
      const dateKey = exam.Report_Datetime 
        ? new Date(exam.Report_Datetime).toLocaleDateString('zh-CN') 
        : '未知日期';
      
      if (!examsByDate[dateKey]) {
        examsByDate[dateKey] = [];
      }
      examsByDate[dateKey].push(exam);
    });
    
    // 按日期渲染检查项目
    Object.keys(examsByDate)
      .sort((a, b) => {
        // 时间降序排列，最新的在前面
        if (a === '未知日期') return 1;
        if (b === '未知日期') return -1;
        return new Date(b) - new Date(a);
      })
      .forEach((dateKey) => {
        const dateExams = examsByDate[dateKey];
        
        // 添加日期分组标题
        html += `
          <div class="exam-date-group">
            <h3 class="exam-date-title">${dateKey}</h3>
            <div class="exam-date-content">
        `;
        
        // 渲染该日期下的所有检查项目
        dateExams.forEach((exam) => {
          const examId = exam.ID;
          const examDetails = detailsByExam[examId] || [];
          
          // 判断检查类型
          const isImagingExam = isImagingType(examDetails);
          
          if (isImagingExam) {
            // 渲染影像类型检查（如肝胆脾检查）
            html += renderImagingExam(exam, examDetails);
          } else {
            // 渲染常规检查（如血常规）
            html += renderRegularExam(exam, examDetails);
          }
        });
        
        html += `
            </div>
          </div>
        `;
      });
    
    container.innerHTML = html;
  }

  function isImagingType(details) {
    // 如果只有一个detail且itemName和unit都为null，则为影像类型
    return (
      details.length === 1 && 
      details[0] && 
      details[0].Item_Name === null && 
      details[0].Unit === null
    );
  }

  function renderImagingExam(exam, details) {
    const detail = details[0] || {};
    const text = detail.Text_Value || '';
    
    // 添加分科电子报告按钮，如果有URL的话
    const reportButton = exam.ReportURL ? 
      `<a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-primary report-btn ms-2">
        <i class="fas fa-file-pdf me-1"></i>分科电子报告
      </a>` : '';
    
    return `
      <div class="exam-item">
        <div class="exam-item-header" style="cursor:pointer">
          <div class="d-flex justify-content-between align-items-center w-100">
            <h5 class="exam-item-title mb-0">${exam.Exam_Name || '未知检查项目'}</h5>
            <div class="d-flex align-items-center">
              ${reportButton}
              <i class="fas fa-chevron-up toggle-icon ms-2"></i>
            </div>
          </div>
        </div>
        <div class="exam-item-content">
          <div class="imaging-text">${formatImagingText(text)}</div>
        </div>
      </div>
    `;
  }

  function formatImagingText(text) {
    if (!text) return '';
    
    // 替换换行符为HTML换行
    return text
      .replace(/\n/g, '<br>')
      .replace(/。/g, '。<br>')
      .replace(/<br><br>/g, '<br>')
      .replace(/：/g, '：<br>');
  }

  function renderRegularExam(exam, details) {
    if (!details || details.length === 0) {
      // 添加分科电子报告按钮，如果有URL的话
      const reportButton = exam.ReportURL ? 
        `<a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-primary report-btn ms-2">
          <i class="fas fa-file-pdf me-1"></i>分科电子报告
        </a>` : '';
      
      return `
        <div class="exam-item">
          <div class="exam-item-header" style="cursor:pointer">
            <div class="d-flex justify-content-between align-items-center w-100">
              <h5 class="exam-item-title mb-0">${exam.Exam_Name || '未知检查项目'}</h5>
              <div class="d-flex align-items-center">
                ${reportButton}
                <i class="fas fa-chevron-up toggle-icon ms-2"></i>
              </div>
            </div>
          </div>
          <div class="exam-item-content">
            <div class="alert alert-info">暂无详细数据</div>
          </div>
        </div>
      `;
    }
    
    // 按照Sort字段排序详情，如果没有Sort字段则保持原顺序
    const sortedDetails = [...details].sort((a, b) => {
      const sortA = a.Sort !== undefined ? a.Sort : 999;
      const sortB = b.Sort !== undefined ? b.Sort : 999;
      return sortA - sortB;
    });
    
    // 构建表格HTML
    let tableHtml = `
      <table class="exam-detail-table">
        <thead>
          <tr>
            <th style="width: 20%">检查项目</th>
            <th style="width: 40%">检测结果</th>
            <th style="width: 10%">单位</th>
            <th style="width: 20%">参考范围</th>
            <th style="width: 10%">状态</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    // 添加表格行
    sortedDetails.forEach((detail) => {
      const itemName = detail.Item_Name || '';
      const textValue = detail.Text_Value || '';
      const unit = detail.Unit || '';
      const refRange = detail.Ref_Range || '';
      const resultFlag = detail.Result_Flag || '';
      const isRisk = detail.Is_Risk || false;
      
      tableHtml += `
        <tr>
          <td>${itemName}</td>
          <td>${textValue}</td>
          <td>${unit}</td>
          <td>${refRange}</td>
          <td class="${getStatusClass(resultFlag, isRisk)}">${getStatusText(resultFlag)}</td>
        </tr>
      `;
    });
    
    tableHtml += `
        </tbody>
      </table>
    `;
    
    // 添加分科电子报告按钮，如果有URL的话
    const reportButton = exam.ReportURL ? 
      `<a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-primary report-btn ms-2">
        <i class="fas fa-file-pdf me-1"></i>分科电子报告
      </a>` : '';
    
    return `
      <div class="exam-item">
        <div class="exam-item-header" style="cursor:pointer">
          <div class="d-flex justify-content-between align-items-center w-100">
            <h5 class="exam-item-title mb-0">${exam.Exam_Name || '未知检查项目'}</h5>
            <div class="d-flex align-items-center">
              ${reportButton}
              <i class="fas fa-chevron-up toggle-icon ms-2"></i>
            </div>
          </div>
        </div>
        <div class="exam-item-content">
          ${tableHtml}
        </div>
      </div>
    `;
  }

  function getStatusText(resultFlag) {
    return resultFlag;
  }

  function getStatusClass(resultFlag, isRisk) {
    // 如果Is_Risk为true，则返回警告色
    if (isRisk === true) return 'status-warning';
    
    if (!resultFlag || resultFlag === 'N') return 'status-normal';
    
    switch(resultFlag) {
      case 'H':
        return 'status-high';
      case 'L':
        return 'status-low';
      case 'A':
        return 'status-abnormal';
      default:
        return 'status-normal';
    }
  }

  async function loadConsultation(orderId) {
    try {
      const response = await fetch(`/api/consultation/by-order/${orderId}`);
      
      if (!response.ok) {
        throw new Error('获取咨询信息失败');
      }
      
      const data = await response.json();
      
      renderConsultation(data);
    } catch (error) {
      console.error('加载咨询信息出错:', error);
      document.getElementById('consultation-content').innerHTML = '<div class="alert alert-danger">加载咨询信息失败</div>';
    }
  }

  function renderConsultation(consultations) {
    const container = document.getElementById('consultation-content');
    
    if (!container) return;
    
    if (!consultations || consultations.length === 0) {
      container.innerHTML = '<div class="alert alert-info">暂无咨询记录</div>';
      return;
    }
    
    // 构建咨询信息HTML
    let html = '<div class="consultation-list">';
    
    consultations.forEach((consultation) => {
      // 格式化咨询时间
      const consultTime = consultation.consult_time
        ? new Date(consultation.consult_time).toLocaleString('zh-CN')
        : '未知时间';
      
      html += `
        <div class="consultation-item">
          <div class="consultation-header">
            <span class="consultation-time">${consultTime}</span>
            <span class="consultation-doctor">${consultation.doctor_name || '未知医生'}</span>
          </div>
          <div class="consultation-content">
            ${consultation.content || '无咨询内容'}
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    
    container.innerHTML = html;
  }

  // 加载健康管理服务数据
  async function loadHealthService(orderId) {
    try {
      // 健康管理服务选项卡包含打卡目标和建议内容
      // 这些功能已经通过现有的JavaScript文件处理
      // 不需要额外的加载逻辑，因为内容已经在HTML中了
      console.log('健康管理服务选项卡已激活，包含打卡目标和建议内容');
    } catch (error) {
      console.error('加载健康管理服务时出错:', error);
    }
  }

  // 在体检记录中加载检查项目
  async function loadExamItemsInPhysicalExam(orderId, customerId) {
    try {
      console.log('开始加载检查项目，订单ID:', orderId, '客户ID:', customerId);
      
      if (!orderId) {
        console.error('未找到订单ID，无法加载检查项目');
        return;
      }
      
      // 直接使用订单ID获取检查项目
      console.log(`请求检查项目API: /api/exam/by-order/${orderId}`);
      const examResponse = await fetch(`/api/exam/by-order/${orderId}`);
      
      let exams = [];
      if (examResponse.ok) {
        exams = await examResponse.json();
        console.log('检查项目数据:', exams);
      } else {
        console.warn(`获取检查项目失败: ${examResponse.status} ${examResponse.statusText}`);
      }
      
      // 获取检查项目详情
      console.log(`请求检查项目详情API: /api/exam-details/by-order/${orderId}`);
      const detailsResponse = await fetch(`/api/exam-details/by-order/${orderId}`);
      
      let details = [];
      if (detailsResponse.ok) {
        details = await detailsResponse.json();
        console.log('检查项目详情数据:', details);
      } else {
        console.warn(`获取检查项目详情失败: ${detailsResponse.status} ${detailsResponse.statusText}`);
      }
      
      // 如果从API获取不到数据，尝试从Order_Exam表获取关联信息
      if (exams.length === 0) {
        console.log('尝试通过Order_Exam表获取检查项目关联信息');
        try {
          // 使用新的API获取Order_Exam表数据
          const orderExamResponse = await fetch(`/api/order-exam/by-order/${orderId}`);
          if (orderExamResponse.ok) {
            const orderExams = await orderExamResponse.json();
            console.log('Order_Exam表数据:', orderExams);
            
            if (orderExams && orderExams.length > 0) {
              // 如果有关联数据但没有检查项目数据，可以显示一条提示信息
              console.log(`找到了${orderExams.length}个检查项目关联，但没有具体检查项目数据`);
            }
          }
        } catch (innerError) {
          console.error('获取Order_Exam数据失败:', innerError);
        }
      }
      
      console.log('检查项目数据已加载，但不再直接渲染，而是等待HTML渲染后通过事件委托处理点击事件');
      
      // 不再调用renderExamItemsInPhysicalExam函数，避免重复渲染
      // 我们已经在buildExamRecordContent函数中处理了检查项目的渲染
      
      // 如果没有检查项目数据，显示提示信息
      if (!exams || exams.length === 0) {
        console.log('没有找到检查项目，显示提示信息');
        
        // 创建一个检查项目容器来显示提示信息
        const container = document.createElement('div');
        container.className = 'exam-items-in-physical-container mt-5';
        
        // 添加标题和提示信息
        const title = document.createElement('h3');
        title.textContent = '检查项目';
        container.appendChild(title);
        
        const alert = document.createElement('div');
        alert.className = 'alert alert-info';
        alert.textContent = '暂无检查项目数据';
        container.appendChild(alert);
        
        // 将容器添加到页面
        const physicalExamContent = document.getElementById('physical-exam-content');
        if (physicalExamContent) {
          physicalExamContent.appendChild(container);
        }
      }
    } catch (error) {
      console.error('在体检记录中加载检查项目出错:', error);
    }
  }

  // 添加展开/收缩功能
  function addToggleFunction() {
    console.log('开始添加检查项目点击事件...');
    const examHeaders = document.querySelectorAll('.exam-item-header');
    console.log('找到检查项目标题元素数量:', examHeaders.length);
    
    // 移除所有旧的事件监听器，并使用事件委托
    document.removeEventListener('click', handleExamItemClick);
    document.addEventListener('click', handleExamItemClick);
    
    console.log('检查项目点击事件绑定完成 - 使用事件委托方式');
  }
  
  // 检查项目点击事件处理函数
  function handleExamItemClick(event) {
    // 查找最近的.exam-item-header元素
    const header = event.target.closest('.exam-item-header');
    if (!header) return; // 如果点击的不是检查项目标题，则不处理
    
    console.log('原生点击事件处理函数触发');
    
    // 阻止事件进一步传播
    event.preventDefault();
    event.stopPropagation();
    
    const content = header.nextElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    if (!content || !icon) {
      console.error('未找到内容或图标元素');
      return;
    }
    
    // 切换内容显示/隐藏
    content.classList.toggle('collapsed');
    
    // 切换图标
    if (icon.classList.contains('fa-chevron-down')) {
      icon.classList.remove('fa-chevron-down');
      icon.classList.add('fa-chevron-up');
    } else {
      icon.classList.remove('fa-chevron-up');
      icon.classList.add('fa-chevron-down');
    }
  }

  // 加载诊断情况
  async function loadDiagnosisInfo(orderId) {
    try {
      console.log('加载诊断情况，订单ID:', orderId);
      const response = await fetch(`/api/orders/${orderId}`);
      
      if (!response.ok) {
        throw new Error('获取订单信息失败');
      }
      
      const data = await response.json();
      console.log('订单数据:', data);
      
      if (data && data.length > 0) {
        const orderData = data[0];
        
        // 填充诊断名称 - 检查多个可能的字段名
        const diagnosisNames =
          orderData.diagnosis_names ||
          orderData.diagnosisNames ||
          orderData.DiagnosisNames ||
          orderData.diagnosis_name ||
          '';
        
        // 首先将英文逗号统一转换为中文逗号
        const normalizedDiagnosisNames = diagnosisNames.replace(/,/g, '，');
        
        // 然后按中文逗号分割，同时支持旧的|||分隔符
        const diagnosisArray = normalizedDiagnosisNames
          ? normalizedDiagnosisNames
              .split(/，|\|\|\|/)  // 同时支持中文逗号和|||分隔符
              .map((name) => name.trim())
              .filter(Boolean)
          : [];

        console.log('Diagnosis names data:', {
          original: diagnosisNames,
          normalized: normalizedDiagnosisNames,
          processed: diagnosisArray,
          orderData: orderData,
        });

        const diagnosisContainer = document.getElementById('physical-exam-diagnosis');
        
        if (diagnosisArray.length > 0) {
          diagnosisContainer.innerHTML = diagnosisArray
            .map((name) => `<div class="diagnosis-badge">${name}</div>`)
            .join('');
        } else {
          diagnosisContainer.innerHTML =
            '<span class="text-muted">暂无诊断信息</span>';
        }
      } else {
        document.getElementById('physical-exam-diagnosis').innerHTML = '<span class="text-muted">暂无诊断信息</span>';
      }
    } catch (error) {
      console.error('加载诊断情况出错:', error);
      document.getElementById('physical-exam-diagnosis').innerHTML = '<div class="alert alert-danger">加载诊断情况失败</div>';
    }
  }

  // 添加自定义样式，确保内容不被遮挡
  function addCustomStyles() {
    // 检查是否已经添加了样式
    if (document.getElementById('medical-records-custom-styles')) {
      return;
    }
    
    // 创建样式元素
    const styleElement = document.createElement('style');
    styleElement.id = 'medical-records-custom-styles';
    styleElement.textContent = `
      /* 统一标题样式 */
      .exam-record-block h2,
      .exam-record-block h3,
      .exam-record-block h4,
      .exam-record-block h5,
      .exam-record-block h6 {
        color: #000;
        margin-bottom: 0.5rem;
      }
      
      /* 调整主标题大小，与生活质量、既往病史等标题一致 */
      .exam-record-block h2,
      #multi-exam-records > h2 {
        font-size: 1.25rem;
        font-weight: 500;
      }
      
      .exam-record-block h3 {
        font-size: 1.2rem;
        font-weight: 500;
      }
      
      .exam-record-block h4 {
        font-size: 1.15rem;
      }
      
      .exam-record-block h5 {
        font-size: 1.1rem;
      }
      
      .exam-record-block h6 {
        font-size: 1rem;
      }
      
      /* 电子报告按钮样式 */
      .report-btn {
        padding: 0.25rem 0.5rem;
        font-size: 0.875rem;
      }
      
      /* 确保展开的内容完全显示 */
      .exam-record-content {
        transition: all 0.3s ease;
        overflow: hidden;
      }
      
      .exam-record-content.collapsed {
        overflow: hidden !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
      }
      
      .exam-record-content:not(.collapsed) {
        overflow: visible !important;
        padding: 20px !important;
      }
      
      /* 改进检查项目的显示样式 */
      .exam-item-content {
        padding: 15px;
        border-radius: 0 0 5px 5px;
        transition: all 0.3s ease;
        overflow: hidden;
      }
      
      /* 检查项目内容的显示/隐藏 - 使用!important确保优先级 */
      .exam-item-content.collapsed {
        display: none !important;
        height: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
      }
      
      .exam-item-content:not(.collapsed) {
        display: block !important;
        height: auto !important;
      }
      
      /* 表格样式优化，确保内容不被截断 */
      .exam-detail-table {
        width: 100%;
        table-layout: fixed;
        word-wrap: break-word;
        margin-bottom: 20px;
      }
      
      .exam-detail-table th,
      .exam-detail-table td {
        padding: 10px;
        text-align: left;
        vertical-align: top;
        border-bottom: 1px solid #e9ecef;
        word-break: break-word;
      }
      
      /* 诊断标签样式优化 */
      .diagnosis-badge {
        display: inline-block;
        margin-right: 10px;
        margin-bottom: 10px;
      }
      
      /* 优化影像检查文本显示 */
      .imaging-text {
        white-space: pre-line;
        line-height: 1.6;
      }
      
      /* 确保记录块之间有足够的间距 */
      .exam-record-block {
        margin-bottom: 30px !important;
        border-bottom: 1px solid #e9ecef;
        padding-bottom: 20px;
      }
      
      /* 确保记录标题样式正确 */
      .exam-record-header {
        cursor: pointer;
        padding: 15px;
        background-color: #f8f9fa;
        border-radius: 5px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      /* 图标样式 */
      .toggle-icon, .toggle-section-icon {
        transition: transform 0.3s ease;
        cursor: pointer;
      }
      
      .toggle-icon.up, .toggle-section-icon.up {
        transform: rotate(180deg);
      }
      
      /* 区块标题样式 */
      .section-header {
        background-color: #f8f9fa;
        padding: 15px;
        border-radius: 5px;
        cursor: pointer;
      }
      
      /* 区块内容样式 */
      .section-content {
        padding: 15px;
        transition: all 0.3s ease;
        overflow: hidden;
      }
      
      .section-content.collapsed {
        display: none !important;
        height: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
      }
    `;
    
    // 添加到文档头部
    document.head.appendChild(styleElement);
    
    console.log('添加了自定义样式以确保内容完全显示');
    
    // 设置区块展开折叠的事件监听器
    setupSectionToggleListeners();
  }
  
  // 设置区块展开折叠的事件监听器
  function setupSectionToggleListeners() {
    // 等待DOM加载完成
    setTimeout(() => {
      // 为所有区块标题添加点击事件
      document.addEventListener('click', (event) => {
        // 如果点击的是电子报告按钮，不处理折叠事件
        if (event.target.closest('.report-btn')) {
          return;
        }
        
        // 查找最近的.section-header元素
        const sectionHeader = event.target.closest('.section-header');
        if (!sectionHeader) return;
        
        // 阻止事件进一步传播
        event.preventDefault();
        event.stopPropagation();
        
        // 找到图标元素
        const icon = sectionHeader.querySelector('.toggle-section-icon');
        if (!icon) return;
        
        // 获取目标内容ID
        const targetId = icon.getAttribute('data-target');
        if (!targetId) return;
        
        // 找到内容元素
        const content = document.getElementById(targetId);
        if (!content) return;
        
        // 切换内容显示/隐藏
        content.classList.toggle('collapsed');
        
        // 切换图标
        icon.classList.toggle('up');
      });
      
      console.log('区块展开折叠事件监听器设置完成');
    }, 500);
  }
}); 