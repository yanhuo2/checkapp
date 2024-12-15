document.addEventListener('DOMContentLoaded', async () => {
  const phone = '15079371949';
  const goalsContainer = document.getElementById('checkin-goal-details');

  try {
    // 获取签到数据
    const response = await fetch(`/api/checkin-data?phone=${phone}`);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    window.checkinData = await response.json();
    console.log(window.checkinData);

    // 处理数据并生成卡片
    if (window.checkinData && window.checkinData.Advices) {
      const checkinData = window.checkinData;

      document.getElementById('advice-text').textContent = '';

      goalsContainer.innerHTML = ''; // Clear existing content

      checkinData.Advices.forEach((advice) => {
        const adviceDiv = document.createElement('div');
        adviceDiv.className = 'card mb-4';

        const adviceHeader = document.createElement('div');
        adviceHeader.className = 'card-header advice-card-header';
        adviceHeader.innerHTML = `<strong>${advice.Advice_Module_Name} - ${advice.Advice_Type_Name}</strong>`;

        const adviceBody = document.createElement('div');
        adviceBody.className = 'card-body advice-card-body';

        // 先显示 Advice_Text 的内容
        const adviceText = document.createElement('p');
        adviceText.className = 'card-text';
        adviceText.innerHTML = `${advice.Advice_Text}`;
        adviceBody.appendChild(adviceText);

        // 然后显示 Goal card
        advice.Goals.forEach((goal) => {
          const goalDiv = document.createElement('div');
          goalDiv.className = 'card mb-2';

          const goalHeader = document.createElement('div');
          goalHeader.className = 'card-header goal-card-header';
          goalHeader.innerHTML = `打卡项目 ： <strong>${goal.Checkin_Type_Name}</strong>`;

          // 添加“打卡”按钮
          const checkinButton = document.createElement('button');
          checkinButton.className = 'btn btn-primary float-end';
          checkinButton.textContent = '打卡';
          checkinButton.onclick = () => {
            window.location.href = `/Record?phone=${encodeURIComponent(phone)}&checkinTypeId=${encodeURIComponent(goal.Checkin_Type_ID)}&unitId=${encodeURIComponent(goal.Unit_ID)}`;
          };

          goalHeader.appendChild(checkinButton);

          const goalBody = document.createElement('div');
          goalBody.className = 'card-body goal-card-body';

          const quantity = document.createElement('p');
          quantity.className = 'card-text';
          quantity.innerHTML = `${goal.Quantity} ${goal.Unit_Name}  ${goal.Interval_Name}`;

          goalBody.appendChild(quantity);

          goalDiv.appendChild(goalHeader);
          goalDiv.appendChild(goalBody);

          adviceBody.appendChild(goalDiv);
        });

        adviceDiv.appendChild(adviceHeader);
        adviceDiv.appendChild(adviceBody);

        goalsContainer.appendChild(adviceDiv);
      });
    } else {
      console.error('No checkin data found.');
    }
  } catch (error) {
    console.error('Error fetching checkin data:', error);
  }

  // 请求签到记录
  try {
    const recordResponse = await fetch(`/checkin_records/phone/${phone}`);
    if (!recordResponse.ok) {
      throw new Error(`HTTP error! Status: ${recordResponse.status}`);
    }
    const records = await recordResponse.json();
    console.log('Checkin Records:', records);

    // 处理签到记录数据并生成折线图
    Object.keys(records).forEach((checkinType) => {
      const dataPoints = records[checkinType].map(record => ({
        x: new Date(record.Completion_Time),
        y: record.Quantity
      }));

      const ctx = document.createElement('canvas');
      ctx.className = 'mt-4';
      goalsContainer.appendChild(ctx);

      new Chart(ctx, {
        type: 'line',
        data: {
          datasets: [{
            label: checkinType,
            data: dataPoints,
            borderColor: 'rgba(75, 192, 192, 1)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            fill: false
          }]
        },
        options: {
          scales: {
            x: {
              type: 'time',
              time: {
                unit: 'day'
              }
            },
            y: {
              beginAtZero: true
            }
          }
        }
      });
    });
  } catch (error) {
    console.error('Error fetching checkin records:', error);
  }
});
