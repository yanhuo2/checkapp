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
      console.log(data);
      // 填充客户信息
      document.getElementById("customer-name").textContent = data.customer_name || "-";
      document.getElementById("customer-phone").textContent = data.customer_phone || "-";
      
      // 新增字段绑定
      document.getElementById("customer-gender").textContent = data.customer_gender || "-";
      document.getElementById("customer-age").textContent = calculateAge(data.customer_birthday) || "-";
      document.getElementById("customer-birthday").textContent = formatDate(data.customer_birthday) || "-";
      document.getElementById("customer-number").textContent = data.customerNumber || "-";
      document.getElementById("customer-height").textContent = data.height || "-";
      document.getElementById("customer-weight").textContent = data.weight || "-";
      
      // 从Customer表中获取其他信息
      document.getElementById("customer-email").textContent = data.email || "-";
      document.getElementById("customer-address").textContent = data.address || "-";
      document.getElementById("customer-marital").textContent = getMaritalStatusText(data.marital_status) || "-";
      
      document.getElementById("customer-orderid").textContent = data.Order_Code || "-";

      // 填充订单信息
      document.getElementById("order-time").textContent = formatDate(data.Order_Time) || "-";

      // 获取建议内容并填充到表单中
      fetch(`/api/advice/byOrderID/${orderId}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error("Network response was not ok");
          }
          return response.json();
        })
        .then((data) => {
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
            textarea.id = `advice-text-${advice.adviceTypeId}`;
            textarea.name = `advice-text-${advice.adviceTypeId}`;
            textarea.rows = 5;
            textarea.required = true;
            textarea.value = advice.adviceText;

            div.appendChild(label);
            div.appendChild(textarea);
            container.appendChild(div);
          });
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
      const adviceData = {};

      adviceInputs.forEach((input) => {
        const adviceId = input.id.split("-").pop();
        adviceData[adviceId] = input.value;
      });

      console.log("正在发送更新请求，OrderID:", orderId);
      console.log(
        "更新数据:",
        Object.entries(adviceData).map(([adviceId, adviceText]) => ({
          adviceId,
          adviceText,
        }))
      );

      fetch(`/api/advice/UpdatebyOrderID/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          Object.entries(adviceData).map(([adviceId, adviceText]) => ({
            adviceId,
            adviceText,
          }))
        ),
      })
        .then((response) => {
          if (response.status == 200) {
            showToast("提交成功");
            setTimeout(() => {
              window.history.back();
            }, 3000);
          } else {
            console.log("响应状态:", response.status);
            return response.json();
          }
        })
        .catch((error) => {
          console.error("Error updating advice:", error);
          alert("无法更新建议内容");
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

// 辅助函数：根据出生日期计算年龄
function calculateAge(birthday) {
  if (!birthday) return "";
  
  const birthDate = new Date(birthday);
  const today = new Date();
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

// 辅助函数：格式化日期
function formatDate(dateString) {
  if (!dateString) return "";
  
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}

// 辅助函数：获取婚姻状况文本
function getMaritalStatusText(status) {
  const statusMap = {
    0: "未婚",
    1: "已婚",
    2: "离异",
    3: "丧偶"
  };
  
  return statusMap[status] || "未知";
}
