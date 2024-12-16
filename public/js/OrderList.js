document.addEventListener('DOMContentLoaded', () => {
  const orderTableBody = document.getElementById('order-table-body');
  const searchDiagnosisInput = document.getElementById('search-diagnosis');
  const selectAllButton = document.getElementById('select-all');
  const checkAllCheckbox = document.getElementById('check-all');
  const adviceModulesContainer = document.getElementById('advice-modules'); // 修改为容器
  const submitButton = document.getElementById('submit-button');

  let orders = [];

  // 获取特定日期的新订单数据
  const fetchOrders = async (date) => {
    try {
      const response = await fetch(`/api/orders/past-day?date=${date}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      orders = await response.json();
      console.log('Fetched Orders:', orders); // 添加日志记录
      renderOrders(orders);
      populateAdviceModules();
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  // 渲染订单数据
  const renderOrders = (data) => {
    orderTableBody.innerHTML = '';
    data.forEach(order => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><input type="checkbox" class="order-checkbox"></td>
        <td>${order.name}</td>
        <td>${order.phone}</td>
        <td>${order.gender}</td>
        <td>${order.Order_Time}</td>
        <td>${order.diagnosisNames}</td>
      `;
      orderTableBody.appendChild(row);
    });
  };

  // 填充 Advice_Module 复选框
  const populateAdviceModules = async () => {
    try {
      const response = await fetch('/api/advice-module');
      console.log('Fetched Advice Modules:', response); // 添加日志记录
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const adviceModules = await response.json();
      console.log('Advice Modules Data:', adviceModules); // 添加日志记录

      adviceModulesContainer.innerHTML = ''; // 清空容器
      adviceModules.forEach(module => {
        console.log('Module ID:', module.ID, 'Module Name:', module.Name); // 添加日志记录
        if (module.ID !== undefined && module.Name !== undefined) {
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.value = module.ID;
          checkbox.className = 'advice-module-checkbox';

          const label = document.createElement('label');
          label.textContent = module.Name;

          adviceModulesContainer.appendChild(checkbox);
          adviceModulesContainer.appendChild(label);
          adviceModulesContainer.appendChild(document.createElement('br'));
        } else {
          console.error('Undefined ID or Name in Advice Module:', module); // 添加日志记录
        }
      });
    } catch (error) {
      console.error('Failed to fetch advice modules:', error);
    }
  };

  // 搜索功能
  searchDiagnosisInput.addEventListener('input', () => {
    const searchTerm = searchDiagnosisInput.value.toLowerCase();
    const filteredOrders = orders.filter(order =>
      order.diagnosisNames && order.diagnosisNames.toLowerCase().includes(searchTerm)
    );
    renderOrders(filteredOrders);
  });

  // 全选按钮
  selectAllButton.addEventListener('click', () => {
    const checkboxes = document.querySelectorAll('.order-checkbox');
    checkboxes.forEach(checkbox => checkbox.checked = true);
  });

  // 全选复选框
  checkAllCheckbox.addEventListener('change', (event) => {
    const isChecked = event.target.checked;
    const checkboxes = document.querySelectorAll('.order-checkbox');
    checkboxes.forEach(checkbox => checkbox.checked = isChecked);
  });

  // 提交按钮
  submitButton.addEventListener('click', async () => {
    const selectedOrders = [];
    const selectedAdviceModules = Array.from(document.querySelectorAll('.advice-module-checkbox:checked')).map(checkbox => checkbox.value);

    document.querySelectorAll('.order-checkbox').forEach((checkbox, index) => {
      if (checkbox.checked) {
        selectedOrders.push(orders[index]);
      }
    });

    if (selectedOrders.length === 0 || selectedAdviceModules.length === 0) {
      alert('请选择订单和 Advice_Module');
      return;
    }

    const advicePromises = selectedOrders.map(order => {
      const adviceData = {
        OrderID: order.ID,
        Advice_Module_ID: selectedAdviceModules[0], // Assuming single selection for simplicity
        Advice_Type_ID: 1, // Placeholder, adjust as needed
        Prompt_ID: null,
        Advice_Text: 'Generated Advice', // Placeholder, adjust as needed
        Assign_User_ID: 1, // Placeholder, adjust as needed
        Advice_User_ID: 1 // Placeholder, adjust as needed
      };
      return fetch('/api/advice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(adviceData)
      });
    });

    try {
      await Promise.all(advicePromises);
      alert('建议已成功提交');
      fetchOrders(new Date().toISOString().split('T')[0]); // Refresh orders list after submission
    } catch (error) {
      console.error('Failed to submit advice:', error);
      alert('提交失败，请重试');
    }
  });

  // 获取特定日期并传递给 fetchOrders
  const specificDate = '2024-12-03'; // 设置为特定日期
  fetchOrders(specificDate);
});
