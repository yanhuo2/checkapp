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
            console.log('Fetched checkin goals:', JSON.stringify(checkinGoals, null, 2));
            tbody.innerHTML = ''; // 清空表格

            checkinGoals.forEach(goal => {
                console.log('Processing goal:', goal);
                const row = document.createElement('tr');

                // ID
                const idCell = document.createElement('td');
                idCell.textContent = goal.ID;
                row.appendChild(idCell);

                // 打卡类型
                const typeCell = document.createElement('td');
                typeCell.textContent = goal.checkinType?.name || goal.Checkin_Type_Name || '-';
                row.appendChild(typeCell);

                // 比较运算符
                const operatorCell = document.createElement('td');
                operatorCell.textContent = goal.comparisonOperator || goal.comparison_operator || '>=';
                row.appendChild(operatorCell);

                // 数量
                const quantityCell = document.createElement('td');
                quantityCell.textContent = goal.quantity || goal.Quantity || '-';
                row.appendChild(quantityCell);

                // 数量是否必填
                const requiredCell = document.createElement('td');
                const isRequired = goal.isQuantityRequired ?? goal.is_quantity_required;
                requiredCell.textContent = isRequired ? '数量必填' : '数量非必填';
                row.appendChild(requiredCell);

                // 单位
                const unitCell = document.createElement('td');
                const unitName = goal.checkinUnit?.name || goal.unit?.name || goal.Unit_Name || goal.unit_name;
                console.log('Unit data:', {
                    checkinUnit: goal.checkinUnit,
                    unit: goal.unit,
                    Unit_Name: goal.Unit_Name,
                    unit_name: goal.unit_name
                });
                unitCell.textContent = unitName || '-';
                row.appendChild(unitCell);

                // 间隔
                const intervalCell = document.createElement('td');
                const intervalName = goal.checkinInterval?.name || goal.interval?.name || goal.Interval_Name || goal.interval_name;
                console.log('Interval data:', {
                    checkinInterval: goal.checkinInterval,
                    interval: goal.interval,
                    Interval_Name: goal.Interval_Name,
                    interval_name: goal.interval_name
                });
                intervalCell.textContent = intervalName || '-';
                row.appendChild(intervalCell);

                // 操作按钮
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
            showMessage({
                message: '无法获取打卡目标，请重试',
                type: 'error'
            });
        });
}

function editCheckinGoal(id) {
    console.log('Editing checkin goal with ID:', id);
    
    // 先获取打卡目标数据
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
        console.log('Fetched goal data:', goal);
        
        // 加载所有下拉选项数据
        return Promise.all([
            fetch('/api/checkin-type'),
            fetch('/api/checkin-unit'),
            fetch('/api/checkin-interval'),
            Promise.resolve(goal)
        ]);
    })
    .then(([typeResponse, unitResponse, intervalResponse, goal]) => 
        Promise.all([
            typeResponse.json(),
            unitResponse.json(),
            intervalResponse.json(),
            Promise.resolve(goal)
        ])
    )
    .then(([checkinTypes, units, intervals, goal]) => {
        console.log('Loaded all data:', {
            checkinTypes,
            units,
            intervals,
            goal
        });

        // 填充编辑表单的下拉框
        const editCheckinTypeSelect = document.getElementById('edit-checkin-type-select');
        const editUnitSelect = document.getElementById('edit-unit-select');
        const editIntervalSelect = document.getElementById('edit-interval-select');

        // 清空现有选项
        editCheckinTypeSelect.innerHTML = '<option value="">请选择打卡类型</option>';
        editUnitSelect.innerHTML = '<option value="">请选择单位</option>';
        editIntervalSelect.innerHTML = '<option value="">请选择间隔</option>';

        // 填充打卡类型选项
        checkinTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.ID;
            option.textContent = type.name;
            editCheckinTypeSelect.appendChild(option);
        });

        // 填充单位选项
        units.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit.ID;
            option.textContent = unit.name;
            editUnitSelect.appendChild(option);
        });

        // 填充间隔选项
        intervals.forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.ID;
            option.textContent = interval.name;
            editIntervalSelect.appendChild(option);
        });

        // 填充表单值
        const editForm = {
            id: document.getElementById('edit-checkin-goal-id'),
            type: document.getElementById('edit-checkin-type-select'),
            operator: document.getElementById('edit-comparison-operator-select'),
            quantity: document.getElementById('edit-quantity-input'),
            unit: document.getElementById('edit-unit-select'),
            interval: document.getElementById('edit-interval-select'),
            required: document.getElementById('edit-is-quantity-required')
        };

        try {
            // 设置表单值
            editForm.id.value = goal.ID;
            editForm.type.value = goal.checkinType?.ID || goal.checkinTypeId;
            editForm.operator.value = goal.comparisonOperator || '>=';
            editForm.quantity.value = goal.quantity;
            editForm.unit.value = goal.unit?.ID || goal.unitId;
            editForm.interval.value = goal.interval?.ID || goal.intervalId;
            editForm.required.value = goal.isQuantityRequired ? 'true' : 'false';

            console.log('Original goal data:', goal);
            console.log('Form elements:', editForm);
            console.log('Set form values:', {
                id: editForm.id.value,
                type: editForm.type.value,
                operator: editForm.operator.value,
                quantity: editForm.quantity.value,
                unit: editForm.unit.value,
                interval: editForm.interval.value,
                required: editForm.required.value
            });

            // 验证选项值是否存在
            console.log('Available options:', {
                types: Array.from(editForm.type.options).map(opt => ({ value: opt.value, text: opt.text })),
                units: Array.from(editForm.unit.options).map(opt => ({ value: opt.value, text: opt.text })),
                intervals: Array.from(editForm.interval.options).map(opt => ({ value: opt.value, text: opt.text }))
            });

            // 显示编辑模态框
            $('#editCheckinGoalModal').modal('show');
        } catch (error) {
            console.error('Error setting form values:', error);
            showMessage({
                message: '设置表单数据时出错，请重试',
                type: 'error'
            });
        }
    })
    .catch(error => {
        console.error('Error in editCheckinGoal:', error);
        showMessage({
            message: '加载数据失败，请重试',
            type: 'error'
        });
    });
}

