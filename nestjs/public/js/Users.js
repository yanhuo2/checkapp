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
    fetch("/api/groups")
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
    fetch("/api/department")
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

  // 加载部门数据
  function loadCampus() {
    fetch("/api/campus")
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
        console.error("Error loading sections:", error);
      });
  }

  function getAdmin(positionList, key = "id") {
    if (isAdmin) return positionList;
    return positionList.filter((item) => item[key] !== 1);
  }

  // 加载职位数据
  function loadPositions() {
    fetch("/api/position")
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
          statusCell.textContent = user.Enable === 1 ? "启用" : "禁用";
          row.insertCell(7).appendChild(statusCell);

          // 编辑按钮
          const editButton = document.createElement("button");
          editButton.className = "btn btn-warning btn-sm mx-1";
          editButton.textContent = "编辑";
          editButton.onclick = () => editUser(user.ID);
          row.insertCell(8).appendChild(editButton);

          // 启用/禁用按钮
          const toggleButton = document.createElement("button");
          toggleButton.className =
            "btn btn-" + (user.Enable === 1 ? "danger" : "success") + " btn-sm";
          toggleButton.textContent = user.Enable === 1 ? "禁用" : "启用";
          toggleButton.onclick = () => {
            toggleEnable(user.ID, user.Enable).catch((error) => {
              console.error("Error toggling user enable status:", error);
              messageDiv.style.color = "red";
              messageDiv.textContent = "禁用用户时发生错误，请稍后再试。";
            });
          };
          row.insertCell(8).appendChild(toggleButton);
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
    method: isEditing ? "PUT" : "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: name,
      phone: phone,
      password: password,
      username: username,
      groupId: groupId,
      campusId: campusId,
      departmentId: departmentId,
      positionId: positionId,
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
   currentUserId = userId
  try {
    const userData = users.find(item => item.ID === userId);
    if (!userData) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    document.getElementById("username").value = userData.Username;
    document.getElementById("name").value = userData.Name;
    document.getElementById("phone").value = userData.Phone;
    document.getElementById("password").value = userData.Password;
    document.getElementById("groupId").value = userData.GroupID;
    document.getElementById("campusId").value = userData.CampusID;
    document.getElementById("departmentId").value = userData.DepartmentID;
    document.getElementById("positionId").value = userData.PositionID;
    console.log(document.getElementById("submitButton"),'document.getElementById("submitButton")')

    document.getElementById("submitButton").textContent = "更新"; // 改为“更新”
    isEditing = true;
  } catch (error) {
    console.error("Error fetching user data:", error);
    messageDiv.style.color = "red";
    messageDiv.textContent = "获取用户信息时发生错误，请稍后再试。";
  }
}

  // 编辑用户
// async function editUser(userId) {
//   try {
//     const userData = users.find(item => item.ID === userId);
//     if (!userData) {
//       throw new Error(`HTTP error! Status: ${response.status}`);
//     }

//     document.getElementById("username").value = userData.Username;
//     document.getElementById("name").value = userData.Name;
//     document.getElementById("phone").value = userData.Phone;
//     document.getElementById("password").value = userData.Password;
//     document.getElementById("groupId").value = userData.GroupID;
//     document.getElementById("campusId").value = userData.CampusID;
//     document.getElementById("departmentId").value = userData.DepartmentID;
//     document.getElementById("positionId").value = userData.PositionID;
//   } catch (error) {
//     console.error("Error fetching user data:", error);
//     messageDiv.style.color = "red";
//     messageDiv.textContent = "获取用户信息时发生错误，请稍后再试。";
//   }
// }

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
        if (data.id) {
          messageDiv.style.color = "green";
          messageDiv.textContent = `用户 ${
            currentEnable === 1 ? "禁用" : "启用"
          } 成功!`;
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
    // 初始化时加载数据
    await loadUsers();
    loadGroups();
    loadDepartments();
    loadCampus();
    loadPositions();
  }


  initData()

});
