function showToast(message) {
  // const toastElement = document.getElementById('liveToast');
  // const toastBody = toastElement.querySelector('.toast-body');
  // toastBody.textContent = message;
  // const toast = new bootstrap.Toast(toastElement);
  // toast.show();
  // setTimeout(() => {
  //     toast.hide();
  // }, 2000);
  showMessage({ message});
}

// 显示建议内容修改历史
window.showHistory = function() {
  const orderId = document.getElementById("order-id").value;
  
  fetch(`/api/advice/byOrderID/${orderId}`)
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then(advices => {
      if (!advices || advices.length === 0) {
        throw new Error('未找到建议内容');
      }
      
      // 获取所有建议ID
      const adviceIds = advices.map(advice => advice.id);
      
      // 获取这些建议的历史记录
      return Promise.all(adviceIds.map(id => 
        fetch(`/api/advice/history/${id}`).then(res => res.json())
      ));
    })
    .then(historyArrays => {
      // 合并所有历史记录并按时间排序
      const allHistory = historyArrays.flat().sort((a, b) => 
        new Date(b.Submit_Time) - new Date(a.Submit_Time)
      );

      const historyContent = document.getElementById('historyContent');
      historyContent.innerHTML = '';

      if (allHistory.length === 0) {
        historyContent.innerHTML = '<div class="text-center text-muted py-4">暂无修改历史</div>';
        return;
      }

      // 创建表格
      const table = document.createElement('table');
      table.className = 'table table-striped table-hover';
      
      // 添加表头
      table.innerHTML = `
        <thead>
          <tr>
            <th scope="col" style="width: 60px">序号</th>
            <th scope="col" style="width: 120px">建议类型</th>
            <th scope="col">建议内容</th>
            <th scope="col" style="width: 100px">创建人</th>
            <th scope="col" style="width: 160px">创建时间</th>
            <th scope="col" style="width: 100px">AI生成</th>
          </tr>
        </thead>
        <tbody>
      `;

      // 添加数据行
      allHistory.forEach((item, index) => {
        const submitTime = new Date(item.Submit_Time).toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });

        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${index + 1}</td>
          <td>${item.AdviceTypeName || '未知类型'}</td>
          <td style="white-space: pre-wrap;">${item.Advice_Text || ''}</td>
          <td>${item.UserName || '未知用户'}</td>
          <td>${submitTime}</td>
          <td>
            ${item.Is_AI_Generated ? 
              '<span class="badge bg-info"><i class="fas fa-robot me-1"></i>是</span>' : 
              '<span class="badge bg-secondary">否</span>'}
          </td>
        `;
        
        table.querySelector('tbody').appendChild(row);
      });

      historyContent.appendChild(table);
    })
    .catch(error => {
      console.error('Error fetching history:', error);
      const historyContent = document.getElementById('historyContent');
      historyContent.innerHTML = `<div class="text-center text-danger py-4">获取历史记录失败: ${error.message}</div>`;
    });

  const historyModal = new bootstrap.Modal(document.getElementById('historyModal'));
  historyModal.show();
}

document.addEventListener("DOMContentLoaded", () => {
  const url = new URL(window.location.href);
  const orderId = url.pathname.split("/").pop();
  const positionId = $('#session-data').data('position-id');
  const userId = $('#session-data').data('user-id');
  console.log("Users.js: UserID: ", userId);
  console.log("Users.js: positionId: ", positionId);
  
  if (!orderId) {
    alert("无效的 OrderID");
    window.location.href = "/AdviceList.html";
    return;
  }

  document.getElementById("order-id").value = orderId;
  document.getElementById("order-id-display").textContent = orderId;

  // 获取订单详情并填充到页面中
  fetch(`/api/orders/${orderId}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    })
    .then((data) => {
      console.log("Order data:", data);
      const orderData = data[0];
      
      // 填充客户信息
      document.getElementById("customer-name").textContent = orderData.customer_name || "-";
      document.getElementById("customer-phone").textContent = orderData.customer_phone || "-";
      document.getElementById("customer-age").textContent = orderData.customer_gender || "-";
      document.getElementById("customer-orderid").textContent = orderData.Order_Code || "-";
      document.getElementById("order-time").textContent = orderData.Order_Time || "-";
      document.getElementById("order-id-display").textContent = orderData.Order_Code || "-";

      // 填充诊断名称 - 检查多个可能的字段名
      const diagnosisNames = orderData.diagnosis_names || orderData.diagnosisNames || orderData.DiagnosisNames || orderData.diagnosis_name || '';
      const diagnosisArray = diagnosisNames ? diagnosisNames.split('|||').map(name => name.trim()).filter(Boolean) : [];
      
      console.log("Diagnosis names data:", {
        original: diagnosisNames,
        processed: diagnosisArray,
        orderData: orderData
      });

      if (diagnosisArray.length > 0) {
        document.getElementById("diagnosis-names").innerHTML = diagnosisArray
          .map(name => `<span class="badge">${name}</span>`)
          .join('');
      } else {
        document.getElementById("diagnosis-names").innerHTML = '<span class="text-muted">暂无诊断信息</span>';
      }

      // 设置打卡记录链接
      const checkinLink = document.getElementById("checkin-link");
      checkinLink.href = `/Checkin/${orderData.customer_phone}`;

      fetchCheckinGoalsByPhone(orderData.customer_phone);

      // 获取建议内容并填充到表单中
      fetch(`/api/advice/byOrderID/${orderId}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error("Network response was not ok");
          }
          return response.json();
        })
        .then((data) => {
          console.log("Advice data:", data);
          const adviceContainer = document.getElementById("advice-inputs-container");
          
          // 创建标题和历史记录按钮容器
          const headerDiv = document.createElement("div");
          headerDiv.className = "advice-header d-flex justify-content-between align-items-center";
          headerDiv.innerHTML = `
            <h3>建议内容</h3>
            <button type="button" class="history-btn" onclick="showHistory()">
              <i class="fas fa-history"></i>
              <span>历史记录</span>
            </button>
          `;
          adviceContainer.appendChild(headerDiv);

          // 创建建议内容区域
          data.forEach((advice) => {
            const adviceDiv = document.createElement("div");
            adviceDiv.className = "mb-3 position-relative";
            adviceDiv.innerHTML = `
              <label for="advice-text-${advice.id}" class="form-label">
                <span>${advice.adviceTypeName}</span>
              </label>
              <textarea
                class="form-control"
                id="advice-text-${advice.id}"
                name="advice-text-${advice.id}"
                rows="4"
                required
              >${advice.adviceText || ""}</textarea>
            `;
            adviceContainer.appendChild(adviceDiv);
          });

          // 处理电子报告链接
          const reportLinkContainer = document.getElementById('report-link-container');
          if (data[0] && data[0].reportUrl) {
              reportLinkContainer.innerHTML = `
                  <div class="alert alert-info">
                      <i class="fas fa-file-pdf"></i>
                      <a href="${data[0].reportUrl}" target="_blank" class="ms-2">查看电子报告</a>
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
        .catch((error) => {
          console.error("Error fetching advice:", error);
          alert("无法获取建议内容");
        });
    })
    .catch((error) => {
      console.error("Error fetching order details:", error);
      alert("无法获取订单详情");
    });

  // 修改表单提交事件处理，添加日志记录
  document.getElementById("edit-advice-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const adviceInputs = document.querySelectorAll('[name^="advice-text-"]');
    const adviceData = [];

    adviceInputs.forEach((input) => {
      const adviceId = input.id.split("-").pop();
      adviceData.push({
        adviceId,
        adviceText: input.value,
        submitUserId: userId // 使用当前登录用户的ID
      });
    });

    console.log("正在发送更新请求，OrderID:", orderId);
    console.log("更新数据:", adviceData);

    fetch(`/api/advice/UpdatebyOrderID/${orderId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(adviceData),
    })
      .then((response) => {
        if (response.status === 200) {
          showToast("提交成功");
          setTimeout(() => {
            window.history.back();
          }, 3000);
        } else {
          console.log("响应状态:", response.status);
          return response.json().then(data => {
            throw new Error(data.message || "更新失败");
          });
        }
      })
      .catch((error) => {
        console.error("Error updating advice:", error);
        showToast(error.message || "无法更新建议内容");
      });
  });

  // 处理添加打卡目标表单提交事件
  document
    .getElementById("add-checkin-goal-button")
    .addEventListener("click", (event) => {
      event.preventDefault();

      const phone = document.getElementById("customer-phone").textContent;
      const checkinTypeId = document.getElementById(
        "checkin-type-select"
      ).value;
      const quantity = document.getElementById("quantity-input").value;
      const unitId = document.getElementById("unit-select").value;
      const intervalId = document.getElementById("interval-select").value;

      fetch("/api/checkin-goal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone,
          checkinTypeId,
          quantity,
          unitId,
          intervalId,
        }),
      })
        .then((response) => {
          if (response.status === 201) {
            showToast("打卡目标添加成功");
            // 刷新打卡目标表格
            fetchCheckinGoalsByPhone(phone);
          } else {
            console.error("Error adding checkin goal:", response.status);
            alert("无法添加打卡目标");
          }
        })
        .catch((error) => {
          console.error("Error adding checkin goal:", error);
          alert("无法添加打卡目标");
        });
    });
});

async function fetchAdviceData() {
    try {
        const response = await fetch(`/api/advice/order/${orderId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch advice data');
        }
        const adviceData = await response.json();
        
        // 处理电子报告链接
        const reportLinkContainer = document.getElementById('reportLink');
        if (adviceData[0] && adviceData[0].reportUrl) {
            reportLinkContainer.innerHTML = `
                <a href="${adviceData[0].reportUrl}" target="_blank" class="btn btn-primary">
                    <i class="fas fa-file-pdf me-2"></i>查看电子报告
                </a>
            `;
        } else {
            reportLinkContainer.innerHTML = '<p class="text-muted mb-0">暂无电子报告</p>';
        }

        // ... existing code for handling other data ...
    } catch (error) {
        console.error('Error fetching advice data:', error);
        showMessage('获取建议数据失败', 'error');
    }
}
