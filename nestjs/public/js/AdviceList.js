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
                row.innerHTML = `
                  <td style="width: 100px">${advice.name}</td>
                  <td style="width: 120px">${advice.phone}</td>
                  <td style="width: 60px">${advice.gender}</td>
                  <td style="width: 120px">${advice.Order_Time}</td>
                  <td style="width: 120px">${advice.AdviceModuleName ? advice.AdviceModuleName : '-'}</td>
                  <td style="width: 300px; white-space: normal; word-break: break-word;">${advice.diagnosisNames}</td>
                  <td style="width: 100px">
                    <button class="btn btn-primary btn-sm edit-advice-btn" 
                            onclick="window.open('/AdviceEdit/${advice.OrderID}', '_blank')">
                      编辑建议
                    </button>
                  </td>
                `;
                adviceList.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error fetching advice:', error);
        });
});
