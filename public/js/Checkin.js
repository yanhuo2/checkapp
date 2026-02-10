document.addEventListener('DOMContentLoaded', async () => {
  const url = new URL(window.location.href);
  const customerId = url.pathname.split("/").pop(); // 假设 URL最后一段是 customerId
  console.log("Customer ID:", customerId);
  const goalsContainer = document.getElementById('checkin-goal-details');

  try {
    // 获取签到数据
    const response = await fetch(`/api/customer/checkin-data?customerId=${customerId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    window.checkinData = await response.json();
    console.log("-------window.checkinData--------");
    console.log(window.checkinData);

    // 处理数据并生成卡片
    if (window.checkinData && window.checkinData.Advices) {
      const checkinData = window.checkinData;

      const adviceTextElement = document.getElementById('advice-text');
      if (adviceTextElement) {
        adviceTextElement.textContent = '';
      }

      if (goalsContainer) {
        goalsContainer.innerHTML = ''; // Clear existing content
      }

      checkinData.Advices.forEach((advice) => {
        console.log("-------advice--------");
        console.log(advice);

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
        if (checkinData.Goals) {
          checkinData.Goals.forEach((goal) => {
            console.log("-------goal--------");
            console.log(goal);
            const goalDiv = document.createElement('div');
            goalDiv.className = 'card mb-2';

            const goalHeader = document.createElement('div');
            goalHeader.className = 'card-header goal-card-header';
            goalHeader.innerHTML = `打卡项目 ： <strong>${goal.Checkin_Type_Name}</strong>`;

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
        }

        adviceDiv.appendChild(adviceHeader);
        adviceDiv.appendChild(adviceBody);

        if (goalsContainer) {
          goalsContainer.appendChild(adviceDiv);
        }
      });
    } else {
      console.error('No checkin data found.');
    }
  } catch (error) {
    console.error('Error fetching checkin data:', error);
  }

  // 请求签到记录
  try {
    const recordResponse = await fetch(`/api/checkin-records/query?customerId=${customerId}`);
    if (!recordResponse.ok) {
      throw new Error(`HTTP error! Status: ${recordResponse.status}`);
    }
    const records = await recordResponse.json();
    console.log('Checkin Records:', records);

    // Group records by Checkin_Type_Name or checkinTypeId
    // The backend returns CheckinRecord entities. Need to see what fields they have.
    // They likely have checkinType relation or checkinTypeId.
    // Assuming we want to group by type name for display.
    // We might need to fetch checkin types to map IDs to names if names are not in the record response.
    // However, the original code expected keys as type names.
    // Let's grouping by checkinTypeId first, and try to get names.
    // Or maybe checkinData.Goals has the mapping.

    const recordsByType = {};
    if (Array.isArray(records)) {
      records.forEach(record => {
        // Service returns raw SQL result with Checkin_Type_Name
        const typeName = record.Checkin_Type_Name || `Type ${record.Checkin_Type_ID}`;

        if (!recordsByType[typeName]) {
          recordsByType[typeName] = [];
        }
        recordsByType[typeName].push({
          ...record,
          Completion_Time: record.Completion_Time,
          Quantity: record.Quantity
        });
      });
    }

    // 处理签到记录数据并生成折线图
    Object.keys(recordsByType).forEach((checkinType) => {
      const dataPoints = recordsByType[checkinType].map(record => ({
        x: new Date(record.Completion_Time),
        y: record.Quantity
      }));

      const ctx = document.createElement('canvas');
      ctx.className = 'mt-4';
      if (goalsContainer) {
        goalsContainer.appendChild(ctx);
      } // Should append subsequent charts

      // Create a canvas for each type
      // But goalsContainer might be inside the loop above? No, it's outside.

      const canvasDiv = document.createElement('div');
      canvasDiv.className = 'card mb-4 p-3';
      const chartCanvas = document.createElement('canvas');
      canvasDiv.appendChild(chartCanvas);
      if (goalsContainer) {
        goalsContainer.appendChild(canvasDiv);
      }

      new Chart(chartCanvas, {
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
            x: { // Adaptation for chart.js 3+
              type: 'time',
              time: {
                unit: 'day'
              },
              adapters: {
                date: {
                  locale: 'zh-cn'
                }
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
