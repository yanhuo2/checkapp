document.addEventListener("DOMContentLoaded", function () {
  // 编辑状态标志
  let isEditing = true;
  const positionId = $('#session-data').data('position-id');
  const userId = $('#session-data').data('user-id');


  const form = document.getElementById("userForm");
  const messageDiv = document.getElementById("message");
  const usersTableBody = document
    .getElementById("usersTable")
    .getElementsByTagName("tbody")[0];
  const addUserModal = new bootstrap.Modal(document.getElementById('addUserModal'));
  const editUserModal = new bootstrap.Modal(document.getElementById('editUserModal'));
  
  // 重置表单
  function resetForm() {
    form.reset();
    document.getElementById("submitButton").textContent = "提交";
    isEditing = false;
    currentUserId = null;
  }

  // 监听模态框隐藏事件
  document.getElementById('addUserModal').addEventListener('hidden.bs.modal', function () {
    resetForm();
  });

  const groupIdSelect = document.getElementById("groupId");
  const departmentIdSelect = document.getElementById("departmentId");
  const campusIdSelect = document.getElementById("campusId");
  const positionIdSelect = document.getElementById("positionId");

  // 当前登录是否为超级管理员账号
  let isAdmin = null;

  // 用户列表
  let users = []

  // 当前用户id
  let currentUserId = null

  // 加载组数据
  function loadGroups(selectElement) {
    return fetch("/api/groups")
      .then((response) => response.json())
      .then((data) => {
        data.forEach((group) => {
          const option = document.createElement("option");
          option.value = group.id;
          option.textContent = group.name;
          selectElement.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading groups:", error);
      });
  }

  // 加载部门数据
  function loadDepartments(selectElement) {
    return fetch("/api/department")
      .then((response) => response.json())
      .then((data) => {
        data.forEach((department) => {
          const option = document.createElement("option");
          option.value = department.id;
          option.textContent = department.name;
          selectElement.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading departments:", error);
      });
  }

  // 加载院区数据
  function loadCampus(selectElement) {
    return fetch("/api/campus")
      .then((response) => response.json())
      .then((data) => {
        data.forEach((campus) => {
          const option = document.createElement("option");
          option.value = campus.id;
          option.textContent = campus.name;
          selectElement.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading campus:", error);
      });
  }

  function getAdmin(positionList, key = "id") {
    if (isAdmin) return positionList;
    return positionList.filter((item) => item[key] !== 1);
  }

  // 加载职位数据
  function loadPositions(selectElement) {
    return fetch("/api/position")
      .then((response) => response.json())
      .then((data) => {
        const posList = getAdmin(data);
        posList.forEach((position) => {
          const option = document.createElement("option");
          option.value = position.id;
          option.textContent = position.name;
          selectElement.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading positions:", error);
      });
  }

  // 加载用户数据
  async function loadUsers() {
    const username = localStorage.getItem("username");

    await fetch("/api/users")
      .then((response) => response.json())
      .then((data) => {
        usersTableBody.innerHTML = ""; // 清空表格

        const adminUser = data.find(user => user.username === username && user.position?.id === 1)

        let userList = data;

        if(!adminUser){
            userList = data.filter(user => user.position?.id !== 1) 
        }

        users = userList
        userList.forEach((user) => {
          if (user.Username === username && user.PositionID === 1) {
            isAdmin = user.PositionID;
          }
          const row = usersTableBody.insertRow();
          row.insertCell(0).textContent = user.id;
          row.insertCell(1).textContent = user.username;
          row.insertCell(2).textContent = user.name;
          row.insertCell(3).textContent = user.phone;
          row.insertCell(4).textContent = user.group?.name || 'N/A';
          row.insertCell(5).textContent = user.campus?.name || 'N/A';
          row.insertCell(6).textContent = user.department?.name || 'N/A';
          row.insertCell(7).textContent = user.position?.name || 'N/A';

          // 显示状态
          const statusCell = document.createElement("td");
          statusCell.textContent = user.enable === 1 ? "启用" : "禁用";
          row.insertCell(8).appendChild(statusCell);

          // 编辑按钮
          const editButton = document.createElement("button");
          editButton.className = "btn btn-warning btn-sm mx-1";
          editButton.textContent = "编辑";
          editButton.dataset.userId = user.id;
          editButton.onclick = () => editUser(user.id);
          row.insertCell(9).appendChild(editButton);

          // 修改密码按钮
          const changePasswordButton = document.createElement("button");
          changePasswordButton.className = "btn btn-info btn-sm mx-1";
          changePasswordButton.textContent = "修改密码";
          changePasswordButton.onclick = () => {
            $('#userName').val(user.username);
            $('#newPassword').val('');
            $('#confirmPassword').val('');
            $('#changePasswordModal').modal('show');
          };
          row.insertCell(9).appendChild(changePasswordButton);

          // 启用/禁用按钮
          const toggleButton = document.createElement("button");
          toggleButton.className =
            "btn btn-" + (user.enable === 1 ? "danger" : "success") + " btn-sm";
          toggleButton.textContent = user.enable === 1 ? "禁用" : "启用";
          toggleButton.onclick = () => {
            toggleEnable(user.id, user.enable).catch((error) => {
              console.error("Error toggling user enable status:", error);
              messageDiv.style.color = "red";
              messageDiv.textContent = "禁用用户时发生错误，请稍后再试。";
            });
          };
          row.insertCell(9).appendChild(toggleButton);

          // 保存密码按钮点击事件
          document.getElementById('savePasswordBtn').onclick = async function() {
            const newPassword = $('#newPassword').val();
            const confirmPassword = $('#confirmPassword').val();
            
            if (newPassword !== confirmPassword) {
              alert('两次输入的密码不一致');
              return;
            }

            try {
              const response = await fetch(`/api/users/${user.id}/password`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  password: newPassword
                })
              });

              if (!response.ok) {
                throw new Error('修改密码失败');
              }

              $('#changePasswordModal').modal('hide');
              alert('密码修改成功');
            } catch (error) {
              console.error('Error changing password:', error);
              alert('修改密码时发生错误');
            }
          };
        });
      })
      .catch((error) => {
        console.error("Error loading users:", error);
      });
  }

  // 提交表单时添加用户
  form.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const password = document.getElementById("password").value;
  const username = document.getElementById("username").value;
  const groupId = document.getElementById("groupId").value;
  const campusId = document.getElementById("campusId").value;
  const departmentId = document.getElementById("departmentId").value;
  const positionId = document.getElementById("positionId").value;

  // 验证必填项
  if (!groupId || !campusId || !departmentId || !positionId) {
    messageDiv.style.color = "red";
    messageDiv.textContent = "请填写所有必填项（集团、院区、科室、职位）";
    return;
  }

  fetch("/api/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: name,
      phone: phone,
      ...(password && { password: password }), // 仅在密码存在时包含密码字段
      username: username,
      group: groupId ? { id: groupId } : null,
      campus: campusId ? { id: campusId } : null,
      department: departmentId ? { id: departmentId } : null,
      position: positionId ? { id: positionId } : null,
    }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.id) {
        messageDiv.style.color = "green";
        messageDiv.textContent = "用户添加成功!";

        // 关闭模态框并重置表单
        addUserModal.hide();
        resetForm();
        
        loadUsers(); // 刷新用户列表
      } else {
        messageDiv.style.color = "red";
        messageDiv.textContent = "用户添加失败，请重试。";
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      messageDiv.style.color = "red";
      messageDiv.textContent = "发生错误，请稍后再试。";
    });
});

// 编辑用户表单提交
document.getElementById('editUserForm').addEventListener('submit', function(event) {
  event.preventDefault();
  console.log("Edit form submit")
  const name = document.getElementById("editName").value;
  const phone = document.getElementById("editPhone").value;
  const password = document.getElementById("password").value;
  const username = document.getElementById("editUsername").value;
  const groupId = document.getElementById("editGroupId").value;
  const campusId = document.getElementById("editCampusId").value;
  const departmentId = document.getElementById("editDepartmentId").value;
  const positionId = document.getElementById("editPositionId").value;
  const url  = `/api/users/${currentUserId}`
  const METHOD = "PATCH"

  console.log(url)
  console.log(METHOD)
 
  console.log(username)
  console.log(campusId)
  console.log(departmentId)
  console.log(positionId)

  fetch(url, {
    method: METHOD,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: name,
      phone: phone,
      ...(password && { password: password }), // 仅在密码存在时包含密码字段
      username: username,
      group: groupId ? { id: groupId } : null,
      campus: campusId ? { id: campusId } : null,
      department: departmentId ? { id: departmentId } : null,
      position: positionId ? { id: positionId } : null,
    }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.id) {
        messageDiv.style.color = "green";
        messageDiv.textContent = `${isEditing ? "用户更新" : "用户添加"}成功!`;

        // 关闭模态框并重置表单
        console.log(editUserModal)
        $('#editUserModal').modal('hide');
        console.log("Hide already")
        // editUserModal.hide();
        resetForm();
        
        loadUsers(); // 刷新用户列表
      } else {
        messageDiv.style.color = "red";
        messageDiv.textContent = `${isEditing ? "用户更新" : "用户添加"}失败，请重试。`;
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      messageDiv.style.color = "red";
      messageDiv.textContent = "发生错误，请稍后再试。";
    });
});

async function editUser(userId) {
   currentUserId = userId;
   try {
     const userData = users.find(item => item.id === userId);
     if (!userData) {
       throw new Error(`HTTP error! Status: ${response.status}`);
     }

     // 设置表单值
     document.getElementById("editUsername").value = userData.username || "";
     document.getElementById("editName").value = userData.name || "";
     document.getElementById("editPhone").value = userData.phone || "";
     document.getElementById("editPassword").value = ""; // 编辑时不显示密码

     // 获取编辑表单中的select元素
     const editGroupIdSelect = document.getElementById("editGroupId");
     console.log("editGroupIdSelect")
     console.log(editGroupIdSelect)
     const editCampusIdSelect = document.getElementById("editCampusId");
     const editDepartmentIdSelect = document.getElementById("editDepartmentId");
     const editPositionIdSelect = document.getElementById("editPositionId");

     // 清空现有选项
     editGroupIdSelect.innerHTML = '<option value="">请选择集团</option>';
     editCampusIdSelect.innerHTML = '<option value="">请选择院区</option>';
     editDepartmentIdSelect.innerHTML = '<option value="">请选择科室</option>';
     editPositionIdSelect.innerHTML = '<option value="">请选择职位</option>';

     // 重新加载选项并设置选中值
     await Promise.all([
       loadGroups(editGroupIdSelect).then(() => {
         if (userData.group && userData.group.id) {
           editGroupIdSelect.value = userData.group.id;
         }
       }),
       loadCampus(editCampusIdSelect).then(() => {
         if (userData.campus && userData.campus.id) {
           editCampusIdSelect.value = userData.campus.id;
         }
       }),
       loadDepartments(editDepartmentIdSelect).then(() => {
         if (userData.department && userData.department.id) {
           editDepartmentIdSelect.value = userData.department.id;
         }
       }),
       loadPositions(editPositionIdSelect).then(() => {
         if (userData.position && userData.position.id) {
           editPositionIdSelect.value = userData.position.id;
         }
       })
     ]);

     // 显示编辑 modal
     editUserModal.show();
  } catch (error) {
    console.error("Error fetching user data:", error);
    messageDiv.style.color = "red";
    messageDiv.textContent = "获取用户信息时发生错误，请稍后再试。";
  }
}

  // 禁用用户
  function toggleEnable(userId, currentEnable) {
    const url = `/api/users/${userId}/${
      currentEnable === 1 ? "disable" : "enable"
    }`;
    return fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (data.status === 'success') {
          loadUsers(); // 刷新用户列表
        } else {
          messageDiv.style.color = "red";
          messageDiv.textContent = `用户 ${
            currentEnable === 1 ? "禁用" : "启用"
          } 失败，请重试。`;
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        messageDiv.style.color = "red";
        messageDiv.textContent = "发生错误，请稍后再试。";
      });
  }

  async function initData() {
    try {
      // 先加载所有选项数据
      const groupIdSelect = document.getElementById("groupId");
      const departmentIdSelect = document.getElementById("departmentId");
      const campusIdSelect = document.getElementById("campusId");
      const positionIdSelect = document.getElementById("positionId");

      // 检查select元素是否存在
      if (!groupIdSelect || !departmentIdSelect || !campusIdSelect || !positionIdSelect) {
        console.error("Some select elements are missing");
        return;
      }

      await Promise.all([
        loadGroups(groupIdSelect),
        loadDepartments(departmentIdSelect),
        loadCampus(campusIdSelect),
        loadPositions(positionIdSelect)
      ]);
      
      // 然后加载用户数据
      await loadUsers();
    } catch (error) {
      console.error("Error initializing data:", error);
      messageDiv.style.color = "red";
      messageDiv.textContent = "初始化数据时发生错误，请刷新页面重试。";
    }
  }

  initData()
});
