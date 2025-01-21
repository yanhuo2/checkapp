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
                idCell.textContent = goal.ID;
                row.appendChild(idCell);

                const typeCell = document.createElement('td');
                typeCell.textContent = goal.Checkin_Type_Name;
                row.appendChild(typeCell);

                const operatorCell = document.createElement('td');
                operatorCell.textContent = goal.comparison_operator;
                row.appendChild(operatorCell);

                const quantityCell = document.createElement('td');
                quantityCell.textContent = goal.Quantity;
                row.appendChild(quantityCell);

                const requiredCell = document.createElement('td');
                requiredCell.textContent = goal.is_quantity_required ? '数量必填' : '数量非必填';
                row.appendChild(requiredCell);

                const unitCell = document.createElement('td');
                unitCell.textContent = goal.Unit_Name;
                row.appendChild(unitCell);

                const intervalCell = document.createElement('td');
                intervalCell.textContent = goal.Interval_Name;
                row.appendChild(intervalCell);

                const actionCell = document.createElement('td');
                actionCell.className = 'goal-actions';

                const editButton = document.createElement('button');
                editButton.className = 'btn btn-action btn-edit-goal';
                const editIcon = document.createElement('i');
                editIcon.className = 'fas fa-edit';
                const editText = document.createElement('span');
                editText.textContent = '编辑';
                editButton.appendChild(editIcon);
                editButton.appendChild(editText);
                editButton.onclick = () => editCheckinGoal(goal.ID);

                const deleteButton = document.createElement('button');
                deleteButton.className = 'btn btn-action btn-delete-goal';
                const deleteIcon = document.createElement('i');
                deleteIcon.className = 'fas fa-trash-alt';
                const deleteText = document.createElement('span');
                deleteText.textContent = '删除';
                deleteButton.appendChild(deleteIcon);
                deleteButton.appendChild(deleteText);
                deleteButton.onclick = () => deleteCheckinGoal(goal.ID);

                actionCell.appendChild(editButton);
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
        document.getElementById('edit-checkin-goal-id').value = goal.ID;
        document.getElementById('edit-checkin-type-select').value = goal.Checkin_Type_ID;
        document.getElementById('edit-comparison-operator-select').value = goal.comparison_operator;
        document.getElementById('edit-quantity-input').value = goal.Quantity;
        document.getElementById('edit-unit-select').value = goal.Unit_ID;
        document.getElementById('edit-interval-select').value = goal.Interval_ID;
        document.getElementById('edit-is-quantity-required').value = goal.is_quantity_required ? 'true' : 'false';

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

        // 填充添加表单的下拉框
        const addCheckinTypeSelect = document.getElementById('checkin-type-select');
        addCheckinTypeSelect.innerHTML = ''; // 清空现有选项
        checkinTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = type.name;
            addCheckinTypeSelect.appendChild(option);
        });

        const addUnitSelect = document.getElementById('unit-select');
        addUnitSelect.innerHTML = ''; // 清空现有选项
        units.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit.id;
            option.textContent = unit.name;
            addUnitSelect.appendChild(option);
        });

        const addIntervalSelect = document.getElementById('interval-select');
        addIntervalSelect.innerHTML = ''; // 清空现有选项
        intervals.forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.id;
            option.textContent = interval.name;
            addIntervalSelect.appendChild(option);
        });

        // 填充编辑表单的下拉框
        const editCheckinTypeSelect = document.getElementById('edit-checkin-type-select');
        editCheckinTypeSelect.innerHTML = ''; // 清空现有选项
        checkinTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = type.name;
            editCheckinTypeSelect.appendChild(option);
        });

        const editUnitSelect = document.getElementById('edit-unit-select');
        editUnitSelect.innerHTML = ''; // 清空现有选项
        units.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit.id;
            option.textContent = unit.name;
            editUnitSelect.appendChild(option);
        });

        const editIntervalSelect = document.getElementById('edit-interval-select');
        editIntervalSelect.innerHTML = ''; // 清空现有选项
        intervals.forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.id;
            option.textContent = interval.name;
            editIntervalSelect.appendChild(option);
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

    // 移除已有的事件监听器
    const editForm = document.getElementById('edit-checkin-goal-form');
    const addButton = document.getElementById('add-checkin-goal-button');
    
    // 克隆并替换编辑表单，以移除所有事件监听器
    const newEditForm = editForm.cloneNode(true);
    editForm.parentNode.replaceChild(newEditForm, editForm);

    // 克隆并替换添加按钮，以移除所有事件监听器
    const newAddButton = addButton.cloneNode(true);
    addButton.parentNode.replaceChild(newAddButton, addButton);

    // 处理编辑打卡目标表单提交事件
    newEditForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const id = document.getElementById('edit-checkin-goal-id').value;
        const checkinTypeId = document.getElementById('edit-checkin-type-select').value;
        const comparisonOperator = document.getElementById('edit-comparison-operator-select').value;
        const quantity = document.getElementById('edit-quantity-input').value;
        const unitId = document.getElementById('edit-unit-select').value;
        const intervalId = document.getElementById('edit-interval-select').value;
        const isQuantityRequired = document.getElementById('edit-is-quantity-required').value === 'true';

        fetch(`/api/checkin-goal/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                phone: document.getElementById('customer-phone').textContent, 
                checkinTypeId, 
                comparisonOperator,
                quantity, 
                unitId, 
                intervalId,
                isQuantityRequired
            })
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

    // 处理添加打卡目标按钮点击事件
    newAddButton.addEventListener('click', () => {
        const phone = document.getElementById('customer-phone').textContent;
        const checkinTypeId = document.getElementById('checkin-type-select').value;
        const comparisonOperator = document.getElementById('comparison-operator-select').value;
        const quantity = document.getElementById('quantity-input').value;
        const unitId = document.getElementById('unit-select').value;
        const intervalId = document.getElementById('interval-select').value;
        const isQuantityRequired = document.getElementById('is-quantity-required').value === 'true';

        if (!phone || !checkinTypeId || !quantity || !unitId || !intervalId) {
            alert('请填写所有必填字段');
            return;
        }

        fetch('/api/checkin-goal', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                phone, 
                checkinTypeId, 
                comparisonOperator,
                quantity, 
                unitId, 
                intervalId,
                isQuantityRequired
            })
        })
        .then(response => {
            if (response.status === 201) {
                showToast("打卡目标添加成功");
                // 清空输入框
                document.getElementById('quantity-input').value = '';
                // 刷新打卡目标表格
                fetchCheckinGoalsByPhone(phone);
            } else {
                console.error('Error creating checkin goal:', response.status);
                alert('无法添加打卡目标');
            }
        })
        .catch(error => {
            console.error('Error creating checkin goal:', error);
            alert('无法添加打卡目标');
        });
    });
});
