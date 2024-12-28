function showToast(message) {
    const toastElement = document.getElementById('liveToast');
    const toastBody = toastElement.querySelector('.toast-body');
    toastBody.textContent = message;
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    setTimeout(() => {
        toast.hide();
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
    const url = new URL(window.location.href);
    const orderId = url.pathname.split('/').pop();

    if (!orderId) {
        alert('无效的 OrderID');
        window.location.href = '/AdviceList.html';
        return;
    }

    document.getElementById('order-id').value = orderId;
    document.getElementById('order-id-display').textContent = orderId;

    // 获取订单详情并填充到页面中
    fetch(`/api/orders/${orderId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            console.log(data)
            // 填充客户信息
            document.getElementById('customer-name').textContent = data.customer_name;
            document.getElementById('customer-phone').textContent = data.customer_phone;
            // 假设性别字段对应年龄（如果需要年龄，可能需要从数据库中获取更详细的信息）
            document.getElementById('customer-age').textContent = data.customer_gender;
            document.getElementById('customer-orderid').textContent = data.Order_Code;

            // 填充订单信息
            document.getElementById('order-time').textContent = data.Order_Time;

            // 获取建议内容并填充到表单中
            fetch(`/api/advice/byOrderID/${orderId}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(data => {
                    const container = document.getElementById('advice-inputs-container');
                    container.innerHTML = ''; // 清空容器

                    data.forEach(advice => {
                        const div = document.createElement('div');
                        div.className = 'mb-3';

                        const label = document.createElement('label');
                        label.className = 'form-label';
                        label.textContent = advice.adviceTypeName;
                        label.setAttribute('for', `advice-text-${advice.id}`);

                        const textarea = document.createElement('textarea');
                        textarea.className = 'form-control';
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
                .catch(error => {
                    console.error('Error fetching advice:', error);
                    alert('无法获取建议内容');
                });

            // 获取 Checkin_Goal 并填充到表格中
            fetch(`/api/checkin-goal/?phone=${data.customer_phone}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(checkinGoals => {
                    const tbody = document.getElementById('checkin-goals-table-body');
                    tbody.innerHTML = ''; // 清空表格

                    checkinGoals.forEach(goal => {
                        const row = document.createElement('tr');

                        const idCell = document.createElement('td');
                        idCell.textContent = goal.ID;
                        row.appendChild(idCell);

                        const typeCell = document.createElement('td');
                        typeCell.textContent = goal.Checkin_Type_ID; // 假设这是打卡类型的名称
                        row.appendChild(typeCell);

                        const quantityCell = document.createElement('td');
                        quantityCell.textContent = goal.Quantity;
                        row.appendChild(quantityCell);

                        const unitCell = document.createElement('td');
                        unitCell.textContent = goal.Unit_ID; // 假设这是单位的名称
                        row.appendChild(unitCell);

                        const intervalCell = document.createElement('td');
                        intervalCell.textContent = goal.Interval_ID; // 假设这是间隔的名称
                        row.appendChild(intervalCell);

                        const actionCell = document.createElement('td');
                        const editButton = document.createElement('button');
                        editButton.className = 'btn btn-warning btn-sm';
                        editButton.textContent = '编辑';
                        actionCell.appendChild(editButton);

                        const deleteButton = document.createElement('button');
                        deleteButton.className = 'btn btn-danger btn-sm';
                        deleteButton.textContent = '删除';
                        actionCell.appendChild(deleteButton);

                        row.appendChild(actionCell);
                        tbody.appendChild(row);
                    });
                })
                .catch(error => {
                    console.error('Error fetching checkin goals:', error);
                    alert('无法获取打卡目标');
                });
        })
        .catch(error => {
            console.error('Error fetching order details:', error);
            alert('无法获取订单详情');
        });

    // 处理表单提交事件
    document.getElementById('edit-advice-form').addEventListener('submit', (event) => {
        event.preventDefault();

        const adviceInputs = document.querySelectorAll('[name^="advice-text-"]');
        const adviceData = {};

        adviceInputs.forEach(input => {
            const adviceId = input.id.split('-').pop();
            adviceData[adviceId] = input.value;
        });

        console.log("正在发送更新请求，OrderID:", orderId);
        console.log("更新数据:", Object.entries(adviceData).map(([adviceId, adviceText]) => ({ adviceId, adviceText })));

        fetch(`/api/advice/UpdatebyOrderID/${orderId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(Object.entries(adviceData).map(([adviceId, adviceText]) => ({ adviceId, adviceText })))
        })
        .then(response => {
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
        .catch(error => {
            console.error('Error updating advice:', error);
            alert('无法更新建议内容');
        });
    });

// 动态加载打卡类型、打卡单位和间隔的选项
function loadOptions(selectId, apiUrl) {
    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            console.log(`Data fetched for ${selectId}:`, data); // 添加调试信息
            const select = document.getElementById(selectId);
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                select.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Error fetching options:', error);
            alert('无法获取选项');
        });
}

// 加载打卡类型选项
loadOptions('checkin-type-select', '/api/checkin-type');

// 加载打卡单位选项
loadOptions('unit-select', '/api/checkin-unit');

// 加载间隔选项
loadOptions('interval-select', '/api/checkin-interval');

// 处理添加打卡目标表单提交事件
document.getElementById('add-checkin-goal-button').addEventListener('click', (event) => {
    event.preventDefault();

    const phone = document.getElementById('customer-phone').textContent;
    const checkinTypeId = document.getElementById('checkin-type-select').value;
    const quantity = document.getElementById('quantity-input').value;
    const unitId = document.getElementById('unit-select').value;
    const intervalId = document.getElementById('interval-select').value;

    fetch('/api/checkin-goal', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ phone, checkinTypeId, quantity, unitId, intervalId })
    })
    .then(response => {
        if (response.status === 201) {
            showToast("打卡目标添加成功");
            // 刷新打卡目标表格
            fetch(`/api/checkin-goal/?phone=${phone}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(checkinGoals => {
                    const tbody = document.getElementById('checkin-goals-table-body');
                    tbody.innerHTML = ''; // 清空表格

                    checkinGoals.forEach(goal => {
                        const row = document.createElement('tr');

                        const idCell = document.createElement('td');
                        idCell.textContent = goal.ID;
                        row.appendChild(idCell);

                        const typeCell = document.createElement('td');
                        typeCell.textContent = goal.Checkin_Type_ID; // 假设这是打卡类型的名称
                        row.appendChild(typeCell);

                        const quantityCell = document.createElement('td');
                        quantityCell.textContent = goal.Quantity;
                        row.appendChild(quantityCell);

                        const unitCell = document.createElement('td');
                        unitCell.textContent = goal.Unit_ID; // 假设这是单位的名称
                        row.appendChild(unitCell);

                        const intervalCell = document.createElement('td');
                        intervalCell.textContent = goal.Interval_ID; // 假设这是间隔的名称
                        row.appendChild(intervalCell);

                        const actionCell = document.createElement('td');
                        const editButton = document.createElement('button');
                        editButton.className = 'btn btn-warning btn-sm';
                        editButton.textContent = '编辑';
                        actionCell.appendChild(editButton);

                        const deleteButton = document.createElement('button');
                        deleteButton.className = 'btn btn-danger btn-sm';
                        deleteButton.textContent = '删除';
                        actionCell.appendChild(deleteButton);

                        row.appendChild(actionCell);
                        tbody.appendChild(row);
                    });
                })
                .catch(error => {
                    console.error('Error fetching checkin goals:', error);
                    alert('无法获取打卡目标');
                });
        } else {
            console.error('Error adding checkin goal:', response.status);
            alert('无法添加打卡目标');
        }
    })
    .catch(error => {
        console.error('Error adding checkin goal:', error);
        alert('无法添加打卡目标');
    });
});
});
