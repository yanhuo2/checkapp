document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('userForm');
    const messageDiv = document.getElementById('message');
    const usersTableBody = document.getElementById('usersTable').getElementsByTagName('tbody')[0];

    const groupIdSelect = document.getElementById('groupId');
    const departmentIdSelect = document.getElementById('departmentId');
    const sectionIdSelect = document.getElementById('sectionId');
    const positionIdSelect = document.getElementById('positionId');

    // 加载组数据
    function loadGroups() {
        fetch('/api/groups')
            .then(response => response.json())
            .then(data => {
                data.forEach(group => {
                    const option = document.createElement('option');
                    option.value = group.id;
                    option.textContent = group.name;
                    groupIdSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error('Error loading groups:', error);
            });
    }

    // 加载部门数据
    function loadDepartments() {
        fetch('/api/department')
            .then(response => response.json())
            .then(data => {
                data.forEach(department => {
                    const option = document.createElement('option');
                    option.value = department.id;
                    option.textContent = department.name;
                    departmentIdSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error('Error loading departments:', error);
            });
    }

    // 加载部门数据
    function loadSections() {
        fetch('/api/section')
            .then(response => response.json())
            .then(data => {
                data.forEach(section => {
                    const option = document.createElement('option');
                    option.value = section.id;
                    option.textContent = section.name;
                    sectionIdSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error('Error loading sections:', error);
            });
    }

    // 加载职位数据
    function loadPositions() {
        fetch('/api/position')
            .then(response => response.json())
            .then(data => {
                data.forEach(position => {
                    const option = document.createElement('option');
                    option.value = position.id;
                    option.textContent = position.name;
                    positionIdSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error('Error loading positions:', error);
            });
    }

    // 加载用户数据
    function loadUsers() {
        fetch('/api/users')
            .then(response => response.json())
            .then(data => {
                usersTableBody.innerHTML = ''; // 清空表格
                data.forEach(user => {
                    const row = usersTableBody.insertRow();
                    row.insertCell(0).textContent = user.ID;
                    row.insertCell(1).textContent = user.Name;
                    row.insertCell(2).textContent = user.Phone;
row.insertCell(3).textContent = user.GroupName;
row.insertCell(4).textContent = user.DepartmentName;
row.insertCell(5).textContent = user.SectionName;
row.insertCell(6).textContent = user.PositionName;

// 显示状态
const statusCell = document.createElement('td');
statusCell.textContent = user.Enable === 1 ? '启用' : '禁用';
row.insertCell(7).appendChild(statusCell);

// 编辑按钮
const editButton = document.createElement('button');
editButton.className = 'btn btn-warning btn-sm mx-1';
editButton.textContent = '编辑';
editButton.onclick = () => editUser(user.ID);
row.insertCell(8).appendChild(editButton);

// 启用/禁用按钮
const toggleButton = document.createElement('button');
toggleButton.className = 'btn btn-' + (user.Enable === 1 ? 'danger' : 'success') + ' btn-sm';
toggleButton.textContent = user.Enable === 1 ? '禁用' : '启用';
toggleButton.onclick = () => {
  toggleEnable(user.ID, user.Enable).catch(error => {
    console.error('Error toggling user enable status:', error);
    messageDiv.style.color = 'red';
    messageDiv.textContent = '禁用用户时发生错误，请稍后再试。';
  });
};
row.insertCell(8).appendChild(toggleButton);
                });
            })
            .catch(error => {
                console.error('Error loading users:', error);
            });
    }

    // 提交表单时添加用户
    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const password = document.getElementById('password').value;
        const groupId = document.getElementById('groupId').value;
        const departmentId = document.getElementById('departmentId').value;
        const sectionId = document.getElementById('sectionId').value;
        const positionId = document.getElementById('positionId').value;

        fetch('/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                phone: phone,
                password: password,
                groupId: groupId,
                departmentId: departmentId,
                sectionId: sectionId,
                positionId: positionId
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.id) {
                messageDiv.style.color = 'green';
                messageDiv.textContent = '用户添加成功!';
                loadUsers(); // 刷新用户列表
            } else {
                messageDiv.style.color = 'red';
                messageDiv.textContent = '用户添加失败，请重试。';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            messageDiv.style.color = 'red';
            messageDiv.textContent = '发生错误，请稍后再试。';
        });
    });

    // 编辑用户
    function editUser(userId) {
        // 这里可以实现编辑用户的功能，例如弹出一个模态框让用户输入新的信息
        alert(`编辑用户 ID: ${userId}`);
    }

    // 禁用用户
function toggleEnable(userId, currentEnable) {
  const url = `/api/users/${userId}/${currentEnable === 1 ? 'disable' : 'enable'}`;
  return fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    if (data.id) {
      messageDiv.style.color = 'green';
      messageDiv.textContent = `用户 ${currentEnable === 1 ? '禁用' : '启用'} 成功!`;
      loadUsers(); // 刷新用户列表
    } else {
      messageDiv.style.color = 'red';
      messageDiv.textContent = `用户 ${currentEnable === 1 ? '禁用' : '启用'} 失败，请重试。`;
    }
  })
  .catch(error => {
    console.error('Error:', error);
    messageDiv.style.color = 'red';
    messageDiv.textContent = '发生错误，请稍后再试。';
  });
}

    // 初始化时加载数据
    loadGroups();
    loadDepartments();
    loadSections();
    loadPositions();
    loadUsers();
});
