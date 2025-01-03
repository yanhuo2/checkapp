document.addEventListener("DOMContentLoaded", () => {
  const orderTableBody = document.getElementById("order-table-body");
  const searchDiagnosisInput = document.getElementById("search-diagnosis");
  const searchDateInput = document.getElementById("search-date");
  const selectAllButton = document.getElementById("select-all");
  const checkAllCheckbox = document.getElementById("check-all");
  const submitButton = document.getElementById("submit-button");

  let orders = [];

  searchDiagnosisInput.value = "BMI";
  searchDateInput.addEventListener("change", () => {
    const specificDate = searchDateInput.value;
    fetchOrders(specificDate);
  });

  // 获取特定日期的新订单数据
  const fetchOrders = async (date) => {
    try {
      const response = await fetch(`/api/orders/past-day?date=${date}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      orders = await response.json();
      console.log("Fetched Orders:", orders.length); // 添加日志记录
      if (orders) {
        searchAsync();
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  };

  function searchAsync() {
    const searchTerm = searchDiagnosisInput.value.toLowerCase();
    const filteredOrders = orders.filter(
      (order) =>
        order.diagnosisNames &&
        order.diagnosisNames.toLowerCase().includes(searchTerm)
    );
    renderOrders(filteredOrders);
  }

  // 渲染订单数据
  function renderOrders(data) {
    orderTableBody.innerHTML = "";
    data.forEach((order) => {
      const row = document.createElement("tr");
      const orderTime = new Date(order.Order_Time).toISOString().split("T")[0];
      row.innerHTML = `
  <td><input type="checkbox" class="order-checkbox" rowKey="${
    order.OrderID
  }" ></td>
  <td>${order.name}</td>
  <td>${order.phone}</td>
  <td>${order.gender}</td>
  <td>${orderTime}</td>
  <td>${order.Advice_Module_ID ? `${order.AdviceModuleName}` : "-"}</td>
  <td>${order.diagnosisNames}</td>
`;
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
      // console.log("Fetched Doctors:", doctors); // 添加日志记录

      const doctorSelect = document.getElementById("doctor-select");
      doctorSelect.innerHTML = '<option value="">请选择医生</option>'; // 清空容器
      doctors.forEach((doctor) => {
        if (doctor.ID !== undefined && doctor.Name !== undefined) {
          const option = document.createElement("option");
          option.value = doctor.ID;
          option.textContent = doctor.Name;
          doctorSelect.appendChild(option);
        } else {
          console.error("Undefined ID or Name in Doctor:", doctor); // 添加日志记录
        }
      });
    } catch (error) {
      console.error("Failed to fetch doctors:", error);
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
  searchDiagnosisInput.addEventListener("input", searchAsync);

  // 全选按钮
  selectAllButton.addEventListener("click", () => {
    const checkboxes = document.querySelectorAll(".order-checkbox");
    checkboxes.forEach((checkbox) => (checkbox.checked = true));
  });

  // 全选复选框
  checkAllCheckbox.addEventListener("change", (event) => {
    const isChecked = event.target.checked;
    const checkboxes = document.querySelectorAll(".order-checkbox");
    checkboxes.forEach((checkbox) => (checkbox.checked = isChecked));
  });

  // 提交按钮
  submitButton.addEventListener("click", async () => {
    const selectedOrders = [];
    const selectedDoctorId = document.getElementById("doctor-select").value;
    const selectedAdviceModuleId = document.getElementById(
      "advice-module-select"
    ).value;

    if (!selectedDoctorId || !selectedAdviceModuleId) {
      showMessage({
        message: "请选择医生和 Advice_Module",
        type: "warning",
      });
      return;
    }

    document.querySelectorAll(".order-checkbox").forEach((checkbox, index) => {
      const orderId = checkbox.getAttribute("rowKey");

      if (checkbox.checked) {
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

    console.log("Selected Orders:", selectedOrders); // 添加日志记录

    selectedOrders.forEach((order) => {
      if (!order.OrderID) {
        console.error("Order without OrderID:", order); // 添加日志记录
      }
    });

    const advicePromises = selectedOrders.map((order) => {
      const adviceData = {
        OrderID: order.OrderID,
        Advice_Module_ID: selectedAdviceModuleId,
        Advice_Type_ID: 1, // Placeholder, adjust as needed
        Prompt_ID: null,
        Advice_Text: "Generated Advice", // Placeholder, adjust as needed
        Assign_User_ID: selectedDoctorId,
        Advice_User_ID: selectedDoctorId, // Placeholder, adjust as needed
      };
      return fetch("/api/advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(adviceData),
      });
    });

    try {
      await Promise.all(advicePromises);
      showMessage({
        message: "建议已成功提交",
      });

      // fetchOrders(new Date().toISOString().split('T')[0]); // Refresh orders list after submission
      // fetchOrders("2024-12-03"); // Refresh orders list after submission
    } catch (error) {
      console.error("Failed to submit advice:", error);
      showMessage({
        message: "提交失败，请重试",
        type: "warning",
      });
    }
  });

  // 获取特定日期并传递给 fetchOrders
  const today = new Date();
  today.setDate(today.getDate() - 1);
  const specificDate = today.toISOString().split("T")[0]; // 设置为昨天的日期
  fetchOrders(specificDate);
  populateDoctors();
  populateAdviceModules();
});
