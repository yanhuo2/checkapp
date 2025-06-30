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
    recordElement.querySelector('.btn-edit').addEventListener('click', async () => {
      await openEditModal(record, dictItem.category, dictItem.code);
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
  async function openAddModal(category, type) {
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
    
    // 获取并显示当前用户信息
    await loadCurrentUserInfo();
    
    // 显示模态框
    recordModal.show();
  }

  // 打开编辑记录模态框
  async function openEditModal(record, category, type) {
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
    
    // 填充记录的创建者信息（编辑时显示原创建者，而不是当前用户）
    await loadRecordCreatorInfo(recordId, category);
    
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
    button.addEventListener('click', async () => {
      const category = button.dataset.category;
      const type = button.dataset.type;
      await openAddModal(category, type);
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
      console.log('=== 表单提交开始调试 ===');
      
      // 简化用户ID获取逻辑：优先从session获取当前登录用户
      let userId = null;
      let userName = null;
      let userPosition = null;
      
      // 第一步：优先从session-data获取当前登录用户ID
      const sessionData = document.getElementById('session-data');
      if (sessionData) {
        userId = sessionData.getAttribute('data-user-id') || sessionData.dataset.userId;
        console.log('表单提交-从session-data获取用户ID:', userId);
      }
      
      // 第二步：尝试jQuery方式获取session数据
      if (!userId) {
        const jqueryUserId = $('#session-data').data('user-id');
        if (jqueryUserId) {
          userId = jqueryUserId;
          console.log('表单提交-从jQuery获取用户ID:', userId);
        }
      }
      
      // 第三步：如果获取到userId，通过API获取用户详细信息
      if (userId) {
        userId = parseInt(userId);
        console.log('表单提交-准备获取用户详细信息，用户ID:', userId);
        
        try {
          const response = await fetch(`/api/users/${userId}`);
          if (response.ok) {
            const userInfo = await response.json();
            console.log('表单提交-获取到用户详细信息:', userInfo);
            userName = userInfo.name;
            if (userInfo.position) {
              userPosition = userInfo.position.name;
            }
            console.log('表单提交-当前登录用户:', userId, userName, '职位:', userPosition);
          } else {
            console.warn('表单提交-获取用户详细信息失败，使用用户列表查找');
            // 从用户列表中查找
            const usersResponse = await fetch('/api/users');
            if (usersResponse.ok) {
              const users = await usersResponse.json();
              const selectedUser = users.find(user => user.ID === userId);
              if (selectedUser) {
                userName = selectedUser.name;
                if (selectedUser.position) {
                  userPosition = selectedUser.position.name;
                }
              }
            }
          }
        } catch (error) {
          console.warn('表单提交-调用用户API失败:', error);
        }
      }
      
      // 第四步：如果没有session数据，使用默认用户
      if (!userId || !userName) {
        try {
          const response = await fetch('/api/users');
          if (response.ok) {
            const users = await response.json();
            console.log('表单提交-获取到用户列表，使用默认用户');
            if (users && users.length > 0) {
              // 使用第一个启用的用户作为默认用户
              const enabledUser = users.find(user => user.enable === 1) || users[0];
              if (enabledUser) {
                userId = enabledUser.ID;
                userName = enabledUser.name;
                // 用户数据中已经包含position信息
                if (enabledUser.position) {
                  userPosition = enabledUser.position.name;
                }
                console.log('表单提交-使用默认用户:', userId, userName, '职位:', userPosition);
              }
            }
          }
        } catch (error) {
          console.warn('表单提交-从用户列表获取用户失败:', error);
        }
      }
      
      // 确保有有效的用户信息
      if (!userId || !userName) {
        userId = 1;
        userName = '管理员';
        userPosition = '系统管理员';
        console.log('表单提交-使用最终默认用户:', userId, userName, userPosition);
      }
      
      console.log('最终用户信息 - ID:', userId, '姓名:', userName, '职位:', userPosition);
      
      // 获取表单数据
      const formData = {
        id: document.getElementById('record-id').value,
        customerId: parseInt(document.getElementById('record-customer-id').value),
        category: document.getElementById('record-category').value,
        type: document.getElementById('record-type').value,
        content: document.getElementById('record-content').value,
      };
      
      console.log('表单数据:', formData);
      
      // 获取字典ID
      const dictId = await getDictId(formData.category, formData.type);
      if (!dictId) {
        throw new Error('获取字典ID失败');
      }
      
      console.log('获取到的字典ID:', dictId);
      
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
              operator: userName || 'Web系统用户',
              operator_id: userId
            };
          } else {
            requestData = {
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: userName || 'Web系统用户',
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
              operator: userName || 'Web系统用户',
              operator_id: userId
            };
          } else {
            requestData = {
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: userName || 'Web系统用户',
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
              operator: userName || 'Web系统用户',
              operator_id: userId
            };
          } else {
            requestData = {
              customerId: formData.customerId,
              dictId: dictId,
              content: formData.content,
              operator: userName || 'Web系统用户',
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
      
      console.log('服务器响应状态:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('服务器响应错误:', response.status, errorData);
        throw new Error(`保存记录失败: ${response.status} ${response.statusText}`);
      }
      
      const responseData = await response.json();
      console.log('保存成功，服务器返回:', responseData);
      
      // 关闭模态框
      const recordModal = bootstrap.Modal.getInstance(document.getElementById('recordModal'));
      recordModal.hide();
      
      // 刷新数据
      initializeData();
      
      // 显示成功提示
      showToast(formData.id ? '更新记录成功' : '添加记录成功');
      
      console.log('=== 表单提交调试结束 ===');
      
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

  // 获取记录创建者信息（用于编辑时显示）
  async function loadRecordCreatorInfo(recordId, category) {
    try {
      console.log('=== loadRecordCreatorInfo 开始调试 ===');
      console.log('recordId:', recordId, 'category:', category);
      
      // 构建API URL获取单条记录详情
      let apiUrl = '';
      switch (category) {
        case 'MEDICAL_HISTORY':
          apiUrl = `/api/medical-history/all/${customerId}`;
          break;
        case 'MEDICATION':
          apiUrl = `/api/medication/all/${customerId}`;
          break;
        case 'LIFESTYLE':
          apiUrl = `/api/lifestyle/all/${customerId}`;
          break;
      }
      
      console.log('API URL:', apiUrl);
      
      // 发送请求获取所有记录
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error('获取记录信息失败');
      }
      
      const records = await response.json();
      console.log('API返回的所有记录:', records);
      console.log('记录数量:', records.length);
      
      // 查找对应的记录 - 优化ID匹配逻辑
      const targetRecord = records.find(record => {
        let id = null;
        
        // 根据不同的category使用不同的ID字段
        switch (category) {
          case 'MEDICAL_HISTORY':
            id = record.history_id || record.historyId || record.id;
            break;
          case 'MEDICATION':
            id = record.medication_id || record.medicationId || record.id;
            break;
          case 'LIFESTYLE':
            id = record.detail_id || record.detailId || record.id;
            break;
        }
        
        console.log('检查记录ID:', id, '目标ID:', recordId, '匹配:', id == recordId);
        console.log('记录详情:', record);
        return id == recordId;
      });
      
      console.log('找到的目标记录:', targetRecord);
      
      if (targetRecord) {
        // 输出所有可能的操作人和角色字段
        console.log('targetRecord.operator_name:', targetRecord.operator_name);
        console.log('targetRecord.operator:', targetRecord.operator);
        console.log('targetRecord.role_name:', targetRecord.role_name);
        console.log('targetRecord.role:', targetRecord.role);
        console.log('targetRecord 所有字段:', Object.keys(targetRecord));
        
        // 优化字段映射 - 根据SQL查询返回的字段名
        const operatorName = targetRecord.operator_name || targetRecord.operator || '未知用户';
        const roleName = targetRecord.role_name || targetRecord.role || '未知角色';
        
        document.getElementById('record-operator').value = operatorName;
        document.getElementById('record-role').value = roleName;
        console.log('编辑模式 - 最终显示记录创建者:', operatorName, '角色:', roleName);
      } else {
        // 如果找不到记录，显示未知
        document.getElementById('record-operator').value = '未知用户';
        document.getElementById('record-role').value = '未知角色';
        console.warn('未找到记录ID为', recordId, '的记录');
        console.log('所有记录的ID映射:', records.map(r => {
          let id = null;
          switch (category) {
            case 'MEDICAL_HISTORY':
              id = r.history_id || r.historyId || r.id;
              break;
            case 'MEDICATION':
              id = r.medication_id || r.medicationId || r.id;
              break;
            case 'LIFESTYLE':
              id = r.detail_id || r.detailId || r.id;
              break;
          }
          return {
            id: id,
            originalRecord: r
          };
        }));
      }
      console.log('=== loadRecordCreatorInfo 调试结束 ===');
    } catch (error) {
      console.error('获取记录创建者信息失败:', error);
      document.getElementById('record-operator').value = '未知用户';
      document.getElementById('record-role').value = '未知角色';
    }
  }

  // 获取当前用户信息
  async function loadCurrentUserInfo() {
    try {
      console.log('=== loadCurrentUserInfo 开始调试 ===');
      
      let userId = null;
      let userName = null;
      let userPosition = null;
      
      // 第一步：优先从session-data获取当前登录用户ID
      const sessionData = document.getElementById('session-data');
      if (sessionData) {
        userId = sessionData.getAttribute('data-user-id') || sessionData.dataset.userId;
        console.log('从session-data获取用户ID:', userId);
        
        // 输出session-data的所有属性
        console.log('session-data元素:', sessionData);
        console.log('session-data所有属性:', {
          'data-user-id': sessionData.getAttribute('data-user-id'),
          'data-position-id': sessionData.getAttribute('data-position-id'),
          dataset: sessionData.dataset
        });
      } else {
        console.log('未找到session-data元素');
      }
      
      // 第二步：尝试jQuery方式获取session数据
      if (!userId) {
        const jqueryUserId = $('#session-data').data('user-id');
        const jqueryPositionId = $('#session-data').data('position-id');
        console.log('jQuery获取session数据:', {userId: jqueryUserId, positionId: jqueryPositionId});
        if (jqueryUserId) {
          userId = jqueryUserId;
          console.log('从jQuery获取用户ID:', userId);
        }
      }
      
      // 第三步：如果获取到userId，通过API获取用户详细信息
      if (userId) {
        userId = parseInt(userId);
        console.log('准备获取用户详细信息，用户ID:', userId);
        
        try {
          const response = await fetch(`/api/users/${userId}`);
          if (response.ok) {
            const userInfo = await response.json();
            console.log('获取到用户详细信息:', userInfo);
            userName = userInfo.name;
            if (userInfo.position) {
              userPosition = userInfo.position.name;
            }
            console.log('当前登录用户:', userId, userName, '职位:', userPosition);
          } else {
            console.warn('获取用户详细信息失败，状态码:', response.status);
            // 如果API调用失败，从用户列表中查找
            await getUserInfoFromList(userId);
          }
        } catch (error) {
          console.warn('调用用户API失败:', error);
          // 如果API调用失败，从用户列表中查找
          await getUserInfoFromList(userId);
        }
      }
      
      // 第四步：如果没有session数据，尝试从用户列表获取默认用户
      if (!userId) {
        console.log('没有session数据，使用默认用户');
        await getUserInfoFromList(null);
      }
      
      // 确保有有效的用户信息
      if (!userId || !userName) {
        userId = 1;
        userName = '管理员';
        userPosition = '系统管理员';
        console.log('使用最终默认用户:', userId, userName, userPosition);
      }
      
      console.log('loadCurrentUserInfo最终用户信息 - ID:', userId, '姓名:', userName, '职位:', userPosition);
      
      // 填充表单
      document.getElementById('record-operator').value = userName || '未知用户';
      document.getElementById('record-role').value = userPosition || '未知角色';
      
      console.log('=== loadCurrentUserInfo 调试结束 ===');
      
      // 辅助函数：从用户列表获取用户信息
      async function getUserInfoFromList(targetUserId) {
        try {
          const response = await fetch('/api/users');
          if (response.ok) {
            const users = await response.json();
            console.log('从用户列表获取信息，目标用户ID:', targetUserId);
            
            let selectedUser = null;
            if (targetUserId) {
              // 查找指定ID的用户
              selectedUser = users.find(user => user.ID === targetUserId);
              console.log('找到指定用户:', selectedUser);
            } else {
              // 使用第一个启用的用户作为默认用户
              selectedUser = users.find(user => user.enable === 1) || users[0];
              console.log('使用默认用户:', selectedUser);
            }
            
            if (selectedUser) {
              userId = selectedUser.ID;
              userName = selectedUser.name;
              if (selectedUser.position) {
                userPosition = selectedUser.position.name;
              }
              console.log('从用户列表获取用户信息:', userId, userName, '职位:', userPosition);
            }
          }
        } catch (error) {
          console.warn('从用户列表获取用户信息失败:', error);
        }
      }
      
    } catch (error) {
      console.error('loadCurrentUserInfo获取当前用户信息失败:', error);
      document.getElementById('record-operator').value = '未知用户';
      document.getElementById('record-role').value = '未知角色';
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
          <td>${record.role_name || '未知'}</td>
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