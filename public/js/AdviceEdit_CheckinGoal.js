function fetchCheckinGoalsByPhone(phone) {
    fetch(`/api/checkin-goal/byphone?phone=${phone}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(checkinGoals => {
            const tbody = document.getElementById('checkin-goals-table-body');
            console.log(checkinGoals)
            tbody.innerHTML = ''; // 清空表格

            checkinGoals.forEach(goal => {
                const row = document.createElement('tr');

                const idCell = document.createElement('td');
                idCell.textContent = goal.id;
                row.appendChild(idCell);

                const typeCell = document.createElement('td');
                typeCell.textContent = goal.checkinTypeName; // 打卡类型的名称
                row.appendChild(typeCell);

                const quantityCell = document.createElement('td');
                quantityCell.textContent = goal.quantity;
                row.appendChild(quantityCell);

                const unitCell = document.createElement('td');
                unitCell.textContent = goal.unitName; // 单位的名称
                row.appendChild(unitCell);

                const intervalCell = document.createElement('td');
                intervalCell.textContent = goal.intervalName; // 间隔的名称
                row.appendChild(intervalCell);

                const actionCell = document.createElement('td');
                const editButton = document.createElement('button');
                editButton.className = 'btn btn-warning btn-sm';
                editButton.textContent = '编辑';
                editButton.onclick = () => editCheckinGoal(goal.id);
                actionCell.appendChild(editButton);

                const deleteButton = document.createElement('button');
                deleteButton.className = 'btn btn-danger btn-sm';
                deleteButton.textContent = '删除';
                deleteButton.onclick = () => deleteCheckinGoal(goal.id);
                actionCell.appendChild(deleteButton);

                row.appendChild(actionCell);
                tbody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error fetching checkin goals:', error);
            alert('无法获取打卡目标');
        });
}

function editCheckinGoal(id) {
    fetch(`/api/checkin-goal/${id}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(goal => {
        // 填充编辑表单
        document.getElementById('edit-checkin-goal-id').value = goal.id;
        document.getElementById('edit-checkin-type-select').value = goal.checkinTypeId;
        document.getElementById('edit-quantity-input').value = goal.quantity;
        document.getElementById('edit-unit-select').value = goal.unitId;
        document.getElementById('edit-interval-select').value = goal.intervalId;

        // 显示编辑模态框
        $('#editCheckinGoalModal').modal('show');
    })
    .catch(error => {
        console.error('Error fetching checkin goal:', error);
        alert('无法获取打卡目标');
    });
}

function deleteCheckinGoal(id) {
    if (confirm('确定要删除这个打卡目标吗？')) {
        fetch(`/api/checkin-goal/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            if (response.status === 200) {
                showToast("打卡目标删除成功");
                // 刷新打卡目标表格
                const phone = document.getElementById('customer-phone').textContent;
                fetchCheckinGoalsByPhone(phone);
            } else {
                console.error('Error deleting checkin goal:', response.status);
                alert('无法删除打卡目标');
            }
        })
        .catch(error => {
            console.error('Error deleting checkin goal:', error);
            alert('无法删除打卡目标');
        });
    }
}

function fetchDropdownData() {
    Promise.all([
        fetch('/api/checkin-type'),
        fetch('/api/checkin-unit'),
        fetch('/api/checkin-interval')
    ])
    .then(responses => Promise.all(responses.map(response => response.json())))
    .then(data => {
        const [checkinTypes, units, intervals] = data;

        const checkinTypeSelect = document.getElementById('edit-checkin-type-select');
        checkinTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = type.name;
            checkinTypeSelect.appendChild(option);
        });

        const unitSelect = document.getElementById('edit-unit-select');
        units.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit.id;
            option.textContent = unit.name;
            unitSelect.appendChild(option);
        });

        const intervalSelect = document.getElementById('edit-interval-select');
        intervals.forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.id;
            option.textContent = interval.name;
            intervalSelect.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error fetching dropdown data:', error);
        alert('无法获取下拉数据');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchDropdownData();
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

    // 获取 Checkin_Goal 并填充到表格中
    fetchCheckinGoalsByPhone(data.customer_phone);
        })
        .catch(error => {
            console.error('Error fetching order details:', error);
            alert('无法获取订单详情');
        });

    // 处理编辑打卡目标表单提交事件
    document.getElementById('edit-checkin-goal-form').addEventListener('submit', (event) => {
        event.preventDefault();

        const id = document.getElementById('edit-checkin-goal-id').value;
        const checkinTypeId = document.getElementById('edit-checkin-type-select').value;
        const quantity = document.getElementById('edit-quantity-input').value;
        const unitId = document.getElementById('edit-unit-select').value;
        const intervalId = document.getElementById('edit-interval-select').value;

        fetch(`/api/checkin-goal/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ phone: document.getElementById('customer-phone').textContent, checkinTypeId, quantity, unitId, intervalId })
        })
        .then(response => {
            if (response.status === 200) {
                showToast("打卡目标更新成功");
                // 刷新打卡目标表格
                const phone = document.getElementById('customer-phone').textContent;
                fetchCheckinGoalsByPhone(phone);
                // 关闭模态框
                $('#editCheckinGoalModal').modal('hide');
            } else {
                console.error('Error updating checkin goal:', response.status);
                alert('无法更新打卡目标');
            }
        })
        .catch(error => {
            console.error('Error updating checkin goal:', error);
            alert('无法更新打卡目标');
        });
    });
});
