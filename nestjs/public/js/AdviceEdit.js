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
    const orderId = document.getElementById('order-id').value;
    if (!orderId) {
        console.error('No order ID found');
        return;
    }

    // 显示模态框
    const historyModal = new bootstrap.Modal(document.getElementById('historyModal'));
    historyModal.show();

    // 获取当前订单下所有建议内容的历史记录
    const adviceIds = Array.from(document.querySelectorAll('textarea[id^="advice-text-"]'))
        .map(textarea => textarea.id.split('-').pop());

    // 使用 Promise.all 并行获取所有建议内容的历史记录
    Promise.all(adviceIds.map(id => 
        fetch(`/api/advice/history/${id}`)
            .then(response => {
                if (response.status === 401) {
                    throw new Error('请先登录');
                }
                if (!response.ok) {
                    throw new Error('获取历史记录失败');
                }
                return response.json();
            })
    ))
    .then(results => {
        // 合并所有历史记录并按时间排序
        const allHistory = results.flat().sort((a, b) => 
            new Date(b.Submit_Time) - new Date(a.Submit_Time)
        );

        const historyContent = document.getElementById('historyContent');
        if (!allHistory || allHistory.length === 0) {
            historyContent.innerHTML = '<p class="text-center text-muted my-4">暂无修改历史</p>';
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
            const creatorName = item.Submit_User_ID === 0 ? 
                '<span class="ai-badge">AI</span>' : 
                (item.UserName || '未知用户');
            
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
    .catch(error => {
        console.error('Error fetching history:', error);
        document.getElementById('historyContent').innerHTML = 
            `<p class="text-center text-danger my-4">${error.message}</p>`;
    });
};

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
      document.getElementById("customer-gender").textContent = orderData.customer_gender || "-";
      document.getElementById("customer-id").textContent = orderData.customer_id || "-";
      
      // 添加身高和体重信息
      document.getElementById("customer-height").textContent = orderData.height ? `${orderData.height} cm` : "-";
      document.getElementById("customer-weight").textContent = orderData.weight ? `${orderData.weight} kg` : "-";
      
      // 处理生日和年龄
      let age = "-";
      let formattedBirthday = "-";

      const idCard = orderData?.customer_id;
      
      if (orderData.customer_birthday) {
        // 直接使用生日字段
        const birthDate = new Date(orderData.customer_birthday);
        
        // 处理时区问题，加上8小时调整为北京时间
        birthDate.setHours(birthDate.getHours() + 8);
        
        formattedBirthday = birthDate.getFullYear() + '-' + 
                           String(birthDate.getMonth() + 1).padStart(2, '0') + '-' + 
                           String(birthDate.getDate()).padStart(2, '0');
        
        // 计算年龄
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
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
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          calculatedAge--;
        }
        age = calculatedAge.toString();
      }
      
      document.getElementById("customer-birthday").textContent = formattedBirthday;
      document.getElementById("customer-age").textContent = age;

      // 格式化订单时间为北京时间
      const orderTime = new Date(orderData.Order_Time);
      const formattedTime = orderTime.getFullYear() + '-' + 
                         String(orderTime.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(orderTime.getDate()).padStart(2, '0') + ' ' + 
                         String(orderTime.getHours()).padStart(2, '0') + ':' + 
                         String(orderTime.getMinutes()).padStart(2, '0') + ':' + 
                         String(orderTime.getSeconds()).padStart(2, '0');
      document.getElementById("order-time").textContent = formattedTime;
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
      checkinLink.href = `/statistics/checkin-record?phone=${orderData.customer_phone}`;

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
          alert("无法获取建议内容，请先为该订单分配管理模块");
        });
    })
    .catch((error) => {
      console.error("Error fetching order details:", error);
      alert("无法获取订单详情");
    });

  // 存储AI生成的建议内容
  let aiGeneratedAdvice = {};

  // 生成AI建议
  window.generateAIAdvice = async function() {
    const orderId = document.getElementById('order-id').value;
    if (!orderId) {
        showToast('无法获取订单ID');
        return;
    }

    // 检查是否有现有内容并提示用户
    const hasExistingContent = Array.from(document.querySelectorAll('textarea[id^="advice-text-"]'))
        .some(textarea => textarea.value.trim() !== '');

    if (hasExistingContent) {
        if (!confirm('当前已有建议内容，是否使用新生成的AI建议替换？')) {
            return;
        }
    }

    try {
        showLoading();
        const response = await fetch(`/api/advice-generator/generate/${orderId}`, {
            method: 'GET'
        });
        
        if (!response.ok) {
            throw new Error('生成建议失败');
        }

        const result = await response.json();
        
        if (result.code === 200 && result.data) {
            // 更新建议内容并存储AI生成的内容
            result.data.forEach(advice => {
                const textarea = document.getElementById(`advice-text-${advice.adviceID}`);
                if (textarea) {
                    textarea.value = advice.adviceText;
                    // 存储AI生成的内容
                    aiGeneratedAdvice[advice.adviceID] = advice.adviceText;
                }
            });
            showToast('AI建议生成成功');
        } else {
            throw new Error(result.message || '生成建议失败');
        }
    } catch (error) {
        console.error('Error generating AI advice:', error);
        showToast(error.message);
    } finally {
        hideLoading();
    }
  };

  // 修改表单提交事件处理
  document.getElementById("edit-advice-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const adviceInputs = document.querySelectorAll('[name^="advice-text-"]');
    const adviceData = [];

    adviceInputs.forEach((input) => {
        const adviceId = input.id.split("-").pop();
        const currentText = input.value.trim();
        const aiGeneratedText = aiGeneratedAdvice[adviceId] || '';

        // 只有当当前内容与AI生成的内容不同时，才添加到更新列表
        if (currentText !== aiGeneratedText) {
            adviceData.push({
                adviceId,
                adviceText: currentText,
                submitUserId: userId
            });
        }
    });

    // 如果没有需要更新的内容，直接返回上一页
    if (adviceData.length === 0) {
        showToast("保存成功");
        setTimeout(() => {
            window.history.back();
        }, 3000);
        return;
    }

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
            if (!response.ok) {
                if (response.status === 401) {
                    // 会话已过期，不显示成功提示
                    // 401错误会被session-check.js拦截并显示登录框
                    throw new Error("会话已过期，请重新登录");
                }
                return response.json().then(data => {
                    throw new Error(data.message || "更新失败");
                });
            }
            return response.json();
        })
        .then((data) => {
            showToast("提交成功");
            setTimeout(() => {
                window.history.back();
            }, 3000);
        })
        .catch((error) => {
            console.error("Error updating advice:", error);
            // 只有在非401错误时才显示错误提示
            if (!error.message.includes("会话已过期")) {
                showToast(error.message || "无法更新建议内容");
            }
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
              throw new Error("会话已过期，请重新登录");
            }
            return response.json().then(data => {
              throw new Error(data.message || "添加打卡目标失败");
            });
          }
          return response.json();
        })
        .then((data) => {
          showToast("添加打卡目标成功");
          // 关闭模态框
          const modal = bootstrap.Modal.getInstance(
            document.getElementById("checkinGoalModal")
          );
          modal.hide();
          // 刷新打卡目标列表
          fetchCheckinGoalsByPhone(phone);
        })
        .catch((error) => {
          console.error("Error adding checkin goal:", error);
          // 只有在非401错误时才显示错误提示
          if (!error.message.includes("会话已过期")) {
            showToast(error.message || "无法添加打卡目标");
          }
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
