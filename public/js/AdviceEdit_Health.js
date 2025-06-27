/**
 * 健康档案管理 - 既往病史、用药信息和生活质量
 */

document.addEventListener('DOMContentLoaded', () => {
  // 获取当前订单ID
  const orderId = document.getElementById('order-id').value;
  let customerId = null;

  // 模块折叠/展开控制
  const toggleElements = [
    {
      toggleBtn: document.getElementById('toggle-medical-history'),
      content: document.getElementById('medical-history-content')
    },
    {
      toggleBtn: document.getElementById('toggle-medication-info'),
      content: document.getElementById('medication-info-content')
    },
    {
      toggleBtn: document.getElementById('toggle-lifestyle-info'),
      content: document.getElementById('lifestyle-info-content')
    }
  ];

  // 为每个模块添加折叠/展开功能
  toggleElements.forEach(({ toggleBtn, content }) => {
    if (toggleBtn && content) {
      // 设置初始状态为展开，不限制高度
      content.style.maxHeight = 'none';

      toggleBtn.addEventListener('click', () => {
        const isCollapsed = content.classList.contains('collapsed');
        
        // 切换图标
        toggleBtn.innerHTML = isCollapsed 
          ? '<i class="fas fa-chevron-down"></i>' 
          : '<i class="fas fa-chevron-up"></i>';
        
        // 切换内容区域
        if (isCollapsed) {
          content.classList.remove('collapsed');
          content.style.maxHeight = 'none';
        } else {
          content.classList.add('collapsed');
          content.style.maxHeight = '0';
        }
      });
    }
  });

  // 显示提示消息
  function showToast(message, type = 'success') {
    // 创建 Toast 元素
    const toastId = `toast-${Date.now()}`;
    const toastHtml = `
      <div id="${toastId}" class="toast align-items-center text-white bg-${type} border-0 position-fixed bottom-0 end-0 m-3" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body">
            ${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>
    `;
    
    // 添加到文档
    document.body.insertAdjacentHTML('beforeend', toastHtml);
    
    // 显示 Toast
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, { autohide: true, delay: 3000 });
    toast.show();
    
    // 自动移除元素
    toastElement.addEventListener('hidden.bs.toast', () => {
      document.body.removeChild(toastElement);
    });
  }

  // 获取字典数据的函数
  async function fetchDictionary() {
    try {
      const response = await fetch('/api/dictionary');
      if (!response.ok) {
        throw new Error('获取字典数据失败');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取字典数据出错:', error);
      showToast('获取字典数据失败，请刷新页面重试', 'danger');
      return [];
    }
  }

  // 获取客户记录的函数
  async function fetchCustomerRecords(endpoint, customerId) {
    try {
      const response = await fetch(`/api/${endpoint}/${customerId}`);
      if (!response.ok) {
        throw new Error(`获取${endpoint}数据失败`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`获取${endpoint}数据出错:`, error);
      showToast(`获取${endpoint}数据失败，请刷新页面重试`, 'danger');
      return [];
    }
  }

  // 从字典中获取指定ID的项
  function getDictItemById(dictionary, id) {
    return dictionary.find(item => item.id === id);
  }

  // 渲染记录项
  function renderRecordItem(record, container, dictionary) {
    // 获取记录内容
    // 修改这里，使用content字段而不是name字段，因为后端已经将name保存到content中
    const content = record.content;
    
    // 获取字典项
    const dictItem = getDictItemById(dictionary, record.dictId);
    if (!dictItem) {
      console.error('找不到对应的字典项:', record);
      return;
    }
    
    // 移除"暂无记录"提示
    const noRecords = container.querySelector('.no-records');
    if (noRecords) {
      noRecords.remove();
    }
    
    // 创建记录项元素
    const recordElement = document.createElement('div');
    recordElement.className = 'history-item';
    recordElement.dataset.id = record.id || record.historyId || record.medicationId || record.detailId;
    recordElement.dataset.dictId = record.dictId;
    
    // 设置固定高度以避免鼠标悬停时高度变化
    recordElement.style.minHeight = '36px';
    
    recordElement.innerHTML = `
      <div class="history-content">${content}</div>
      <div class="history-actions">
        <button class="btn btn-action btn-edit" title="编辑">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn btn-action btn-delete" title="删除">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    `;
    
    // 添加编辑按钮事件
    recordElement.querySelector('.btn-edit').addEventListener('click', () => {
      openEditModal(record, dictItem.category, dictItem.code);
    });
    
    // 添加删除按钮事件
    recordElement.querySelector('.btn-delete').addEventListener('click', () => {
      openDeleteModal(record, dictItem.category, dictItem.code);
    });
    
    container.appendChild(recordElement);
    
    // 更新父容器的高度
    updateContainerHeight(container);
  }

  // 更新容器高度的函数
  function updateContainerHeight(container) {
    // 找到最外层的module-content容器
    const moduleContent = container.closest('.module-content');
    if (moduleContent && !moduleContent.classList.contains('collapsed')) {
      // 重置为auto以重新计算高度
      moduleContent.style.maxHeight = 'none';
    }
  }

  // 渲染既往病史数据
  function displayMedicalHistory(records, dictionary) {
    console.log('医疗病史记录:', records); // 添加调试日志
    
    // 清空容器
    const containers = {
      'SURGERY': document.getElementById('surgery-history'),
      'ALLERGY': document.getElementById('allergy-history'),
      'CHRONIC': document.getElementById('chronic-history'),
      'GENETIC': document.getElementById('genetic-history')
    };
    
    console.log('容器元素:', containers); // 添加调试日志，检查容器元素是否存在
    
    // 重置为"暂无记录"
    for (const key in containers) {
      if (containers[key]) {
        containers[key].innerHTML = '<p class="no-records">暂无记录</p>';
      } else {
        console.error(`容器 ${key} 不存在`); // 添加调试日志，检查哪个容器不存在
      }
    }
    
    // 渲染记录
    if (records && records.length > 0) {
      records.forEach(record => {
        // 确保record.dictionary存在，这是通过关联查询返回的字典数据
        if (record.dictionary) {
          // 获取字典编码，并处理数字编码的情况
          const dictCode = record.dictionary.code;
          let containerKey;
          
          // 处理数字编码情况，将数字编码映射到字符串编码
          switch(dictCode) {
            case '1': 
            case 1: 
              containerKey = 'SURGERY'; 
              break;
            case '2': 
            case 2: 
              containerKey = 'ALLERGY'; 
              break;
            case '3': 
            case 3: 
              containerKey = 'CHRONIC'; 
              break;
            case '4': 
            case 4: 
              containerKey = 'GENETIC'; 
              break;
            default: 
              containerKey = dictCode; // 如果已经是字符串编码，直接使用
          }
          
          console.log(`记录 ${record.historyId} 的字典编码:`, dictCode, '映射到容器:', containerKey); // 添加调试日志
          
          if (containers[containerKey]) {
            renderRecordItem(record, containers[containerKey], dictionary);
          } else {
            console.warn('找不到对应容器:', containerKey, record);
          }
        } else {
          // 如果没有关联的字典数据，尝试通过dictId查找
          const dictItem = getDictItemById(dictionary, record.dictId);
          if (dictItem) {
            // 处理字典项的编码
            let containerKey;
            switch(dictItem.code) {
              case '1': 
              case 1: 
                containerKey = 'SURGERY'; 
                break;
              case '2': 
              case 2: 
                containerKey = 'ALLERGY'; 
                break;
              case '3': 
              case 3: 
                containerKey = 'CHRONIC'; 
                break;
              case '4': 
              case 4: 
                containerKey = 'GENETIC'; 
                break;
              default: 
                containerKey = dictItem.code;
            }
            
            if (containers[containerKey]) {
              renderRecordItem(record, containers[containerKey], dictionary);
            } else {
              console.warn('找不到对应容器:', containerKey, record);
            }
          } else {
            console.warn('找不到字典项:', record);
          }
        }
      });
    }
  }

  // 渲染用药信息数据
  function displayMedication(records, dictionary) {
    // 清空容器
    const containers = {
      'LONG_TERM': document.getElementById('long-term-medication'),
      'VACCINE': document.getElementById('vaccine-record')
    };
    
    // 重置为"暂无记录"
    for (const key in containers) {
      if (containers[key]) {
        containers[key].innerHTML = '<p class="no-records">暂无记录</p>';
      }
    }
    
    // 渲染记录
    if (records && records.length > 0) {
      records.forEach(record => {
        // 检查是否有关联的字典数据
        if (record.dictionary) {
          // 获取字典编码，并处理数字编码的情况
          const dictCode = record.dictionary.code;
          let containerKey;
          
          // 处理数字编码情况，将数字编码映射到字符串编码
          switch(dictCode) {
            case '1': 
            case 1: 
              containerKey = 'LONG_TERM'; 
              break;
            case '2': 
            case 2: 
              containerKey = 'VACCINE'; 
              break;
            default: 
              containerKey = dictCode; // 如果已经是字符串编码，直接使用
          }
          
          if (containers[containerKey]) {
            renderRecordItem(record, containers[containerKey], dictionary);
          }
        } else {
          // 如果没有关联的字典数据，尝试通过dictId查找
          const dictItem = getDictItemById(dictionary, record.dictId);
          if (dictItem) {
            // 处理字典项的编码
            let containerKey;
            switch(dictItem.code) {
              case '1': 
              case 1: 
                containerKey = 'LONG_TERM'; 
                break;
              case '2': 
              case 2: 
                containerKey = 'VACCINE'; 
                break;
              default: 
                containerKey = dictItem.code;
            }
            
            if (containers[containerKey]) {
              renderRecordItem(record, containers[containerKey], dictionary);
            }
          }
        }
      });
    }
  }

  // 渲染生活质量数据
  function displayLifestyle(records, dictionary) {
    console.log('生活质量记录:', records);
    
    // 清空容器
    const containers = {
      'EXERCISE': document.getElementById('exercise-status'),
      'DIET': document.getElementById('diet-habits'),
      'SLEEP': document.getElementById('sleep-status'),
      'MENTAL': document.getElementById('mental-status'),
      'SMOKING': document.getElementById('smoking-status'),
      'DRINKING': document.getElementById('drinking-status')
    };
    
    console.log('生活质量容器元素:', containers);
    
    // 重置所有容器为"暂无记录"
    for (const key in containers) {
      if (containers[key]) {
        containers[key].innerHTML = '<p class="no-records">暂无记录</p>';
      } else {
        console.error(`容器 ${key} 不存在`);
      }
    }
    
    // 渲染记录
    if (records && records.length > 0) {
      records.forEach(record => {
        // 确保record.dictionary存在，这是通过关联查询返回的字典数据
        let containerKey = null;
        
        if (record.dictionary) {
          // 获取字典编码，并处理数字编码的情况
          const dictCode = record.dictionary.code;
          
          // 处理数字编码情况，将数字编码映射到字符串编码
          switch(dictCode) {
            case '1': 
            case 1: 
              containerKey = 'EXERCISE'; 
              break;
            case '2': 
            case 2: 
              containerKey = 'DIET'; 
              break;
            case '3': 
            case 3: 
              containerKey = 'SLEEP'; 
              break;
            case '4': 
            case 4: 
              containerKey = 'MENTAL'; 
              break;
            case '5': 
            case 5: 
              containerKey = 'SMOKING'; 
              break;
            case '6': 
            case 6: 
              containerKey = 'DRINKING'; 
              break;
            default: 
              containerKey = dictCode;
          }
        } else {
          // 如果没有关联的字典数据，尝试通过dictId查找
          const dictItem = getDictItemById(dictionary, record.dictId);
          if (dictItem) {
            // 处理字典项的编码
            switch(dictItem.code) {
              case '1': 
              case 1: 
                containerKey = 'EXERCISE'; 
                break;
              case '2': 
              case 2: 
                containerKey = 'DIET'; 
                break;
              case '3': 
              case 3: 
                containerKey = 'SLEEP'; 
                break;
              case '4': 
              case 4: 
                containerKey = 'MENTAL'; 
                break;
              case '5': 
              case 5: 
                containerKey = 'SMOKING'; 
                break;
              case '6': 
              case 6: 
                containerKey = 'DRINKING'; 
                break;
              default: 
                containerKey = dictItem.code;
            }
          }
        }
        
        if (containerKey && containers[containerKey]) {
          // 清除"暂无记录"
          const noRecords = containers[containerKey].querySelector('.no-records');
          if (noRecords) {
            containers[containerKey].innerHTML = '';
          }
          
          renderRecordItem(record, containers[containerKey], dictionary);
        } else {
          console.warn('找不到对应容器:', containerKey, record);
        }
      });
    }
  }

  // 初始化数据
  async function initializeData() {
    try {
      // 获取客户ID
      const orderResponse = await fetch(`/api/orders/${orderId}`);
      if (!orderResponse.ok) {
        throw new Error('获取订单数据失败');
      }
      const orderData = await orderResponse.json();
      if (orderData && orderData.length > 0) {
        customerId = orderData[0].Customer_ID || orderData[0].customer_ID;
        
        // 获取字典数据
        const dictionary = await fetchDictionary();
        
        if (customerId) {
          // 获取并显示既往病史数据
          const medicalHistory = await fetchCustomerRecords('medical-history', customerId);
          displayMedicalHistory(medicalHistory, dictionary);
          
          // 获取并显示用药信息数据
          const medication = await fetchCustomerRecords('medication', customerId);
          displayMedication(medication, dictionary);
          
          // 获取并显示生活质量数据
          const lifestyle = await fetchCustomerRecords('lifestyle', customerId);
          displayLifestyle(lifestyle, dictionary);
          
          // 确保所有容器高度正确设置
          updateAllContainerHeights();
        }
      }
    } catch (error) {
      console.error('初始化数据出错:', error);
      showToast('初始化数据失败，请刷新页面重试', 'danger');
    }
  }

  // 更新所有容器高度的函数
  function updateAllContainerHeights() {
    const moduleContents = document.querySelectorAll('.module-content');
    moduleContents.forEach(content => {
      if (!content.classList.contains('collapsed')) {
        content.style.maxHeight = 'none';
      }
    });
  }

  // 获取字典ID的函数
  async function getDictId(category, type) {
    try {
      const dictionary = await fetchDictionary();
      
      const dictItem = dictionary.find(item => item.category === category && item.code === type);
      return dictItem ? dictItem.id : null;
    } catch (error) {
      console.error('获取字典ID出错:', error);
      showToast('获取字典ID失败', 'danger');
      return null;
    }
  }

  // 打开添加/编辑记录模态框
  function openAddModal(category, type) {
    // 获取模态框元素
    const recordModal = new bootstrap.Modal(document.getElementById('recordModal'));
    
    // 设置模态框标题
    document.getElementById('modal-operation').textContent = '添加';
    
    let typeName = '';
    switch (type) {
      case 'SURGERY': typeName = '手术史'; break;
      case 'ALLERGY': typeName = '过敏史'; break;
      case 'CHRONIC': typeName = '慢性病'; break;
      case 'GENETIC': typeName = '遗传疾病'; break;
      case 'LONG_TERM': typeName = '长期用药'; break;
      case 'VACCINE': typeName = '疫苗接种记录'; break;
      case 'EXERCISE': typeName = '运动情况'; break;
      case 'DIET': typeName = '饮食习惯'; break;
      case 'SLEEP': typeName = '睡眠情况'; break;
      case 'MENTAL': typeName = '心理状态'; break;
      case 'SMOKING': typeName = '吸烟情况'; break;
      case 'DRINKING': typeName = '饮酒情况'; break;
    }
    document.getElementById('modal-type').textContent = typeName;
    
    // 清空表单
    document.getElementById('record-id').value = '';
    document.getElementById('record-customer-id').value = customerId;
    document.getElementById('record-category').value = category;
    document.getElementById('record-type').value = type;
    document.getElementById('record-content').value = '';
    
    // 显示模态框
    recordModal.show();
  }

  // 打开编辑记录模态框
  function openEditModal(record, category, type) {
    // 获取模态框元素
    const recordModal = new bootstrap.Modal(document.getElementById('recordModal'));
    
    // 设置模态框标题
    document.getElementById('modal-operation').textContent = '编辑';
    
    let typeName = '';
    switch (type) {
      case 'SURGERY': typeName = '手术史'; break;
      case 'ALLERGY': typeName = '过敏史'; break;
      case 'CHRONIC': typeName = '慢性病'; break;
      case 'GENETIC': typeName = '遗传疾病'; break;
      case 'LONG_TERM': typeName = '长期用药'; break;
      case 'VACCINE': typeName = '疫苗接种记录'; break;
      case 'EXERCISE': typeName = '运动情况'; break;
      case 'DIET': typeName = '饮食习惯'; break;
      case 'SLEEP': typeName = '睡眠情况'; break;
      case 'MENTAL': typeName = '心理状态'; break;
      case 'SMOKING': typeName = '吸烟情况'; break;
      case 'DRINKING': typeName = '饮酒情况'; break;
    }
    document.getElementById('modal-type').textContent = typeName;
    
    // 填充表单
    const recordId = record.id || record.historyId || record.medicationId || record.detailId;
    document.getElementById('record-id').value = recordId;
    document.getElementById('record-customer-id').value = customerId;
    document.getElementById('record-category').value = category;
    document.getElementById('record-type').value = type;
    
    // 使用content字段填充内容
    document.getElementById('record-content').value = record.content || '';
    
    // 显示模态框
    recordModal.show();
  }

  // 打开删除确认模态框
  function openDeleteModal(record, category, type) {
    // 获取模态框元素
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
    
    // 设置记录ID和类型
    const recordId = record.id || record.historyId || record.medicationId || record.detailId;
    document.getElementById('delete-record-id').value = recordId;
    document.getElementById('delete-record-type').value = type;
    document.getElementById('delete-record-category').value = category;
    
    // 显示模态框
    deleteModal.show();
  }

  // 删除确认按钮点击事件
  document.getElementById('confirm-delete-btn').addEventListener('click', async function() {
    const recordId = document.getElementById('delete-record-id').value;
    const recordCategory = document.getElementById('delete-record-category').value;
    
    await deleteRecord(recordId, recordCategory);
    
    // 关闭模态框
    const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
    deleteModal.hide();
  });

  // 添加按钮点击事件
  document.querySelectorAll('.add-btn').forEach(button => {
    button.addEventListener('click', () => {
      const category = button.dataset.category;
      const type = button.dataset.type;
      openAddModal(category, type);
    });
  });

  // 表单提交事件
  document.getElementById('record-form').addEventListener('submit', async function(event) {
    event.preventDefault();
    
    // 表单验证
    if (!this.checkValidity()) {
      event.stopPropagation();
      this.classList.add('was-validated');
      return;
    }
    
    try {
      // 获取当前用户ID
      const sessionData = document.getElementById('session-data');
      const userId = sessionData ? sessionData.getAttribute('data-user-id') : null;
      
      // 获取表单数据
      const formData = {
        id: document.getElementById('record-id').value,
        customerId: parseInt(document.getElementById('record-customer-id').value),
        category: document.getElementById('record-category').value,
        type: document.getElementById('record-type').value,
        content: document.getElementById('record-content').value,
      };
      
      // 获取字典ID
      const dictId = await getDictId(formData.category, formData.type);
      if (!dictId) {
        throw new Error('获取字典ID失败');
      }
      
      // 构建请求数据
      let apiUrl = '';
      let requestData = {};
      let method = formData.id ? 'PUT' : 'POST';
      
      switch (formData.category) {
        case 'MEDICAL_HISTORY':
          apiUrl = '/api/medical-history';
          if (formData.id) {
            requestData = {
              historyId: parseInt(formData.id),
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: '通过Web系统修改',
              operator_id: userId
            };
          } else {
            requestData = {
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: '通过Web系统添加',
              operator_id: userId
            };
          }
          break;
        case 'MEDICATION':
          apiUrl = '/api/medication';
          if (formData.id) {
            requestData = {
              medicationId: parseInt(formData.id),
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: 'Web系统',
              operator_id: userId
            };
          } else {
            requestData = {
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: 'Web系统',
              operator_id: userId
            };
          }
          break;
        case 'LIFESTYLE':
          apiUrl = '/api/lifestyle';
          if (formData.id) {
            requestData = {
              detailId: parseInt(formData.id),
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: 'Web系统',
              operator_id: userId
            };
          } else {
            requestData = {
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: 'Web系统',
              operator_id: userId
            };
          }
          break;
      }
      
      console.log(`发送${method}请求到${apiUrl}:`, requestData);
      
      // 发送请求
      const response = await fetch(apiUrl, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('服务器响应错误:', response.status, errorData);
        throw new Error(`保存记录失败: ${response.status} ${response.statusText}`);
      }
      
      // 关闭模态框
      const recordModal = bootstrap.Modal.getInstance(document.getElementById('recordModal'));
      recordModal.hide();
      
      // 刷新数据
      initializeData();
      
      // 显示成功提示
      showToast(formData.id ? '更新记录成功' : '添加记录成功');
    } catch (error) {
      console.error('保存记录出错:', error);
      showToast('保存记录失败，请重试: ' + error.message, 'danger');
    }
  });

  // 删除记录函数
  async function deleteRecord(recordId, recordCategory) {
    try {
      // 构建API URL
      let apiUrl = '';
      
      switch (recordCategory) {
        case 'MEDICAL_HISTORY':
          apiUrl = `/api/medical-history/${recordId}`;
          break;
        case 'MEDICATION':
          apiUrl = `/api/medication/${recordId}`;
          break;
        case 'LIFESTYLE':
          apiUrl = `/api/lifestyle/${recordId}`;
          break;
      }
      
      // 发送删除请求
      const response = await fetch(apiUrl, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('删除记录失败');
      }
      
      // 显示成功提示
      showToast('删除记录成功');
      
      // 完全重新加载数据，而不是尝试局部更新
      await initializeData();
      
    } catch (error) {
      console.error('删除记录出错:', error);
      showToast('删除记录失败，请重试', 'danger');
    }
  }

  // 获取病史类型对应的数字
  function getDictTypeNumber(type) {
    switch(type) {
      case 'SURGERY': return 1;
      case 'ALLERGY': return 2;
      case 'CHRONIC': return 3;
      case 'GENETIC': return 4;
      default: return 1;
    }
  }

  // 获取病史类型代码
  function getHistoryTypeCode(historyType) {
    switch(historyType) {
      case 1: return 'SURGERY';
      case 2: return 'ALLERGY';
      case 3: return 'CHRONIC';
      case 4: return 'GENETIC';
      default: return 'SURGERY';
    }
  }

  // 初始化
  initializeData();

  // 详情按钮点击事件
  document.querySelectorAll('.detail-btn').forEach(button => {
    button.addEventListener('click', () => {
      const category = button.dataset.category;
      const type = button.dataset.type;
      openDetailModal(category, type);
    });
  });

  // 打开详情模态框
  async function openDetailModal(category, type) {
    // 获取模态框元素
    const detailModal = new bootstrap.Modal(document.getElementById('detailModal'));
    
    // 设置模态框标题
    let typeName = '';
    switch (type) {
      case 'SURGERY': typeName = '手术史'; break;
      case 'ALLERGY': typeName = '过敏史'; break;
      case 'CHRONIC': typeName = '慢性病'; break;
      case 'GENETIC': typeName = '遗传疾病'; break;
      case 'LONG_TERM': typeName = '长期用药'; break;
      case 'VACCINE': typeName = '疫苗接种记录'; break;
      case 'EXERCISE': typeName = '运动情况'; break;
      case 'DIET': typeName = '饮食习惯'; break;
      case 'SLEEP': typeName = '睡眠情况'; break;
      case 'MENTAL': typeName = '心理状态'; break;
      case 'SMOKING': typeName = '吸烟情况'; break;
      case 'DRINKING': typeName = '饮酒情况'; break;
    }
    document.getElementById('detail-modal-title').textContent = typeName + '详情';
    
    // 显示加载状态
    document.getElementById('detail-loading').classList.remove('d-none');
    document.getElementById('detail-no-records').classList.add('d-none');
    document.getElementById('detail-records-container').innerHTML = '';
    
    // 显示模态框
    detailModal.show();
    
    try {
      // 获取详情数据
      await loadDetailRecords(category, type);
    } catch (error) {
      console.error('加载详情数据出错:', error);
      document.getElementById('detail-loading').classList.add('d-none');
      document.getElementById('detail-no-records').classList.remove('d-none');
      document.getElementById('detail-no-records').innerHTML = `<p class="text-danger">加载数据失败: ${error.message}</p>`;
    }
  }

  // 加载详情数据
  async function loadDetailRecords(category, type) {
    try {
      // 获取字典ID
      const dictId = await getDictId(category, type);
      if (!dictId) {
        throw new Error('获取字典ID失败');
      }
      
      // 构建API URL
      let apiUrl = '';
      switch (category) {
        case 'MEDICAL_HISTORY':
          apiUrl = `/api/medical-history/all/${customerId}?dictId=${dictId}`;
          break;
        case 'MEDICATION':
          apiUrl = `/api/medication/all/${customerId}?dictId=${dictId}`;
          break;
        case 'LIFESTYLE':
          apiUrl = `/api/lifestyle/all/${customerId}?dictId=${dictId}`;
          break;
      }
      
      // 发送请求
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`请求失败: ${response.status} ${response.statusText}`);
      }
      
      // 解析响应数据
      const records = await response.json();
      
      // 隐藏加载状态
      document.getElementById('detail-loading').classList.add('d-none');
      
      // 渲染数据
      const container = document.getElementById('detail-records-container');
      container.innerHTML = '';
      
      if (!records || records.length === 0) {
        document.getElementById('detail-no-records').classList.remove('d-none');
        return;
      }
      
      // 渲染记录
      records.forEach(record => {
        const tr = document.createElement('tr');
        
        // 获取记录ID
        const recordId = record.id || record.historyId || record.medicationId || record.detailId;
        
        // 设置行数据
        tr.innerHTML = `
          <td>${record.content || '无内容'}</td>
          <td>${record.operator_name || record.operator || '未知'}</td>
          <td>${formatDate(record.create_time || record.createTime || record.update_time || record.updateTime)}</td>
        `;
        
        container.appendChild(tr);
      });
    } catch (error) {
      console.error('加载详情数据出错:', error);
      throw error;
    }
  }

  // 格式化日期
  function formatDate(dateString) {
    if (!dateString) return '未知';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  }
}); 