// 确保页面加载完成后有order-count元素
document.addEventListener('DOMContentLoaded', function() {
  // 添加order-count元素避免报错
  if (!document.getElementById('order-count')) {
    const orderCountElement = document.createElement('span');
    orderCountElement.id = 'order-count';
    orderCountElement.style.display = 'none';
    document.body.appendChild(orderCountElement);
    console.log('创建了order-count元素');
  }
});

function showToast(message) {
  // const toastElement = document.getElementById('liveToast');
  // const toastBody = toastElement.querySelector('.toast-body');
  // toastBody.textContent = message;
  // const toast = new bootstrap.Toast(toastElement);
  // toast.show();
  // setTimeout(() => {
  //     toast.hide();
  // }, 2000);
  showMessage({ message });
}

// 显示建议内容修改历史
window.showHistory = function () {
  const orderId = document.getElementById('order-id').value;
  if (!orderId) {
    console.error('No order ID found');
    return;
  }

  // 显示模态框
  const historyModal = new bootstrap.Modal(
    document.getElementById('historyModal'),
  );
  historyModal.show();

  // 获取当前订单下所有建议内容的历史记录
  const adviceIds = Array.from(
    document.querySelectorAll('textarea[id^="advice-text-"]'),
  ).map((textarea) => textarea.id.split('-').pop());

  // 使用 Promise.all 并行获取所有建议内容的历史记录
  Promise.all(
    adviceIds.map((id) =>
      fetch(`/api/advice/history/${id}`).then((response) => {
        if (response.status === 401) {
          throw new Error('请先登录');
        }
        if (!response.ok) {
          throw new Error('获取历史记录失败');
        }
        return response.json();
      }),
    ),
  )
    .then((results) => {
      // 合并所有历史记录并按时间排序
      const allHistory = results
        .flat()
        .sort((a, b) => new Date(b.Submit_Time) - new Date(a.Submit_Time));

      const historyContent = document.getElementById('historyContent');
      if (!allHistory || allHistory.length === 0) {
        historyContent.innerHTML =
          '<p class="text-center text-muted my-4">暂无修改历史</p>';
        return;
      }

      // 创建表格
      const table = document.createElement('table');
      table.className = 'history-table';

      // 添加表头
      const thead = document.createElement('thead');
      thead.innerHTML = `
            <tr>
                <th style="width: 80px;">序号</th>
                <th style="width: 120px;">建议类型</th>
                <th>建议内容</th>
                <th style="width: 100px;">创建人</th>
                <th style="width: 150px;">创建时间</th>
            </tr>
        `;
      table.appendChild(thead);

      // 添加表格内容
      const tbody = document.createElement('tbody');
      allHistory.forEach((item, index) => {
        const tr = document.createElement('tr');
        const creatorName =
          item.Submit_User_ID === 0
            ? '<span class="ai-badge">AI</span>'
            : item.UserName || '未知用户';

        tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${item.AdviceTypeName || '未知类型'}</td>
                <td><div class="advice-content">${item.Advice_Text}</div></td>
                <td>${creatorName}</td>
                <td>${new Date(item.Submit_Time).toLocaleString()}</td>
            `;
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);

      // 更新内容
      historyContent.innerHTML = '';
      historyContent.appendChild(table);
    })
    .catch((error) => {
      console.error('Error fetching history:', error);
      document.getElementById('historyContent').innerHTML =
        `<p class="text-center text-danger my-4">${error.message}</p>`;
    });
};

// 全局变量存储客户ID
window.currentCustomerId = null;

document.addEventListener('DOMContentLoaded', () => {
  const url = new URL(window.location.href);
  const orderId = Number(url.pathname.split('/').pop());
  const positionId = $('#session-data').data('position-id');
  const userId = $('#session-data').data('user-id');
  console.log('Users.js: UserID: ', userId);
  console.log('Users.js: positionId: ', positionId);
  
  // 添加自定义调整
  applyCustomStyleAdjustments();
  
  // 初始化选项卡状态保存功能
  initTabStatePersistence();
  
  if (!orderId || isNaN(orderId)) {
    alert('无效的订单ID');
    window.location.href = '/OrderList';
    return;
  }
  
  document.getElementById('order-id').value = orderId;
  // 安全检查：order-id-display元素可能已被移除
  const orderIdDisplay = document.getElementById('order-id-display');
  if (orderIdDisplay) {
    orderIdDisplay.textContent = orderId;
  }
  
  // 设置页面标题的函数
  function updatePageTitle(customerName) {
    if (customerName && customerName !== '-') {
      document.title = `${customerName} 客户健康管理`;
      // 同时更新页面上的标题
      const pageTitle = document.getElementById('page-title');
      if (pageTitle) {
        pageTitle.textContent = `${customerName} 客户健康管理`;
      }
    } else {
      document.title = '客户健康管理';
    }
  }
  
  // 获取订单详情并填充到页面中
  fetch(`/api/orders/${orderId}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then((data) => {
      console.log('Order data:', data);
      const orderData = data[0];

      // 获取并存储客户ID
      const customerId = orderData.Customer_ID || orderData.customer_ID || orderData.ID || '-';
      
      // 存储客户ID到全局变量
      window.currentCustomerId = customerId;
      
      // 添加一个隐藏字段来存储客户ID，供问卷功能使用
      if (!document.getElementById('customer-id-hidden')) {
        const customerIdField = document.createElement('input');
        customerIdField.type = 'hidden';
        customerIdField.id = 'customer-id-hidden';
        customerIdField.value = customerId;
        document.body.appendChild(customerIdField);
      } else {
        document.getElementById('customer-id-hidden').value = customerId;
      }
      
      // 更新URL参数中的customerID，供问卷JS使用
      if (customerId && customerId !== '-') {
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set('customerID', customerId);
        window.history.replaceState({}, '', currentUrl.toString());
      }
      
      // 存储客户主键ID到隐藏字段，以便后续编辑操作使用
      if (document.getElementById('edit-customer-primary-id')) {
        document.getElementById('edit-customer-primary-id').value = customerId;
      }
      
      // 填充客户信息
      const customerName = orderData.customer_name || '-';
      document.getElementById('customer-name').textContent = customerName;
      document.getElementById('customer-phone').textContent =
        orderData.customer_phone || '-';
      document.getElementById('customer-gender').textContent =
        orderData.customer_gender || '-';
      
      // 修复身份证号显示，使用customerNumber字段或customer_number字段
      const idCard =
        orderData.idCard ||
        orderData.customerNumber ||
        orderData.customer_number ||
        '-';
      document.getElementById('customer-id').textContent = idCard;

      // 添加身高和体重信息
      document.getElementById('customer-height').textContent = orderData.height
        ? `${orderData.height}`
        : '-';
      document.getElementById('customer-weight').textContent = orderData.weight
        ? `${orderData.weight}`
        : '-';
      
      // 添加婚姻状况、电子邮箱和联系地址信息
      document.getElementById('customer-marital-status').textContent = 
        orderData.marital_status || '-';
      document.getElementById('customer-email').textContent = 
        orderData.email || '-';
      document.getElementById('customer-address').textContent = 
        orderData.address || '-';

      // 设置页面标题
      updatePageTitle(customerName);

      // 处理生日和年龄
      let age = '-';
      let formattedBirthday = '-';

      if (orderData.customer_birthday) {
        // 直接使用生日字段
        const birthDate = new Date(orderData.customer_birthday);

        // 处理时区问题，加上8小时调整为北京时间
        birthDate.setHours(birthDate.getHours() + 8);

        formattedBirthday =
          birthDate.getFullYear() +
          '-' +
          String(birthDate.getMonth() + 1).padStart(2, '0') +
          '-' +
          String(birthDate.getDate()).padStart(2, '0');

        // 计算年龄
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          calculatedAge--;
        }
        age = calculatedAge.toString();
      } else if (idCard && idCard.length === 18) {
        // 如果没有生日字段但有身份证号，则从身份证号提取生日
        const year = idCard.substring(6, 10);
        const month = idCard.substring(10, 12);
        const day = idCard.substring(12, 14);
        formattedBirthday = `${year}-${month}-${day}`;

        // 计算年龄
        const birthDate = new Date(`${year}-${month}-${day}`);
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          calculatedAge--;
        }
        age = calculatedAge.toString();
      }

      document.getElementById('customer-birthday').textContent =
        formattedBirthday;
      document.getElementById('customer-age').textContent = age;

      // 格式化订单时间为北京时间
      const orderTime = new Date(orderData.Order_Time);
      const formattedTime =
        orderTime.getFullYear() +
        '-' +
        String(orderTime.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(orderTime.getDate()).padStart(2, '0') +
        ' ' +
        String(orderTime.getHours()).padStart(2, '0') +
        ':' +
        String(orderTime.getMinutes()).padStart(2, '0') +
        ':' +
        String(orderTime.getSeconds()).padStart(2, '0');
      // 安全检查：order-time和order-id-display元素可能已被移除
      const orderTimeElement = document.getElementById('order-time');
      if (orderTimeElement) {
        orderTimeElement.textContent = formattedTime;
      }
      
      const orderIdDisplayElement = document.getElementById('order-id-display');
      if (orderIdDisplayElement) {
        orderIdDisplayElement.textContent = orderData.Order_Code || '-';
      }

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

      // 安全检查：diagnosis-names元素可能已被移除
      const diagnosisNamesElement = document.getElementById('diagnosis-names');
      if (diagnosisNamesElement) {
        if (diagnosisArray.length > 0) {
          diagnosisNamesElement.innerHTML = diagnosisArray
            .map((name) => `<div class="diagnosis-badge">${name}</div>`)
            .join('');
        } else {
          diagnosisNamesElement.innerHTML =
            '<span class="text-muted">暂无诊断信息</span>';
        }
      }

      // 设置打卡记录链接
      const checkinLink = document.getElementById('checkin-link');
      checkinLink.href = `/statistics/checkin-record?phone=${orderData.customer_phone}`;

      fetchCheckinGoalsByPhone(orderData.customer_phone);

      // 获取建议内容并填充到表单中 - 使用客户ID
      console.log('Fetching advice data for customer ID:', customerId);
      fetch(`/api/advice/by-customer/${customerId}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.json();
        })
        .then((result) => {
          console.log('Advice API response:', result);
          console.log('Advice data:', result);
          
          // 处理API返回的数据格式
          const data = result.data || result;  // 兼容两种返回格式
          
          // 调试：打印第一个建议的数据结构
          if (data && data.length > 0) {
            console.log('First advice structure:', data[0]);
            console.log('AdviceType:', data[0].adviceType);
          }
          
          const adviceContainer = document.getElementById(
            'advice-inputs-container',
          );

          // 创建标题和历史记录按钮容器
          const headerDiv = document.createElement('div');
          headerDiv.className =
            'advice-header d-flex justify-content-between align-items-center';
          headerDiv.innerHTML = `
            <h3>建议内容</h3>
            <div class="d-flex gap-2">
                <button type="button" class="btn btn-outline-primary" onclick="generateAIAdvice()">
                    <i class="fas fa-robot"></i>
                    <span>AI建议</span>
                </button>
                <button type="button" class="history-btn" onclick="showHistory()">
                    <i class="fas fa-history"></i>
                    <span>历史记录</span>
                </button>
            </div>
          `;
          adviceContainer.appendChild(headerDiv);

          // 处理电子报告链接 - 安全检查：报告容器可能已被移除
          const reportLinkContainer = document.getElementById(
            'report-link-container',
          );

          if (reportLinkContainer) {
            // 检查是否有电子报告链接 - 从Review数据中获取
            const hasReport = data && data.length > 0 && data[0] && data[0].reportUrl;
            if (hasReport) {
              reportLinkContainer.innerHTML = `
                    <div class="alert alert-info">
                        <i class="fas fa-file-pdf"></i>
                        <a href="${data[0].reportUrl}" target="_blank" class="ms-2">查看电子报告</a>
                    </div>
                `;
            } else {
              // 从订单信息中获取报告URL
              fetch(`/api/orders/report/${orderId}`)
                .then((response) => response.json())
                .then((reportData) => {
                  if (reportData && reportData.reportUrl) {
                    reportLinkContainer.innerHTML = `
                          <div class="alert alert-info">
                              <i class="fas fa-file-pdf"></i>
                              <a href="${reportData.reportUrl}" target="_blank" class="ms-2">查看电子报告</a>
                          </div>
                      `;
                  } else {
                    reportLinkContainer.innerHTML = `
                          <div class="alert alert-warning">
                              <i class="fas fa-exclamation-triangle"></i>
                              <span class="ms-2">暂无电子报告</span>
                          </div>
                      `;
                  }
                })
                .catch((err) => {
                  console.error('Error fetching report URL:', err);
                  reportLinkContainer.innerHTML = `
                        <div class="alert alert-warning">
                            <i class="fas fa-exclamation-triangle"></i>
                            <span class="ms-2">暂无电子报告</span>
                        </div>
                    `;
                });
            }
          }

          // 检查是否有建议数据
          if (!data || data.length === 0) {
            // 如果没有建议数据，显示提示信息
            adviceContainer.appendChild(createNoAdviceMessage(customerId));
            return;
          }

          // 创建建议内容区域
          data.forEach((advice) => {
            const adviceDiv = document.createElement('div');
            adviceDiv.className = 'mb-3 position-relative';
            const adviceId = advice.ID || advice.id; // 兼容大小写字段名
            const isApproved = advice.enable || advice.Enable; // 兼容大小写字段名
            const statusBadge = isApproved 
              ? '<span class="badge bg-success">已审核</span>'
              : '<span class="badge bg-warning text-dark">待审核</span>';
            
            adviceDiv.innerHTML = `
                <label for="advice-text-${adviceId}" class="form-label d-flex justify-content-between align-items-center">
                    <span>${advice.adviceType?.name || advice.adviceTypeName || '建议类型'}</span>
                    <div class="advice-status-indicator">
                        ${statusBadge}
                    </div>
                </label>
                <div class="editor-container">
                    <textarea
                        class="form-control tinymce-editor"
                        id="advice-text-${adviceId}"
                        name="advice-text-${adviceId}"
                        rows="10"
                        data-advice-id="${adviceId}"
                        data-approved="${isApproved ? 'true' : 'false'}"
                    >${advice.adviceText || ""}</textarea>
                </div>
            `;
            adviceContainer.appendChild(adviceDiv);
            // 初始化TinyMCE
            tinymce.init({
              selector: `#advice-text-${adviceId}`,
              language: 'zh_CN',
              plugins: 'lists link image table code help wordcount autoresize',
              autoresize_min_height: 200,
              autoresize_max_height: 800,
              toolbar: 'undo redo | formatselect | bold italic | alignleft aligncenter alignright | bullist numlist outdent indent | link image | table | removeformat',
              menubar: 'file edit view insert format tools table help',
              content_css: '/css/health-management-plan.css',
              content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:16px }',
              placeholder: '请输入建议内容...',
              branding: false,
              valid_elements: '*[*]',
              extended_valid_elements: 'link[*],style[*],script[*]',
              allow_script_urls: true,
              allow_html_in_named_anchor: true,
              verify_html: false,
              convert_urls: false,
              setup: function(editor) {
                editor.on('init', function() {
                  document.getElementById(`advice-text-${adviceId}`).removeAttribute('required');
                });
              }
            });
          });
        })
        .catch((error) => {
          console.error('Error fetching advice:', error);
          // 创建错误提示，更友好的UI
          const adviceContainer = document.getElementById(
            'advice-inputs-container',
          );

          // 创建标题
          const headerDiv = document.createElement('div');
          headerDiv.className =
            'advice-header d-flex justify-content-between align-items-center';
          headerDiv.innerHTML = `<h3>建议内容</h3>`;
          adviceContainer.appendChild(headerDiv);

          // 添加提示信息
          adviceContainer.appendChild(createNoAdviceMessage(orderId));

          // 处理电子报告链接 - 安全检查：报告容器可能已被移除
          const reportLinkContainer = document.getElementById(
            'report-link-container',
          );
          if (reportLinkContainer) {
            fetch(`/api/orders/report/${orderId}`)
              .then((response) => response.json())
              .then((reportData) => {
                if (reportData && reportData.reportUrl) {
                  reportLinkContainer.innerHTML = `
                      <div class="alert alert-info">
                          <i class="fas fa-file-pdf"></i>
                          <a href="${reportData.reportUrl}" target="_blank" class="ms-2">查看电子报告</a>
                      </div>
                  `;
                } else {
                  reportLinkContainer.innerHTML = `
                      <div class="alert alert-warning">
                          <i class="fas fa-exclamation-triangle"></i>
                          <span class="ms-2">暂无电子报告</span>
                      </div>
                  `;
                }
              })
              .catch((err) => {
                console.error('Error fetching report URL:', err);
                reportLinkContainer.innerHTML = `
                    <div class="alert alert-warning">
                        <i class="fas fa-exclamation-triangle"></i>
                        <span class="ms-2">暂无电子报告</span>
                    </div>
                `;
              });
          }
        });
    })
    .catch((error) => {
      console.error('Error fetching order details:', error);
      alert('无法获取订单详情');
    });

  // 创建无建议提示信息
  function createNoAdviceMessage(customerIdOrOrderId) {
    // 首先查询是否存在Advice记录
    fetch(`/api/advice/byOrderID/${customerIdOrOrderId}`)
      .then(response => response.json())
      .then(data => {
        // 如果是空数组且ID有效，说明客户存在但没有关联的建议
        if (data && data.data && data.data.length === 0) {
          const messageDiv = document.createElement('div');
          messageDiv.className = 'alert alert-warning';
          messageDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <span class="ms-2">该客户尚未分配管理模块，请先分配管理模块</span>
            <div class="mt-3">
              <a href="/OrderList" class="btn btn-primary btn-sm">
                <i class="fas fa-arrow-left me-1"></i>返回订单列表
              </a>
            </div>
          `;
          return document.getElementById('advice-inputs-container').appendChild(messageDiv);
        }
      })
      .catch(error => {
        console.error('Error checking advice status:', error);
      });
      
    const messageDiv = document.createElement('div');
    messageDiv.className = 'alert alert-warning';
    messageDiv.innerHTML = `
      <i class="fas fa-exclamation-triangle"></i>
      <span class="ms-2">无法获取建议数据，请检查系统日志</span>
      <div class="mt-3">
        <a href="/OrderList" class="btn btn-primary btn-sm">
          <i class="fas fa-arrow-left me-1"></i>返回订单列表
        </a>
      </div>
    `;
    return messageDiv;
  }

  // 存储AI生成的建议内容
  let aiGeneratedAdvice = {};
  let currentAdviceId = null;

  // 生成AI建议
  window.generateAIAdvice = async function () {
    const orderId = document.getElementById('order-id').value;
    if (!orderId) {
      showToast('无法获取订单ID');
      return;
    }

    try {
      // 显示AI建议模态框
      showAIAdviceModal(orderId);
    } catch (error) {
      console.error('Error showing AI advice modal:', error);
      showToast(error.message || '打开AI建议模态框失败');
    }
  };

  // 显示AI建议模态框
  async function showAIAdviceModal(orderId) {
    try {
      // 获取客户信息 - 增加错误处理
      let customerInfo = { data: { customerDescription: '无客户信息' } };
      try {
        const customerInfoResponse = await fetch(
          `/api/advice-generator/customer-info/${orderId}`
        );
        if (!customerInfoResponse.ok) {
          console.warn(`获取客户信息失败，状态码: ${customerInfoResponse.status}`);
          // 继续执行，使用默认值
        } else {
          customerInfo = await customerInfoResponse.json();
        }
      } catch (error) {
        console.warn('获取客户信息发生错误:', error);
        // 继续执行，使用默认值
      }

      // 获取AI模型列表，增加错误处理
      let aiModels = { data: [] };
      try {
        const aiModelsResponse = await fetch('/api/advice-generator/ai-models');
        if (!aiModelsResponse.ok) {
          throw new Error('获取AI模型列表失败');
        }
        aiModels = await aiModelsResponse.json();
      } catch (error) {
        console.error('获取AI模型列表发生错误:', error);
        throw new Error('获取AI模型列表失败');
      }

      // 如果没有获取到任何模型数据，添加一个默认模型
      if (!aiModels.data || aiModels.data.length === 0) {
        aiModels.data = [
          { ai_tag: 'qwen', ai_name: '通义千问', ai_desc: '默认AI模型' }
        ];
      }

      // 获取当前所有建议类型
      const adviceTextareas = document.querySelectorAll(
        'textarea[id^="advice-text-"]'
      );
      if (adviceTextareas.length === 0) {
        throw new Error('未找到建议文本框');
      }

      // 获取所有建议类型
      const adviceTypes = [];
      adviceTextareas.forEach((textarea) => {
        const id = textarea.id.split('-').pop();
        const label = textarea
          .closest('.mb-3')
          .querySelector('label')
          .textContent.trim();
        adviceTypes.push({ id, label });
      });

      // 获取订单的补充提示词，增加错误处理
      let savedCustomPrompt = '';
      try {
        const customPromptResponse = await fetch(
          `/api/order-custom-prompts/${orderId}`
        );
        if (customPromptResponse.ok) {
          const customPromptData = await customPromptResponse.json();
          savedCustomPrompt = customPromptData.customPrompt || '';
        }
      } catch (error) {
        console.log('No saved custom prompt found, using empty string');
      }

      // 创建模态框HTML
      const modalHtml = `
        <div class="modal fade" id="ai-advice-modal" tabindex="-1" aria-labelledby="aiAdviceModalLabel" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="aiAdviceModalLabel">AI建议生成</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <form id="ai-advice-form">
                            <div class="mb-3">
                                <label for="customer-info" class="form-label" style="margin-bottom: 0.125rem;">客户信息</label>
                                <textarea class="form-control" id="customer-info" rows="2">${customerInfo.data.customerDescription || '无客户信息'}</textarea>
                            </div>
                            <div class="mb-3">
                                <label for="custom-prompt" class="form-label" style="margin-bottom: 0.125rem;">补充提示词</label>
                                <textarea class="form-control" id="custom-prompt" rows="3" placeholder="请输入补充提示词，帮助AI更好地理解您的需求...">${savedCustomPrompt}</textarea>
                            </div>
                            <div class="mb-3">
                                <label for="ai-model" class="form-label" style="margin-bottom: 0.125rem;">AI模型</label>
                                <select class="form-select" id="ai-model">
                                    ${aiModels.data.map((model) => `<option value="${model.ai_tag}" data-desc="${model.ai_desc || ''}">${model.ai_name}</option>`).join('')}
                                </select>
                                <div class="form-text" id="ai-model-desc"></div>
                            </div>
                            <div class="mb-3">
                                <label for="advice-type" class="form-label" style="margin-bottom: 0.125rem;">选择建议类型</label>
                                <select class="form-select" id="advice-type">
                                    ${adviceTypes.map((type) => `<option value="${type.id}">${type.label}</option>`).join('')}
                                </select>
                                <button type="button" class="btn btn-link btn-sm preview-prompt-btn" id="preview-prompt-btn">
                                    <i class="fas fa-eye"></i> 预览完整提示词（用户提示词+补充提示词+客户信息）
                                </button>
                            </div>
                            <div id="prompt-preview-container" class="mb-3 d-none">
                                <label for="prompt-preview" class="form-label" style="margin-bottom: 0.125rem;">完整提示词预览</label>
                                <textarea class="form-control" id="prompt-preview" rows="5" readonly></textarea>
                            </div>
                            <div id="advice-previews-container" class="d-none">
                                ${adviceTypes
                                  .map(
                                    (type) => `
                                <div class="advice-preview-item d-none" id="advice-preview-item-${type.id}">
                                    <div class="preview-header">
                                        <h6 class="preview-title">${type.label}</h6>
                                        <div class="preview-actions">
                                            <button type="button" class="btn btn-sm btn-success use-advice-btn" data-advice-id="${type.id}">
                                                <i class="fas fa-check"></i> 保存并使用
                                            </button>
                                        </div>
                                    </div>
                                    <textarea class="form-control" id="advice-preview-${type.id}" rows="6"></textarea>
                                </div>
                                `,
                                  )
                                  .join('')}
                            </div>
                        </form>
                        <div id="ai-advice-loading" class="text-center d-none">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>
                            <div class="mt-2">AI正在生成建议内容...</div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                        <button type="button" class="btn btn-primary" id="generate-advice-btn">生成建议</button>
                        <button type="button" class="btn btn-outline-primary d-none" id="regenerate-advice-btn">重新生成</button>
                    </div>
                </div>
            </div>
        </div>
        `;

      // 添加模态框到页面
      if (document.getElementById('ai-advice-modal')) {
        document.getElementById('ai-advice-modal').remove();
      }
      document.body.insertAdjacentHTML('beforeend', modalHtml);

      // 获取模态框元素
      const modalElement = document.getElementById('ai-advice-modal');
      const modal = new bootstrap.Modal(modalElement);

      // 显示模态框
      modal.show();

      // 显示AI模型描述
      const aiModelSelect = document.getElementById('ai-model');
      const aiModelDesc = document.getElementById('ai-model-desc');

      // 初始显示选中模型的描述
      const selectedOption = aiModelSelect.options[aiModelSelect.selectedIndex];
      aiModelDesc.textContent = selectedOption.dataset.desc || '';

      // 监听模型选择变化
      aiModelSelect.addEventListener('change', function () {
        const selectedOption = this.options[this.selectedIndex];
        aiModelDesc.textContent = selectedOption.dataset.desc || '';
      });

      // 监听建议类型选择变化
      const adviceTypeSelect = document.getElementById('advice-type');
      adviceTypeSelect.addEventListener('change', function () {
        const adviceId = this.value;

        // 先隐藏所有建议预览项
        document.querySelectorAll('.advice-preview-item').forEach((item) => {
          item.classList.add('d-none');
        });

        // 如果已经生成了建议，显示对应的建议预览
        if (aiGeneratedAdvice[adviceId]) {
          // 显示当前选中类型的建议预览
          document
            .getElementById(`advice-preview-item-${adviceId}`)
            .classList.remove('d-none');

          // 显示建议预览容器
          document
            .getElementById('advice-previews-container')
            .classList.remove('d-none');
        } else {
          // 如果还没有生成建议，隐藏建议预览容器
          document
            .getElementById('advice-previews-container')
            .classList.add('d-none');
        }

        // 隐藏提示词预览
        document
          .getElementById('prompt-preview-container')
          .classList.add('d-none');
      });

      // 添加预览提示词按钮点击事件
      document
        .getElementById('preview-prompt-btn')
        .addEventListener('click', async function () {
          await previewFullPrompt(orderId);
        });

      // 添加生成建议按钮点击事件
      document
        .getElementById('generate-advice-btn')
        .addEventListener('click', async function () {
          await generateAdviceWithPrompt(orderId);
        });

      // 添加重新生成按钮点击事件
      document
        .getElementById('regenerate-advice-btn')
        .addEventListener('click', async function () {
          await generateAdviceWithPrompt(orderId);
        });

      // 添加使用建议按钮点击事件
      document.querySelectorAll('.use-advice-btn').forEach((button) => {
        button.addEventListener('click', function () {
          const adviceId = this.dataset.adviceId;
          useGeneratedAdvice(adviceId);
        });
      });

      // 模态框关闭时清理
      modalElement.addEventListener('hidden.bs.modal', function () {
        // 不再清空生成的建议，保留上次的内容
        // aiGeneratedAdvice = {};
      });
    } catch (error) {
      console.error('Error showing AI advice modal:', error);
      showToast(error.message || '打开AI建议模态框失败');
    }
  }

  // 预览完整提示词
  async function previewFullPrompt(orderId) {
    try {
      const adviceTypeSelect = document.getElementById('advice-type');
      const adviceId = adviceTypeSelect.value;
      const customPrompt = document.getElementById('custom-prompt').value;
      let customerInfo = document.getElementById('customer-info').value;

      // 显示加载状态
      const previewBtn = document.getElementById('preview-prompt-btn');
      const originalText = previewBtn.innerHTML;
      previewBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 加载中...';
      previewBtn.disabled = true;

      // 如果客户信息为空，从API获取
      if (
        !customerInfo ||
        customerInfo.trim() === '' ||
        customerInfo === '无客户信息'
      ) {
        try {
          const customerInfoResponse = await fetch(
            `/api/advice-generator/customer-info/${orderId}`,
          );
          if (customerInfoResponse.ok) {
            const customerInfoData = await customerInfoResponse.json();
            if (
              customerInfoData &&
              customerInfoData.data &&
              customerInfoData.data.customerDescription
            ) {
              customerInfo = customerInfoData.data.customerDescription;
              // 更新文本框的值
              document.getElementById('customer-info').value = customerInfo;
            }
          }
        } catch (error) {
          console.error('Error fetching customer info:', error);
        }
      }

      // 获取建议信息和提示词
      const response = await fetch(`/api/advice/${adviceId}`);
      if (!response.ok) {
        throw new Error('获取建议信息失败');
      }

      const adviceInfo = await response.json();
      console.log('获取到的建议信息:', adviceInfo);

      // 检查必要的字段是否存在
      if (!adviceInfo.adviceModuleId || !adviceInfo.adviceTypeId) {
        console.error('建议信息缺少必要字段:', adviceInfo);
        throw new Error('建议信息不完整');
      }

      // 获取当前登录用户ID
      const userId = $('#session-data').data('user-id');
      console.log('当前登录用户ID:', userId);

      // 修改：先尝试获取当前登录用户的提示词，如果没有则使用客服提示词(UserID=4)
      let promptResponse = await fetch(
        `/api/prompts/user/${userId}/module/${adviceInfo.adviceModuleId}/type/${adviceInfo.adviceTypeId}`,
      );
      
      // 如果当前用户没有提示词，则使用客服提示词
      if (!promptResponse.ok) {
        console.log('当前用户没有提示词，使用客服提示词(ID=4)');
        promptResponse = await fetch(
          `/api/prompts/user/4/module/${adviceInfo.adviceModuleId}/type/${adviceInfo.adviceTypeId}`,
        );
        
        if (!promptResponse.ok) {
          throw new Error('获取提示词失败');
        }
      }

      const promptInfo = await promptResponse.json();
      console.log('获取到的提示词:', promptInfo);

      // 构建完整提示词
      let fullPrompt = promptInfo.prompt;

      // 如果有自定义提示词，添加到提示词中
      if (customPrompt && customPrompt.trim()) {
        fullPrompt += '\n\n补充提示：' + customPrompt.trim();
      }

      // 添加客户信息部分到预览中
      if (
        customerInfo &&
        customerInfo.trim() &&
        customerInfo !== '无客户信息'
      ) {
        fullPrompt += '\n\n客户信息：' + customerInfo.trim();
      }

      // 显示完整提示词
      const promptPreviewContainer = document.getElementById(
        'prompt-preview-container',
      );
      const promptPreview = document.getElementById('prompt-preview');

      promptPreview.value = fullPrompt;
      promptPreviewContainer.classList.remove('d-none');

      // 恢复按钮状态
      previewBtn.innerHTML = originalText;
      previewBtn.disabled = false;
    } catch (error) {
      console.error('Error previewing full prompt:', error);
      showToast(error.message || '预览提示词失败');
    }
  }

  // 生成建议
  async function generateAdviceWithPrompt(orderId) {
    try {
      const adviceTypeSelect = document.getElementById('advice-type');
      const adviceId = adviceTypeSelect.value;
      const customPrompt = document.getElementById('custom-prompt').value;
      const aiModelSelect = document.getElementById('ai-model');
      const aiModel = aiModelSelect.value;
      const customerInfo = document.getElementById('customer-info').value;

      // 显示加载状态
      document.getElementById('ai-advice-loading').classList.remove('d-none');
      document.getElementById('generate-advice-btn').disabled = true;
      document.getElementById('regenerate-advice-btn').disabled = true;

      // 获取建议信息
      const response = await fetch(`/api/advice/${adviceId}`);
      if (!response.ok) {
        throw new Error('获取建议信息失败');
      }

      const adviceInfo = await response.json();

      // 调用API生成建议
      const generateResponse = await fetch(
        '/api/advice-generator/generate-with-prompt',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderID: orderId,
            adviceID: parseInt(adviceId),
            customPrompt: customPrompt,
            aiModel: aiModel,
            customerInfo: customerInfo, // 确保发送客户信息
          }),
        },
      );

      if (!generateResponse.ok) {
        const errorData = await generateResponse.json();
        throw new Error(errorData.message || '生成建议失败');
      }

      const generateResult = await generateResponse.json();

      // 显示生成的建议
      const advicePreviewItem = document.getElementById(
        `advice-preview-item-${adviceId}`,
      );
      const advicePreview = document.getElementById(
        `advice-preview-${adviceId}`,
      );

      advicePreview.value = generateResult.data.adviceText;
      advicePreviewItem.classList.remove('d-none');

      // 显示建议预览容器
      document
        .getElementById('advice-previews-container')
        .classList.remove('d-none');

      // 存储生成的建议
      aiGeneratedAdvice[adviceId] = generateResult.data.adviceText;

      // 隐藏加载状态
      document.getElementById('ai-advice-loading').classList.add('d-none');
      document.getElementById('generate-advice-btn').disabled = false;
      document.getElementById('regenerate-advice-btn').disabled = false;

      // 显示重新生成按钮
      document.getElementById('generate-advice-btn').classList.add('d-none');
      document
        .getElementById('regenerate-advice-btn')
        .classList.remove('d-none');
    } catch (error) {
      console.error('Error generating advice:', error);
      showToast(error.message || '生成建议失败');

      // 隐藏加载状态
      document.getElementById('ai-advice-loading').classList.add('d-none');
      document.getElementById('generate-advice-btn').disabled = false;
      document.getElementById('regenerate-advice-btn').disabled = false;
    }
  }

  // 使用生成的建议
  function useGeneratedAdvice(adviceId) {
    try {
      if (!adviceId) {
        throw new Error('未找到建议ID');
      }

        // 更新富文本编辑器中的建议文本
        const editor = tinymce.get(`advice-text-${adviceId}`);
        const editedAdviceText = document.getElementById(`advice-preview-${adviceId}`).value;
        if (editor) {
            editor.setContent(editedAdviceText, { format: 'raw' });
            
            // 更新存储的建议内容，以便后续比较是否有变化
            aiGeneratedAdvice[adviceId] = editedAdviceText;
            
            showToast('AI建议已应用');
        } else {
            throw new Error('未找到对应的富文本编辑器');
        }
    } catch (error) {
      console.error('Error using generated advice:', error);
      showToast(error.message || '应用建议失败');
    }
  }

  // 提取保存建议的处理逻辑为一个函数
  async function saveAdviceHandler(event) {
    // 务必阻止默认事件，防止表单提交导致页面刷新
    event.preventDefault();
    // 这里不要显示AI生成的loading，而是使用普通的loading提示
    const saveBtn = document.getElementById('save-advice-btn');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 保存中...';
    saveBtn.disabled = true;
    try {
      // 获取订单ID（数字ID，非UUID）
      const orderId = document.getElementById('order-id').value;
      const userId = $('#session-data').data('user-id');
      // 获取所有建议内容
      const adviceData = [];
      document.querySelectorAll('textarea[id^="advice-text-"]').forEach((textarea) => {
        const adviceId = textarea.id.split('-').pop();
        const editor = tinymce.get(`advice-text-${adviceId}`);
        if (editor) {
          adviceData.push({
            adviceId: adviceId,
            adviceText: editor.getContent(),
            submitUserId: userId
          });
        }
      });
      if (adviceData.length === 0) {
        throw new Error('没有找到任何建议内容');
      }
      console.log('Saving advice data:', adviceData);
      // 提交建议数据 - 使用客户ID而不是订单ID
      const response = await fetch(`/api/advice/update-by-order/${window.currentCustomerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adviceData),
      });
      const result = await response.json();
      if (result.code !== 200) {
        throw new Error(result.message || '保存失败');
      }
      showToast('保存成功');
      
      // 添加成功动画效果
      const saveBtn = document.getElementById('save-advice-btn');
      if (saveBtn) {
        saveBtn.classList.add('btn-success-pulse');
        setTimeout(() => {
          saveBtn.classList.remove('btn-success-pulse');
        }, 600);
      }
      
      // 保存成功后，重置所有建议状态为待审核
      document.querySelectorAll('textarea[data-advice-id]').forEach(textarea => {
        textarea.setAttribute('data-approved', 'false');
        const statusIndicator = textarea.closest('.mb-3').querySelector('.advice-status-indicator');
        if (statusIndicator) {
          statusIndicator.innerHTML = '<span class="badge bg-warning text-dark">待审核</span>';
        }
      });
      
      // 重新加载审核状态
      setTimeout(() => {
        loadApprovalStatus();
      }, 500);
    } catch (error) {
      console.error('Error saving advice:', error);
      showToast(`保存失败: ${error.message}`);
    } finally {
      // 恢复按钮状态
      saveBtn.innerHTML = originalText;
      saveBtn.disabled = false;
    }
  }

  // 处理表单提交
  const saveAdviceBtn = document.getElementById('save-advice-btn');
  if (saveAdviceBtn) {
    saveAdviceBtn.addEventListener('click', saveAdviceHandler);
  }

  // 同时监听表单的提交事件，确保不会导致页面刷新
  const adviceForm = document.getElementById('edit-advice-form');
  if (adviceForm) {
    adviceForm.addEventListener('submit', saveAdviceHandler);
  }

  // 处理添加打卡目标表单提交事件
  const addCheckinGoalButton = document.getElementById('add-checkin-goal-button');
  if (addCheckinGoalButton) {
    addCheckinGoalButton.addEventListener('click', (event) => {
      event.preventDefault();

      const phone = document.getElementById('customer-phone').textContent;
      const checkinTypeId = document.getElementById(
        'checkin-type-select',
      ).value;
      const quantity = document.getElementById('quantity-input').value;
      const unitId = document.getElementById('unit-select').value;
      const intervalId = document.getElementById('interval-select').value;

      fetch('/api/checkin-goal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerPhone: phone,
          checkinTypeId: parseInt(checkinTypeId),
          quantity: parseFloat(quantity),
          unitId: parseInt(unitId),
          intervalId: parseInt(intervalId),
        }),
      })
        .then((response) => {
          if (!response.ok) {
            if (response.status === 401) {
              // 会话已过期，不显示成功提示
              // 401错误会被session-check.js拦截并显示登录框
              throw new Error('会话已过期，请重新登录');
            }
            return response.json().then((data) => {
              throw new Error(data.message || '添加打卡目标失败');
            });
          }
          return response.json();
        })
        .then((data) => {
          showToast('添加打卡目标成功');
          // 关闭模态框
          const modal = bootstrap.Modal.getInstance(
            document.getElementById('checkinGoalModal'),
          );
          modal.hide();
          // 刷新打卡目标列表
          fetchCheckinGoalsByPhone(phone);
        })
        .catch((error) => {
          console.error('Error adding checkin goal:', error);
          // 只有在非401错误时才显示错误提示
          if (!error.message.includes('会话已过期')) {
            showToast(error.message || '无法添加打卡目标');
          }
        });
    });
  }

  // 监听客户信息编辑模态框的变化
  const editCustomerForm = document.getElementById('edit-customer-form');
  const editCustomerModal = document.getElementById('editCustomerModal');
  
  if (editCustomerForm) {
    // 添加表单验证函数
    function validateForm() {
      let isValid = true;
      
      // 获取表单字段
      const nameInput = document.getElementById('edit-customer-name-input');
      const genderInput = document.getElementById('edit-customer-gender-input');
      const phoneInput = document.getElementById('edit-customer-phone-input');
      const idCardInput = document.getElementById('edit-customer-idcard-input');
      const heightInput = document.getElementById('edit-customer-height-input');
      const weightInput = document.getElementById('edit-customer-weight-input');
      
      // 重置所有验证状态
      [nameInput, genderInput, phoneInput, idCardInput, heightInput, weightInput].forEach(input => {
        input.classList.remove('is-invalid');
      });
      
      // 验证姓名（必填）
      if (!nameInput.value.trim()) {
        nameInput.classList.add('is-invalid');
        isValid = false;
      }
      
      // 验证性别（必填）
      if (!genderInput.value) {
        genderInput.classList.add('is-invalid');
        isValid = false;
      }
      
      // 验证手机号（必填且格式正确 - 中国手机号为11位数字）
      const phoneRegex = /^1[3-9]\d{9}$/;
      if (!phoneInput.value.trim() || !phoneRegex.test(phoneInput.value.trim())) {
        phoneInput.classList.add('is-invalid');
        phoneInput.nextElementSibling.textContent = "请输入有效的11位手机号码";
        isValid = false;
      }
      
      // 验证身份证号（必填且格式正确 - 18位，最后一位可能是X）
      const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
      if (!idCardInput.value.trim() || !idCardRegex.test(idCardInput.value.trim())) {
        idCardInput.classList.add('is-invalid');
        idCardInput.nextElementSibling.textContent = "请输入有效的15位或18位身份证号";
        isValid = false;
      }
      
      // 验证身高（非必填，但如果填写则必须在合理范围内）
      if (heightInput.value && (heightInput.value < 50 || heightInput.value > 250)) {
        heightInput.classList.add('is-invalid');
        heightInput.nextElementSibling.textContent = "身高必须在50-250cm之间";
        isValid = false;
      }
      
      // 验证体重（非必填，但如果填写则必须在合理范围内）
      if (weightInput.value && (weightInput.value < 20 || weightInput.value > 300)) {
        weightInput.classList.add('is-invalid');
        weightInput.nextElementSibling.textContent = "体重必须在20-300kg之间";
        isValid = false;
      }
      
      return isValid;
    }
    
    // 添加防重复提交标志
    let isSubmitting = false;
    
    editCustomerForm.addEventListener('submit', function (event) {
      event.preventDefault();
      
      // 如果已经在提交中，则忽略此次提交
      if (isSubmitting) {
        console.log('表单正在提交中，请勿重复提交');
        return;
      }
      
      // 验证表单
      if (!validateForm()) {
        showToast('请修正表单中的错误后再提交');
        return;
      }

      // 设置提交中状态
      isSubmitting = true;
      
      // 禁用提交按钮
      const submitButton = editCustomerForm.querySelector('button[type="submit"]');
      const originalButtonText = submitButton.innerHTML;
      submitButton.disabled = true;
      submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>提交中...';

      // 获取表单中的姓名值
      const newCustomerName = document.getElementById(
        'edit-customer-name-input',
      ).value;

      // 获取其他需要提交的客户信息
      const formData = {
        id: parseInt(document.getElementById('edit-customer-primary-id').value), // 添加主键ID
        customerId: document.getElementById('edit-customer-idcard-input').value,
        name: newCustomerName,
        gender: document.getElementById('edit-customer-gender-input').value,
        birthday: document.getElementById('edit-customer-birthday-input').value,
        phone: document.getElementById('edit-customer-phone-input').value,
        height: document.getElementById('edit-customer-height-input').value ? 
                parseFloat(document.getElementById('edit-customer-height-input').value) : null,
        weight: document.getElementById('edit-customer-weight-input').value ? 
                parseFloat(document.getElementById('edit-customer-weight-input').value) : null,
        marital_status: document.getElementById('edit-customer-marital-status-input').value,
        email: document.getElementById('edit-customer-email-input').value,
        address: document.getElementById('edit-customer-address-input').value
      };

      // 发送更新请求
      fetch('/api/customers/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
        .then((response) => {
          if (!response.ok) {
            return response.json().then(errorData => {
              throw new Error(errorData.message || '更新客户信息失败');
            });
          }
          return response.json();
        })
        .then((data) => {
          // 更新页面上显示的客户姓名
          document.getElementById('customer-name').textContent =
            newCustomerName;

          // 更新页面标题
          updatePageTitle(newCustomerName);

          // 更新其他显示的客户信息
          document.getElementById('customer-gender').textContent =
            formData.gender;
          document.getElementById('customer-phone').textContent =
            formData.phone;
          document.getElementById('customer-id').textContent =
            formData.customerId;
          document.getElementById('customer-birthday').textContent =
            formData.birthday;
          document.getElementById('customer-height').textContent =
            formData.height ? `${formData.height} cm` : '-';
          document.getElementById('customer-weight').textContent =
            formData.weight ? `${formData.weight} kg` : '-';
          
          // 更新婚姻状况、电子邮箱和联系地址
          document.getElementById('customer-marital-status').textContent =
            formData.marital_status || '-';
          document.getElementById('customer-email').textContent =
            formData.email || '-';
          document.getElementById('customer-address').textContent =
            formData.address || '-';

          // 关闭模态框
          const modal = bootstrap.Modal.getInstance(
            document.getElementById('editCustomerModal'),
          );
          modal.hide();

          // 显示成功提示
          showToast('客户信息更新成功');
        })
        .catch((error) => {
          console.error('Error updating customer info:', error);
          showToast(error.message || '更新客户信息失败');
        })
        .finally(() => {
          // 恢复提交状态和按钮
          isSubmitting = false;
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonText;
        });
    });
  }

  // 当编辑模态框打开时，填充表单
  if (editCustomerModal) {
    editCustomerModal.addEventListener('show.bs.modal', function () {
      // 确保客户主键ID已经被设置
      if (!document.getElementById('edit-customer-primary-id').value) {
        // 如果没有设置，尝试从API响应中获取
        fetch(`/api/customers/by-customer-number/${document.getElementById('customer-id').textContent}`)
          .then(response => response.json())
          .then(data => {
            if (data && data.ID) {
              document.getElementById('edit-customer-primary-id').value = data.ID;
            }
          })
          .catch(err => console.error('Error fetching customer ID:', err));
      }
      
      document.getElementById('edit-customer-id-hidden').value =
        document.getElementById('customer-id').textContent;
      document.getElementById('edit-customer-name-input').value =
        document.getElementById('customer-name').textContent;
      document.getElementById('edit-customer-gender-input').value =
        document.getElementById('customer-gender').textContent;
      document.getElementById('edit-customer-phone-input').value =
        document.getElementById('customer-phone').textContent;
      document.getElementById('edit-customer-idcard-input').value =
        document.getElementById('customer-id').textContent;

      // 填充生日
      const birthday =
        document.getElementById('customer-birthday').textContent;
      if (birthday && birthday !== '-') {
        document.getElementById('edit-customer-birthday-input').value =
          birthday;
      }

      // 填充身高和体重
      const height = document.getElementById('customer-height').textContent;
      if (height && height !== '-') {
        document.getElementById('edit-customer-height-input').value =
          height.replace(' cm', '');
      }

      const weight = document.getElementById('customer-weight').textContent;
      if (weight && weight !== '-') {
        document.getElementById('edit-customer-weight-input').value =
          weight.replace(' kg', '');
      }
      
      // 填充婚姻状况、电子邮箱和联系地址
      const maritalStatus = document.getElementById('customer-marital-status').textContent;
      if (maritalStatus && maritalStatus !== '-') {
        document.getElementById('edit-customer-marital-status-input').value = maritalStatus;
      }
      
      const email = document.getElementById('customer-email').textContent;
      if (email && email !== '-') {
        document.getElementById('edit-customer-email-input').value = email;
      }
      
      const address = document.getElementById('customer-address').textContent;
      if (address && address !== '-') {
        document.getElementById('edit-customer-address-input').value = address;
      }
    });
  }

  // 添加一个order-count元素，避免报错
  if (!document.getElementById('order-count')) {
    const orderCountElement = document.createElement('span');
    orderCountElement.id = 'order-count';
    orderCountElement.style.display = 'none';
    document.body.appendChild(orderCountElement);
  }
});

