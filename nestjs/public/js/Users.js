document.addEventListener("DOMContentLoaded", function () {
  const positionId = $('#session-data').data('position-id');
  const userId = $('#session-data').data('user-id');
  console.log("Users.js: UserID: ", userId);
  console.log("Users.js: positionId: ", positionId);

  const form = document.getElementById("userForm");
  const messageDiv = document.getElementById("message");
  const usersTableBody = document
    .getElementById("usersTable")
    .getElementsByTagName("tbody")[0];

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
  function loadGroups() {
    return fetch("/api/groups")
      .then((response) => response.json())
      .then((data) => {
        data.forEach((group) => {
          const option = document.createElement("option");
          option.value = group.id;
          option.textContent = group.name;
          groupIdSelect.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading groups:", error);
      });
  }

  // 加载部门数据
  function loadDepartments() {
    return fetch("/api/department")
      .then((response) => response.json())
      .then((data) => {
        data.forEach((department) => {
          const option = document.createElement("option");
          option.value = department.id;
          option.textContent = department.name;
          departmentIdSelect.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading departments:", error);
      });
  }

  // 加载院区数据
  function loadCampus() {
    return fetch("/api/campus")
      .then((response) => response.json())
      .then((data) => {
        data.forEach((campus) => {
          const option = document.createElement("option");
          option.value = campus.id;
          option.textContent = campus.name;
          campusIdSelect.appendChild(option);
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
  function loadPositions() {
    return fetch("/api/position")
      .then((response) => response.json())
      .then((data) => {
        const posList = getAdmin(data);
        posList.forEach((position) => {
          const option = document.createElement("option");
          option.value = position.id;
          option.textContent = position.name;
          positionIdSelect.appendChild(option);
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

        const adminUser =  data.find(user => user.Username === username && user.PositionID === 1)

        let userList = data;

        if(!adminUser){
            userList = data.filter(user => user.PositionID !== 1) 
        }

        users = userList
        userList.forEach((user) => {
          console.log(user)
          if (user.Username === username && user.PositionID === 1) {
            isAdmin = user.PositionID;
          }
          const row = usersTableBody.insertRow();
          row.insertCell(0).textContent = user.id;
          row.insertCell(1).textContent = user.name;
          row.insertCell(2).textContent = user.phone;
          row.insertCell(3).textContent = user.group.name;
          row.insertCell(4).textContent = user.campus.name;
          row.insertCell(5).textContent = user.department.name;
          row.insertCell(6).textContent = user.position.name;

          // 显示状态
          const statusCell = document.createElement("td");
          statusCell.textContent = user.enable === 1 ? "启用" : "禁用";
          row.insertCell(7).appendChild(statusCell);

          // 编辑按钮
          const editButton = document.createElement("button");
          editButton.className = "btn btn-warning btn-sm mx-1";
          editButton.textContent = "编辑";
          editButton.onclick = () => editUser(user.id);
          row.insertCell(8).appendChild(editButton);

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
          row.insertCell(8).appendChild(changePasswordButton);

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
          row.insertCell(8).appendChild(toggleButton);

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
let isEditing = false;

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
  const url  = isEditing ? `/api/users/${currentUserId}` : "/api/users"

  fetch(url, {
    method: isEditing ? "PATCH" : "POST",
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

        submitButton.textContent = "提交"; // 改回“提交”
        isEditing = false;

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
   // 清除之前编辑的用户信息
   document.getElementById("username").value = "";
   document.getElementById("name").value = "";
   document.getElementById("phone").value = "";
   document.getElementById("password").value = "";
   document.getElementById("groupId").selectedIndex = 0;
   document.getElementById("campusId").selectedIndex = 0;
   document.getElementById("departmentId").selectedIndex = 0;
   document.getElementById("positionId").selectedIndex = 0;

   currentUserId = userId;
   try {
     const userData = users.find(item => item.id === userId);
     if (!userData) {
       throw new Error(`HTTP error! Status: ${response.status}`);
     }

     // 设置表单值
     document.getElementById("username").value = userData.username || "";
     document.getElementById("name").value = userData.name || "";
     document.getElementById("phone").value = userData.phone || "";
     document.getElementById("password").value = ""; // 编辑时不显示密码

     // 设置下拉菜单选中项
     const groupIdSelect = document.getElementById("groupId");
     const campusIdSelect = document.getElementById("campusId");
     const departmentIdSelect = document.getElementById("departmentId");
     const positionIdSelect = document.getElementById("positionId");

     if (userData.group && userData.group.id) {
       groupIdSelect.value = userData.group.id;
     }
     if (userData.campus && userData.campus.id) {
       campusIdSelect.value = userData.campus.id;
     }
     if (userData.department && userData.department.id) {
       departmentIdSelect.value = userData.department.id;
     }
     if (userData.position && userData.position.id) {
       positionIdSelect.value = userData.position.id;
     }

     // 设置启用状态
     const enableCheckbox = document.getElementById("enable");
     if (enableCheckbox) {
       enableCheckbox.checked = userData.enable === 1;
     }

     document.getElementById("submitButton").textContent = "更新";
     isEditing = true;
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
    // 先加载所有选项数据
    await Promise.all([
      loadGroups(),
      loadDepartments(), 
      loadCampus(),
      loadPositions()
    ]);
    
    // 然后加载用户数据
    await loadUsers();
  }

  initData()
});
