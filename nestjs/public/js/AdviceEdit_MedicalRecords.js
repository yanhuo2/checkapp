document.addEventListener('DOMContentLoaded', () => {
  const orderId = document.getElementById('order-id').value;
  
  // 初始化tab切换功能
  initTabSwitcher();
  
  // 默认加载体检记录
  loadPhysicalExamRecord(orderId);
  
  // 在DOM加载完成后预加载其他选项卡的内容
  setTimeout(() => {
    // 预加载咨询记录
    loadConsultation(orderId);
  }, 1000);  // 延迟1秒加载，确保主要内容优先显示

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
            loadPhysicalExamRecord(orderId);
            break;
          case 'consultation':
            loadConsultation(orderId);
            break;
          case 'follow-up':
            // 随访暂不实现
            break;
        }
      });
    });
  }

  async function loadPhysicalExamRecord(orderId) {
    try {
      console.log('开始加载体检记录，订单ID:', orderId);
      
      if (!orderId) {
        console.error('未找到订单ID');
        document.getElementById('physical-exam-content').innerHTML = '<div class="alert alert-danger">未找到订单ID，无法加载体检记录</div>';
        return;
      }
      
      // 先尝试直接通过订单ID查询体检记录
      console.log(`请求体检记录API: /api/physical-exam-record/by-order/${orderId}`);
      let response = await fetch(`/api/physical-exam-record/by-order/${orderId}`);
      let data = [];
      
      if (response.ok) {
        data = await response.json();
        console.log('通过订单ID获取的体检记录数据:', data);
      } else {
        console.log('通过订单ID未找到体检记录，尝试通过客户ID查询');
        
        // 如果通过订单ID没有找到，再尝试通过客户ID查询
        // 先从订单获取客户ID
        console.log('请求订单信息API:', `/api/orders/${orderId}`);
        const orderResponse = await fetch(`/api/orders/${orderId}`);
        if (!orderResponse.ok) {
          throw new Error('获取订单信息失败');
        }
        
        const orderData = await orderResponse.json();
        console.log('订单数据:', orderData);
        
        if (!orderData || orderData.length === 0) {
          throw new Error('未找到订单数据');
        }
        
        const customerId = orderData[0].Customer_ID;
        console.log('从订单获取的客户ID:', customerId);
        
        if (!customerId) {
          console.error('订单中未找到客户ID');
          document.getElementById('physical-exam-content').innerHTML = '<div class="alert alert-danger">订单中未找到客户ID，无法加载体检记录</div>';
          return;
        }
        
        // 获取客户的所有体检记录
        console.log(`请求体检记录API: /api/physical-exam-record/by-customer/${customerId}`);
        response = await fetch(`/api/physical-exam-record/by-customer/${customerId}`);
        
        if (!response.ok) {
          throw new Error(`获取体检记录失败: ${response.status} ${response.statusText}`);
        }
        
        data = await response.json();
        console.log('通过客户ID获取的体检记录数据:', data);
      }
      
      if (data && data.length > 0) {
        // 更新体检记录数量
        document.getElementById('physical-exam-count').textContent = data.length || '';
        
        // 找到最新的体检记录进行渲染
        const latestRecord = data.sort((a, b) => 
          new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime()
        )[0];
        
        console.log('最新体检记录:', latestRecord);
        renderPhysicalExamRecord(latestRecord);
        
        // 加载检查项目并显示在体检记录中
        console.log('调用loadExamItemsInPhysicalExam，参数:', orderId, latestRecord.userId || latestRecord.Customer_ID);
        await loadExamItemsInPhysicalExam(orderId, latestRecord.userId || latestRecord.Customer_ID);
      } else {
        // 没有找到体检记录，显示空数据提示并创建一个空的体格测量容器
        console.log('未找到体检记录数据，创建空的体格测量容器');
        document.getElementById('physical-measurements').innerHTML = '<div class="alert alert-info">暂无体检记录数据</div>';
        
        // 创建一个容器用于后续添加检查项目
        const container = document.createElement('div');
        container.className = 'physical-measurements-container';
        const physicalMeasurements = document.getElementById('physical-measurements');
        if (physicalMeasurements && physicalMeasurements.parentNode) {
          physicalMeasurements.parentNode.appendChild(container);
        }
        
        // 即使没有体检记录，也尝试加载检查项目
        console.log('尝试加载检查项目，订单ID:', orderId);
        await loadExamItemsInPhysicalExam(orderId);
      }
      
      // 加载套餐信息
      loadPackageInfo(orderId);
    } catch (error) {
      console.error('加载体检记录出错:', error);
      document.getElementById('physical-exam-content').innerHTML = `<div class="alert alert-danger">加载体检记录失败: ${error.message}</div>`;
    }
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
        <div class="col-md-4">
          <div class="measurement-item">
            <div class="measurement-label">检查日期</div>
            <div class="measurement-value">
              ${record.exam_date ? new Date(record.exam_date).toLocaleDateString('zh-CN') : '--'}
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
            <a href="${orderData.reportUrl}" target="_blank" class="btn btn-primary btn-sm">
              <i class="fas fa-file-pdf me-1"></i>查看电子报告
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
          <a href="${data.reportUrl}" target="_blank" class="btn btn-primary btn-sm">
            <i class="fas fa-file-pdf me-1"></i>查看电子报告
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
    
    return `
      <div class="exam-item">
        <div class="exam-item-header">
          <h5 class="exam-item-title">${exam.Exam_Name || '未知检查项目'}</h5>
          <i class="fas fa-chevron-down toggle-icon"></i>
        </div>
        <div class="exam-item-content" style="display: none;">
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
      return `
        <div class="exam-item">
          <div class="exam-item-header">
            <h5 class="exam-item-title">${exam.Exam_Name || '未知检查项目'}</h5>
            <i class="fas fa-chevron-down toggle-icon"></i>
          </div>
          <div class="exam-item-content" style="display: none;">
            <div class="alert alert-info">暂无详细数据</div>
          </div>
        </div>
      `;
    }
    
    // 构建表格HTML
    let tableHtml = `
      <table class="exam-detail-table">
        <thead>
          <tr>
            <th>检查项目</th>
            <th>检测结果</th>
            <th>单位</th>
            <th>参考范围</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    // 添加表格行
    details.forEach((detail) => {
      const itemName = detail.Item_Name || '';
      const textValue = detail.Text_Value || '';
      const unit = detail.Unit || '';
      const refRange = detail.Ref_Range || '';
      const resultFlag = detail.Result_Flag || '';
      
      tableHtml += `
        <tr>
          <td>${itemName}</td>
          <td>${textValue}</td>
          <td>${unit}</td>
          <td>${refRange}</td>
          <td class="${getStatusClass(resultFlag)}">${getStatusText(resultFlag)}</td>
        </tr>
      `;
    });
    
    tableHtml += `
        </tbody>
      </table>
    `;
    
    return `
      <div class="exam-item">
        <div class="exam-item-header">
          <h5 class="exam-item-title">${exam.Exam_Name || '未知检查项目'}</h5>
          <i class="fas fa-chevron-down toggle-icon"></i>
        </div>
        <div class="exam-item-content" style="display: none;">
          ${tableHtml}
        </div>
      </div>
    `;
  }

  function getStatusText(resultFlag) {
    if (!resultFlag) return '正常';
    
    switch(resultFlag) {
      case 'H':
        return '偏高';
      case 'L':
        return '偏低';
      case 'A':
        return '异常';
      case 'N':
        return '正常';
      default:
        return resultFlag;
    }
  }

  function getStatusClass(resultFlag) {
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
      
      // 在体检记录中渲染检查项目
      if (exams && exams.length > 0) {
        console.log('开始渲染检查项目，数量:', exams.length);
        renderExamItemsInPhysicalExam(exams, details);
      } else {
        console.log('没有找到检查项目，尝试在页面上显示提示信息');
        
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

  // 在体检记录中渲染检查项目
  function renderExamItemsInPhysicalExam(exams, details) {
    console.log('渲染检查项目，项目数量:', exams.length, '详情数量:', details.length);
    
    // 创建检查项目容器
    const container = document.createElement('div');
    container.className = 'exam-items-in-physical-container mt-5';
    
    // 添加标题
    const title = document.createElement('h3');
    title.textContent = '检查项目';
    container.appendChild(title);
    
    // 检查项目内容容器
    const content = document.createElement('div');
    content.id = 'exam-items-in-physical';
    container.appendChild(content);
    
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
    console.log('渲染前按项目分组的详情:', detailsByExam);
    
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
    let html = '';
    Object.keys(examsByDate)
      .sort((a, b) => {
        // 时间降序排列，最新的在前面
        if (a === '未知日期') return 1;
        if (b === '未知日期') return -1;
        return new Date(b) - new Date(a);
      })
      .forEach((dateKey) => {
        const dateExams = examsByDate[dateKey];
        console.log(`渲染日期 ${dateKey} 的检查项目，数量:`, dateExams.length);
        
        // 添加日期分组标题
        html += `
          <div class="exam-date-group">
            <h4 class="exam-date-title">${dateKey}</h4>
            <div class="exam-date-content">
        `;
        
        // 渲染该日期下的所有检查项目
        dateExams.forEach((exam) => {
          const examId = exam.ID;
          const examDetails = detailsByExam[examId] || [];
          console.log(`检查项目 ${exam.Exam_Name || exam.ID} 的详情数量:`, examDetails.length);
          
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
    
    content.innerHTML = html;
    console.log('检查项目HTML生成完成');
    
    // 将检查项目容器添加到体检记录中
    const physicalMeasurementsContainer = document.querySelector('.physical-measurements-container');
    if (physicalMeasurementsContainer) {
      console.log('找到体格测量容器，添加检查项目');
      physicalMeasurementsContainer.parentNode.insertBefore(
        container,
        physicalMeasurementsContainer.nextSibling
      );
    } else {
      console.error('未找到体格测量容器');
      // 尝试添加到体检记录内容的末尾
      const physicalExamContent = document.getElementById('physical-exam-content');
      if (physicalExamContent) {
        console.log('添加到体检记录内容末尾');
        physicalExamContent.appendChild(container);
      }
    }
    
    // 添加展开/收缩功能
    addToggleFunction();
    console.log('检查项目渲染完成');
  }

  // 添加展开/收缩功能
  function addToggleFunction() {
    const examHeaders = document.querySelectorAll('.exam-item-header');
    examHeaders.forEach(header => {
      header.addEventListener('click', function() {
        const content = this.nextElementSibling;
        const icon = this.querySelector('.toggle-icon');
        
        // 切换内容显示/隐藏
        if (content.style.display === 'none' || !content.style.display) {
          content.style.display = 'block';
          icon.classList.remove('fa-chevron-down');
          icon.classList.add('fa-chevron-up');
        } else {
          content.style.display = 'none';
          icon.classList.remove('fa-chevron-up');
          icon.classList.add('fa-chevron-down');
        }
      });
    });
  }
}); 