async function fetchAdviceData() {
  try {
    // 首先通过订单ID获取客户ID
    if (!window.currentCustomerId) {
      console.log('客户ID未设置，跳过获取建议数据');
      return;
    }
    
    // 使用客户ID获取建议数据
    const response = await fetch(`/api/advice/by-customer/${window.currentCustomerId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch advice data');
    }
    const result = await response.json();
    const adviceData = result.data || [];

    // 处理电子报告链接 - 安全检查：报告容器可能已被移除
    const reportLinkContainer = document.getElementById('reportLink');
    if (reportLinkContainer) {
      if (adviceData[0] && adviceData[0].reportUrl) {
        reportLinkContainer.innerHTML = `
                  <a href="${adviceData[0].reportUrl}" target="_blank" class="btn btn-primary">
                      <i class="fas fa-file-pdf me-2"></i>查看电子报告
                  </a>
              `;
      } else {
        reportLinkContainer.innerHTML =
          '<p class="text-muted mb-0">暂无电子报告</p>';
      }
    }

    // ... existing code for handling other data ...
  } catch (error) {
    console.error('Error fetching advice data:', error);
    showMessage('获取建议数据失败', 'error');
  }
}

// 显示loading效果
function showLoading() {
  const loadingDiv = document.createElement('div');
  loadingDiv.id = 'loading-overlay';
  loadingDiv.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <div class="mt-2">AI正在生成建议内容...</div>
        </div>
    `;
  document.body.appendChild(loadingDiv);
}

// 隐藏loading效果
function hideLoading() {
  const loadingDiv = document.getElementById('loading-overlay');
  if (loadingDiv) {
    loadingDiv.remove();
  }
}

// 添加loading样式
const style = document.createElement('style');
style.textContent = `
    #loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
    }

    .loading-spinner {
        text-align: center;
    }

    .btn-outline-primary {
        padding: 6px 12px;
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .btn-outline-primary i {
        font-size: 0.9rem;
    }
`;
document.head.appendChild(style);

// 自定义调整函数
function applyCustomStyleAdjustments() {
  // 确保三大模块区域留白减少
  const historyModules = ['medical-history', 'medication-info', 'lifestyle-info'];
  historyModules.forEach(id => {
    const module = document.getElementById(id);
    if (module) {
      // 减少模块内的留白
      const contentArea = module.querySelector('.module-content');
      if (contentArea) {
        contentArea.style.paddingTop = '0.2rem';
        contentArea.style.paddingBottom = '0.2rem';
        contentArea.style.paddingLeft = '0.2rem';
        contentArea.style.paddingRight = '0.2rem';
      }
      
      // 减少标题区域留白
      const title = module.querySelector('h2');
      if (title) {
        title.style.marginBottom = '0.3rem';
        title.style.paddingBottom = '0.2rem';
        title.style.fontSize = '1rem';
      }
    }
  });
  
  // 确保添加按钮是正圆形
      const addButtons = document.querySelectorAll('.add-btn');
  addButtons.forEach(button => {
    button.style.borderRadius = '50%';
    button.style.width = '24px';
    button.style.height = '24px';
    button.style.padding = '0';
    button.style.display = 'flex';
    button.style.alignItems = 'center';
    button.style.justifyContent = 'center';
    
    // 调整图标大小
    const icon = button.querySelector('i');
    if (icon) {
      icon.style.fontSize = '1rem';
    }
  });
  
  // 检查体检记录的样式是否应用
  const checkPhysicalExamStyles = () => {
    const examRecords = document.querySelectorAll('.exam-record-block');
    if (examRecords.length > 0) {
      examRecords.forEach(record => {
        record.classList.remove('exam-record-block');
        record.classList.add('exam-record-block-standalone');
        
        const header = record.querySelector('.exam-record-header');
        if (header) {
          header.classList.remove('exam-record-header');
          header.classList.add('exam-record-header-standalone');
        }
        
        const content = record.querySelector('.exam-record-content');
        if (content) {
          content.classList.remove('exam-record-content');
          content.classList.add('exam-record-content-standalone');
        }
      });
    } else {
      // 如果还没有加载完成，稍后再检查
      setTimeout(checkPhysicalExamStyles, 1000);
    }
  };
  
  // 页面加载完成后检查体检记录样式
  setTimeout(checkPhysicalExamStyles, 1000);
  
  // 加载审核状态
  setTimeout(() => {
    loadApprovalStatus();
  }, 1500);
}

// 审核功能相关代码
// 加载审核状态
async function loadApprovalStatus() {
  try {
    console.log('开始加载审核状态, 客户ID:', window.currentCustomerId);
    
    if (!window.currentCustomerId) {
      console.log('没有客户ID，跳过审核状态加载');
      return;
    }

    const url = `/api/advice/approval-status/${window.currentCustomerId}`;
    console.log('请求URL:', url);
    
    const response = await fetch(url);
    console.log('响应状态:', response.status);
    
    if (!response.ok) {
      throw new Error('获取审核状态失败');
    }

    const result = await response.json();
    console.log('API响应结果:', result);
    
    const approvalData = result.data || [];
    console.log('审核数据:', approvalData);
    
    // 更新页面显示
    updateApprovalUI(approvalData);
  } catch (error) {
    console.error('Error loading approval status:', error);
  }
}

// 更新审核UI
function updateApprovalUI(approvalData) {
  const userId = $('#session-data').data('user-id');
  const approveBtn = document.getElementById('approve-advice-btn');
  const rejectBtn = document.getElementById('reject-advice-btn');
  const statusDiv = document.getElementById('approval-status');
  
  console.log('审核UI更新 - 当前用户ID:', userId, '类型:', typeof userId);
  console.log('审核数据:', approvalData);
  console.log('session-data元素:', $('#session-data')[0]);
  
  if (!approvalData || approvalData.length === 0) {
    console.log('没有审核数据');
    return;
  }

  // 检查当前用户是否是负责医生
  const isResponsibleDoctor = approvalData.some(advice => {
    console.log(`检查建议 ${advice.adviceId}: adviceUserId=${advice.adviceUserId}, 当前用户=${userId}`);
    return advice.adviceUserId === userId;
  });
  
  console.log('是否为负责医生:', isResponsibleDoctor);
  
  if (isResponsibleDoctor) {
    // 检查是否有待审核的建议
    const hasPendingAdvice = approvalData.some(advice => advice.status === 'pending');
    const hasApprovedAdvice = approvalData.some(advice => advice.status === 'approved');
    
    console.log('有待审核建议:', hasPendingAdvice);
    console.log('有已审核建议:', hasApprovedAdvice);
    
    if (hasPendingAdvice) {
      console.log('显示审核按钮');
      if (approveBtn) approveBtn.style.display = 'inline-block';
      if (rejectBtn) rejectBtn.style.display = 'inline-block';
      if (statusDiv) {
        statusDiv.style.display = 'block';
        statusDiv.innerHTML = '<span class="badge bg-warning text-dark fs-6 px-3 py-2"><i class="fas fa-clock me-1"></i>待审核</span>';
      }
    } else if (hasApprovedAdvice) {
      console.log('显示已审核状态');
      if (approveBtn) approveBtn.style.display = 'none';
      if (rejectBtn) rejectBtn.style.display = 'inline-block';
      if (statusDiv) {
        statusDiv.style.display = 'block';
        statusDiv.innerHTML = '<span class="badge bg-success fs-6 px-3 py-2"><i class="fas fa-check me-1"></i>已审核</span>';
      }
    }
  } else {
    console.log('当前用户不是负责医生，隐藏审核按钮');
  }
}

// 审核通过处理函数
async function approveAdviceHandler() {
  try {
    const userId = $('#session-data').data('user-id');
    if (!userId) {
      showToast('无法获取用户信息', 'error');
      return;
    }

    // 获取所有待审核的建议
    const pendingAdvices = [];
    document.querySelectorAll('textarea[data-approved="false"]').forEach(textarea => {
      const adviceId = textarea.getAttribute('data-advice-id');
      if (adviceId) {
        pendingAdvices.push(adviceId);
      }
    });

    if (pendingAdvices.length === 0) {
      showToast('没有待审核的建议', 'warning');
      return;
    }

    // 确认对话框
    if (!confirm(`确定要审核通过 ${pendingAdvices.length} 条建议吗？`)) {
      return;
    }

    // 显示加载状态
    const approveBtn = document.getElementById('approve-advice-btn');
    const originalText = approveBtn.innerHTML;
    approveBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>审核中...';
    approveBtn.disabled = true;

    // 批量审核
    const approvePromises = pendingAdvices.map(adviceId => 
      fetch(`/api/advice/approve/${adviceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })
    );

    await Promise.all(approvePromises);
    
    showToast('建议审核通过', 'success');
    
    // 添加成功动画效果
    approveBtn.classList.add('btn-success-pulse');
    setTimeout(() => {
      approveBtn.classList.remove('btn-success-pulse');
    }, 600);
    
    // 重新加载审核状态
    await loadApprovalStatus();
    
          // 更新建议状态显示
      pendingAdvices.forEach(adviceId => {
        const textarea = document.querySelector(`textarea[data-advice-id="${adviceId}"]`);
        if (textarea) {
          textarea.setAttribute('data-approved', 'true');
          const statusIndicator = textarea.closest('.mb-3').querySelector('.advice-status-indicator');
          if (statusIndicator) {
            statusIndicator.innerHTML = '<span class="badge bg-success">已审核</span>';
          }
        }
      });

  } catch (error) {
    console.error('Error approving advice:', error);
    showToast('审核失败: ' + error.message, 'error');
  } finally {
    // 恢复按钮状态
    const approveBtn = document.getElementById('approve-advice-btn');
    approveBtn.innerHTML = '<i class="fas fa-check me-2"></i>审核通过';
    approveBtn.disabled = false;
  }
}

// 退回修改处理函数
async function rejectAdviceHandler() {
  try {
    const userId = $('#session-data').data('user-id');
    if (!userId) {
      showToast('无法获取用户信息', 'error');
      return;
    }

    // 获取所有建议
    const allAdvices = [];
    document.querySelectorAll('textarea[data-advice-id]').forEach(textarea => {
      const adviceId = textarea.getAttribute('data-advice-id');
      if (adviceId) {
        allAdvices.push(adviceId);
      }
    });

    if (allAdvices.length === 0) {
      showToast('没有可退回的建议', 'warning');
      return;
    }

    // 询问退回原因
    const reason = prompt('请输入退回原因（可选）：');
    
    // 确认对话框
    if (!confirm(`确定要退回 ${allAdvices.length} 条建议进行修改吗？`)) {
      return;
    }

    // 显示加载状态
    const rejectBtn = document.getElementById('reject-advice-btn');
    const originalText = rejectBtn.innerHTML;
    rejectBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>退回中...';
    rejectBtn.disabled = true;

    // 批量退回
    const rejectPromises = allAdvices.map(adviceId => 
      fetch(`/api/advice/reject/${adviceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, reason }),
      })
    );

    await Promise.all(rejectPromises);
    
    showToast('建议已退回修改', 'success');
    
    // 添加成功动画效果
    rejectBtn.classList.add('btn-success-pulse');
    setTimeout(() => {
      rejectBtn.classList.remove('btn-success-pulse');
    }, 600);
    
    // 重新加载审核状态
    await loadApprovalStatus();
    
          // 更新建议状态显示
      allAdvices.forEach(adviceId => {
        const textarea = document.querySelector(`textarea[data-advice-id="${adviceId}"]`);
        if (textarea) {
          textarea.setAttribute('data-approved', 'false');
          const statusIndicator = textarea.closest('.mb-3').querySelector('.advice-status-indicator');
          if (statusIndicator) {
            statusIndicator.innerHTML = '<span class="badge bg-warning text-dark">待审核</span>';
          }
        }
      });

  } catch (error) {
    console.error('Error rejecting advice:', error);
    showToast('退回失败: ' + error.message, 'error');
  } finally {
    // 恢复按钮状态
    const rejectBtn = document.getElementById('reject-advice-btn');
    rejectBtn.innerHTML = '<i class="fas fa-times me-2"></i>退回修改';
    rejectBtn.disabled = false;
  }
}

