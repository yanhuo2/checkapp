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
          console.log("Get Advice ", data)
          const container = document.getElementById("advice-inputs-container");
          container.innerHTML = ""; // 清空容器

          data.forEach((advice) => {
            const div = document.createElement("div");
            div.className = "mb-3";

            const label = document.createElement("label");
            label.className = "form-label";
            label.textContent = advice.adviceTypeName;
            label.setAttribute("for", `advice-text-${advice.id}`);

            const textarea = document.createElement("textarea");
            textarea.className = "form-control";
            textarea.id = `advice-text-${advice.id}`;
            textarea.name = `advice-text-${advice.id}`;
            textarea.rows = 15;
            textarea.required = true;
            textarea.value = advice.adviceText;

            // 添加隐藏字段存储建议ID
            const hiddenInput = document.createElement("input");
            hiddenInput.type = "hidden";
            hiddenInput.name = `advice-id-${advice.id}`;
            hiddenInput.value = advice.id;

            div.appendChild(label);
            div.appendChild(textarea);
            div.appendChild(hiddenInput);
            container.appendChild(div);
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

  // 处理表单提交事件
  document
    .getElementById("edit-advice-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();

      const adviceInputs = document.querySelectorAll('[name^="advice-text-"]');
      const adviceData = [];

      adviceInputs.forEach((input) => {
        const adviceId = input.id.split("-").pop();
        adviceData.push({
          adviceId,
          adviceText: input.value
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

  // 动态加载打卡类型、打卡单位和间隔的选项
  function loadOptions(selectId, apiUrl) {
    fetch(apiUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        console.log(`Data fetched for ${selectId}:`, data); // 添加调试信息
        const select = document.getElementById(selectId);
        data.forEach((item) => {
          const option = document.createElement("option");
          option.value = item.id;
          option.textContent = item.name;
          select.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error fetching options:", error);
        alert("无法获取选项");
      });
  }

  // 加载打卡类型选项
  loadOptions("checkin-type-select", "/api/checkin-type");

  // 加载打卡单位选项
  loadOptions("unit-select", "/api/checkin-unit");

  // 加载间隔选项
  loadOptions("interval-select", "/api/checkin-interval");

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
