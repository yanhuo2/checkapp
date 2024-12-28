document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const userID = urlParams.get('userID');

    fetch(`/api/users/${userID}/advice`)
        .then(response => {
            console.log('Response:', response);
            return response.json();
        })
        .then(data => {
            console.log('Data:', data);
            const adviceList = document.getElementById('advice-list');
            data.forEach(advice => {
                const row = document.createElement('tr');
                console.log(advice.orderTime)
                const orderTime = new Date(advice.orderTime).toISOString().split('T')[0];
                row.innerHTML = `
                  <td>${advice.name}</td>
                  <td>${advice.phone}</td>
                  <td>${advice.gender}</td>
                  <td>${orderTime}</td>
                  <td><a href="/AdviceEdit/${advice.orderID}">${advice.adviceModuleName ? `${advice.adviceModuleName}` : '-'}</a></td>
                  <td>${advice.diagnosisNames}</td>
                `;
                adviceList.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error fetching advice:', error);
        });
});