// 绑定审核按钮事件（在DOM加载完成后）
document.addEventListener('DOMContentLoaded', function() {
  // 等待一段时间确保其他初始化完成
  setTimeout(() => {
    const approveBtn = document.getElementById('approve-advice-btn');
    const rejectBtn = document.getElementById('reject-advice-btn');
    
    if (approveBtn) {
      approveBtn.addEventListener('click', approveAdviceHandler);
    }
    
    if (rejectBtn) {
      rejectBtn.addEventListener('click', rejectAdviceHandler);
    }
    
    // 加载审核状态
    loadApprovalStatus();
  }, 1000);
});

// 选项卡状态保存功能
function initTabStatePersistence() {
  const TAB_STATE_KEY = 'adviceEdit_activeTab';
  
  // 恢复上次选择的选项卡
  function restoreActiveTab() {
    const savedTab = localStorage.getItem(TAB_STATE_KEY);
    if (savedTab) {
      // 等待DOM完全加载后再恢复状态
      setTimeout(() => {
        const savedTabLink = document.querySelector(`.medical-tab-link[data-type="${savedTab}"]`);
        if (savedTabLink) {
          // 模拟点击事件来激活选项卡
          savedTabLink.click();
          
          // 特殊处理随访标签，确保数据加载
          if (savedTab === 'follow-up' && typeof window.loadFollowupData === 'function') {
            // 短暂延迟确保DOM已完全更新
            setTimeout(() => {
              console.log('通过标签状态恢复加载随访数据');
              window.loadFollowupData();
            }, 200);
          }
        }
      }, 500);
    }
  }
  
  // 保存选项卡状态
  function saveActiveTab(tabType) {
    localStorage.setItem(TAB_STATE_KEY, tabType);
  }
  
  // 监听选项卡点击事件
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('medical-tab-link') || e.target.closest('.medical-tab-link')) {
      const tabLink = e.target.classList.contains('medical-tab-link') ? e.target : e.target.closest('.medical-tab-link');
      const tabType = tabLink.getAttribute('data-type');
      if (tabType) {
        saveActiveTab(tabType);
      }
    }
  });
  
  // 页面加载时恢复选项卡状态
  restoreActiveTab();
}
