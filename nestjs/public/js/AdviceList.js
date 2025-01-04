document.addEventListener('DOMContentLoaded', () => {
    const positionId = $('#session-data').data('position-id');
    const userId = $('#session-data').data('user-id');
    console.log("Users.js: UserID: ", userId);
    console.log("Users.js: positionId: ", positionId);

    fetch(`/api/users/${userId}/advice`)
        .then(response => {
            console.log('Response:', response);
            return response.json();
        })
        .then(data => {
            console.log('Data:', data.data);
            const adviceList = document.getElementById('advice-list');
            data.data.forEach(advice => {
                const row = document.createElement('tr');
                console.log(advice)
                console.log(advice.Order_Time)
                // const orderTime = new Date(advice.Order_Time).toISOString().split('T')[0];
                row.innerHTML = `
                  <td width="50pt">${advice.name}</td>
                  <td>${advice.phone}</td>
                  <td >${advice.gender}</td>
                  <td>${advice.Order_Time}</td>
                  <td><a href="/AdviceEdit/${advice.OrderID}">${advice.AdviceModuleName ? `${advice.AdviceModuleName}` : '-'}</a></td>
                  <td width="500pt">${advice.diagnosisNames}</td>
                `;
                adviceList.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error fetching advice:', error);
        });

    const editPromptButton = document.getElementById('editPromptButton');
    editPromptButton.addEventListener('click', () => {
        // 跳转到 Prompt 页面，并传递 userID 作为参数
        // window.location.href = `/Prompt?userId=${userID}`;
        console.log("Clicked");
        // window.location.href = '/Prompt';
    });
});