function deleteCheckinGoal(id) {
    if (!id) {
        showMessage({
            message: '无法获取打卡目标ID',
            type: 'error'
        });
        return;
    }

    if (confirm('确定要删除这个打卡目标吗？')) {
        fetch(`/api/checkin-goal/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(async response => {
            if (response.status === 200) {
                showMessage({
                    message: "打卡目标删除成功",
                    type: "success"
                });
                // 刷新打卡目标表格
                const phone = document.getElementById('customer-phone').textContent;
                fetchCheckinGoalsByPhone(phone);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || '删除失败');
            }
        })
        .catch(error => {
            console.error('Error deleting checkin goal:', error);
            showMessage({
                message: error.message || '无法删除打卡目标，请重试',
                type: 'error'
            });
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
        addCheckinTypeSelect.innerHTML = '<option value="">请选择打卡类型</option>'; // 清空现有选项
        checkinTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.ID;  // 使用 ID 而不是 id
            option.textContent = type.name;  // 使用 name 而不是 Name
            addCheckinTypeSelect.appendChild(option);
        });

        const addUnitSelect = document.getElementById('unit-select');
        addUnitSelect.innerHTML = '<option value="">请选择单位</option>'; // 清空现有选项
        units.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit.ID;  // 使用 ID 而不是 id
            option.textContent = unit.name;  // 使用 name 而不是 Name
            addUnitSelect.appendChild(option);
        });

        const addIntervalSelect = document.getElementById('interval-select');
        addIntervalSelect.innerHTML = '<option value="">请选择间隔</option>'; // 清空现有选项
        intervals.forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.ID;  // 使用 ID 而不是 id
            option.textContent = interval.name;  // 使用 name 而不是 Name
            addIntervalSelect.appendChild(option);
        });

        // 填充编辑表单的下拉框
        const editCheckinTypeSelect = document.getElementById('edit-checkin-type-select');
        editCheckinTypeSelect.innerHTML = '<option value="">请选择打卡类型</option>';
        checkinTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.ID;  // 使用 ID 而不是 id
            option.textContent = type.name;  // 使用 name 而不是 Name
            editCheckinTypeSelect.appendChild(option);
        });

        const editUnitSelect = document.getElementById('edit-unit-select');
        editUnitSelect.innerHTML = '<option value="">请选择单位</option>';
        units.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit.ID;  // 使用 ID 而不是 id
            option.textContent = unit.name;  // 使用 name 而不是 Name
            editUnitSelect.appendChild(option);
        });

        const editIntervalSelect = document.getElementById('edit-interval-select');
        editIntervalSelect.innerHTML = '<option value="">请选择间隔</option>';
        intervals.forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.ID;
            option.textContent = interval.name;
            editIntervalSelect.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error fetching dropdown data:', error);
        showMessage('获取下拉框数据失败，请刷新页面重试');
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

    // 编辑客户信息相关代码
    const editCustomerForm = document.getElementById('edit-customer-form');
    
    // 打开编辑客户信息模态框时填充数据
    $('#editCustomerModal').on('show.bs.modal', function() {
        // 获取客户ID（如果有的话）
        const customerId = document.getElementById('customer-id-hidden')?.value;
        
        // 填充表单数据
        document.getElementById('edit-customer-id-hidden').value = customerId;
        document.getElementById('edit-customer-phone-input').value = document.getElementById('customer-phone').textContent.trim();
        document.getElementById('edit-customer-idcard-input').value = document.getElementById('customer-id').textContent.trim();
        
        // 获取姓名、性别和生日
        const name = document.getElementById('customer-name').textContent.trim();
        const gender = document.getElementById('customer-gender').textContent.trim();
        let birthday = document.getElementById('customer-birthday').textContent.trim();
        
        // 处理ISO格式的生日日期，考虑UTC+8时区
        if (birthday && birthday.includes('T')) {
            const birthdayDate = new Date(birthday);
            // 调整为UTC+8时区
            birthdayDate.setHours(birthdayDate.getHours() + 8);
            // 格式化为YYYY-MM-DD
            const year = birthdayDate.getFullYear();
            const month = String(birthdayDate.getMonth() + 1).padStart(2, '0');
            const day = String(birthdayDate.getDate()).padStart(2, '0');
            birthday = `${year}-${month}-${day}`;
        }
        
        // 填充姓名、性别和生日字段
        document.getElementById('edit-customer-name-input').value = name !== '-' ? name : '';
        
        // 设置性别下拉框
        const genderSelect = document.getElementById('edit-customer-gender-input');
        if (gender === '男') {
            genderSelect.value = '男';
        } else if (gender === '女') {
            genderSelect.value = '女';
        } else {
            genderSelect.value = '';
        }
        
        // 设置生日
        document.getElementById('edit-customer-birthday-input').value = birthday !== '-' ? birthday : '';
        
        // 获取身高体重，移除单位
        let height = document.getElementById('customer-height').textContent.trim();
        let weight = document.getElementById('customer-weight').textContent.trim();
        
        // 移除单位（cm和kg）
        height = parseFloat(height ) ? height.replace(' cm', '') : '';
        weight = parseFloat(weight ) ? weight.replace(' kg', '') : '';
        
        document.getElementById('edit-customer-height-input').value = height;
        document.getElementById('edit-customer-weight-input').value = weight;

        debugger



    });
    
    // 提交编辑客户信息表单
    if (editCustomerForm) {
        editCustomerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }
            
            const formData = {
                oldCustomeId : document.getElementById('customer-id').textContent,
                oldCustomerPhone : document.getElementById('customer-phone').textContent,
                phone: document.getElementById('edit-customer-phone-input').value,
                customerId: document.getElementById('edit-customer-idcard-input').value,
                height: parseFloat(document.getElementById('edit-customer-height-input').value),
                weight: parseFloat(document.getElementById('edit-customer-weight-input').value),
                // 添加姓名、性别和生日字段
                name: document.getElementById('edit-customer-name-input').value,
                gender: document.getElementById('edit-customer-gender-input').value,
                birthday: document.getElementById('edit-customer-birthday-input').value
            };
            
            // 发送AJAX请求更新客户信息
            fetch('/api/customers/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('网络响应不正常');
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // 更新页面上的客户信息
                    document.getElementById('customer-phone').textContent = formData.phone;
                    document.getElementById('customer-id').textContent = formData.customerId;
                    document.getElementById('customer-height').textContent = parseFloat(formData.height )? formData.height + ' cm' : '-';
                    document.getElementById('customer-weight').textContent = parseFloat(formData.weight )? formData.weight + ' kg' : '-';
                    // 更新姓名、性别和生日
                    document.getElementById('customer-name').textContent = formData.name || '-';
                    document.getElementById('customer-gender').textContent = formData.gender || '-';
                    document.getElementById('customer-birthday').textContent = formData.birthday || '-';

      debugger

                    
                    // 如果有生日，计算并更新年龄
                    if (formData.birthday) {
                        const birthDate = new Date(formData.birthday);
                        const today = new Date();
                        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
                        const monthDiff = today.getMonth() - birthDate.getMonth();
                        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                            calculatedAge--;
                        }
                        document.getElementById('customer-age').textContent = calculatedAge.toString();
                    } else if (formData.customerId && formData.customerId.length === 18) {
                        // 如果没有生日但有身份证号，从身份证号更新生日和年龄
                        updateBirthdayAndAge(formData.customerId);
                    }
                    
                    // 关闭模态框
                    const modal = bootstrap.Modal.getInstance(document.getElementById('editCustomerModal'));
                    modal.hide();
                    
                    // 显示成功消息
                    showMessage({
                        message: '客户信息更新成功',
                        type: 'success'
                    });
                } else {
                    throw new Error(data.message || '更新失败');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showMessage({
                    message: '更新失败: ' + error.message,
                    type: 'error'
                });
            });
        });
    }

    // 处理编辑打卡目标表单提交事件
    newEditForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = {
            id: document.getElementById('edit-checkin-goal-id').value,
            phone: document.getElementById('customer-phone').textContent,
            checkinTypeId: parseInt(document.getElementById('edit-checkin-type-select').value, 10),
            comparisonOperator: document.getElementById('edit-comparison-operator-select').value,
            quantity: parseFloat(document.getElementById('edit-quantity-input').value),
            unitId: parseInt(document.getElementById('edit-unit-select').value, 10),
            intervalId: parseInt(document.getElementById('edit-interval-select').value, 10),
            isQuantityRequired: document.getElementById('edit-is-quantity-required').value === 'true'
        };

        console.log('Submitting form data:', formData);

        // 表单验证
        if (!formData.id) {
            showMessage({
                message: '无法获取打卡目标ID',
                type: 'error'
            });
            return;
        }

        if (!formData.checkinTypeId || isNaN(formData.checkinTypeId)) {
            showMessage({
                message: '请选择打卡类型',
                type: 'warning'
            });
            return;
        }

        if (!formData.quantity || isNaN(formData.quantity)) {
            showMessage({
                message: '请输入有效的数量',
                type: 'warning'
            });
            return;
        }

        if (!formData.unitId || isNaN(formData.unitId)) {
            showMessage({
                message: '请选择单位',
                type: 'warning'
            });
            return;
        }

        if (!formData.intervalId || isNaN(formData.intervalId)) {
            showMessage({
                message: '请选择间隔',
                type: 'warning'
            });
            return;
        }

        fetch(`/api/checkin-goal/${formData.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(async response => {
            if (response.status === 200) {
                showMessage({
                    message: "打卡目标更新成功",
                    type: "success"
                });
                // 刷新打卡目标表格
                fetchCheckinGoalsByPhone(formData.phone);
                // 关闭模态框
                $('#editCheckinGoalModal').modal('hide');
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || '更新失败');
            }
        })
        .catch(error => {
            console.error('Error updating checkin goal:', error);
            showMessage({
                message: error.message || '无法更新打卡目标，请重试',
                type: 'error'
            });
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

        // 表单验证
        if (!phone) {
            showMessage({
                message: '无法获取用户手机号',
                type: 'error'
            });
            return;
        }

        if (!checkinTypeId) {
            showMessage({
                message: '请选择打卡类型',
                type: 'warning'
            });
            return;
        }

        if (!quantity) {
            showMessage({
                message: '请输入数量',
                type: 'warning'
            });
            return;
        }

        if (!unitId) {
            showMessage({
                message: '请选择单位',
                type: 'warning'
            });
            return;
        }

        if (!intervalId) {
            showMessage({
                message: '请选择间隔',
                type: 'warning'
            });
            return;
        }

        // 发送请求
        fetch('/api/checkin-goal', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                phone, 
                checkinTypeId: parseInt(checkinTypeId, 10), 
                comparisonOperator: comparisonOperator || '>=',
                quantity: parseFloat(quantity), 
                unitId: parseInt(unitId, 10), 
                intervalId: parseInt(intervalId, 10),
                isQuantityRequired
            })
        })
        .then(async response => {
            if (response.status === 201) {
                showMessage({
                    message: "打卡目标添加成功",
                    type: "success"
                });
                // 清空输入框
                document.getElementById('quantity-input').value = '';
                // 重置选择框
                document.getElementById('checkin-type-select').value = '';
                document.getElementById('unit-select').value = '';
                document.getElementById('interval-select').value = '';
                // 刷新打卡目标表格
                fetchCheckinGoalsByPhone(phone);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || '添加失败');
            }
        })
        .catch(error => {
            console.error('Error creating checkin goal:', error);
            showMessage({
                message: error.message || '无法添加打卡目标，请重试',
                type: 'error'
            });
        });
    });
});


// 添加一个更新生日和年龄的函数
function updateBirthdayAndAge(idCard) {

    console.log(idCard,'idCard')

  let age = "-";
  let formattedBirthday = "-";
  
  if (idCard && idCard.length === 18) {
    // 从身份证号提取生日 (第7-14位)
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
}

