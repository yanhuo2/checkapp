console.log("Script loaded"); // 添加调试信息

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM content loaded"); // 添加调试信息
    const currentDate = new Date();
    const formattedDate = `${currentDate.getMonth() + 1}/${currentDate.getDate()}/${currentDate.getFullYear()}`;

    // 计算昨天和前天的日期
    const yesterday = new Date(currentDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const formattedYesterday = `${yesterday.getMonth() + 1}/${yesterday.getDate()}/${yesterday.getFullYear()}`;

    const dayBeforeYesterday = new Date(currentDate);
    dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);
    const formattedDayBeforeYesterday = `${dayBeforeYesterday.getMonth() + 1}/${dayBeforeYesterday.getDate()}/${dayBeforeYesterday.getFullYear()}`;

    flatpickr("#datepicker-inline", {
        inline: true,
        dateFormat: "m/d/Y",
        defaultDate: currentDate, // 设置默认日期为当前日期
        onChange: function (selectedDates, dateStr, instance) {
            console.log("Selected date:", dateStr);
            $('#dateInput').val(dateStr); // 设置隐藏输入框的值
        },
        onReady: function (selectedDates, dateStr, instance) {
            const yesterdayElement = document.querySelector(`.flatpickr-day[data-date="${formattedYesterday}"]`);
            if (yesterdayElement) {
                yesterdayElement.classList.add('past-date');
            }

            const dayBeforeYesterdayElement = document.querySelector(`.flatpickr-day[data-date="${formattedDayBeforeYesterday}"]`);
            if (dayBeforeYesterdayElement) {
                dayBeforeYesterdayElement.classList.add('past-date');
            }
        }
    });

    // 设置默认值为当前日期
    document.getElementById('dateInput').value = formattedDate;

    // 获取 URL 参数
    const urlParams = new URLSearchParams(window.location.search);
    const checkinTypeId = parseInt(urlParams.get('checkinTypeId'), 10); // 转换为整数
    const unitId = parseInt(urlParams.get('unitId'), 10); // 转换为整数
    const phone = urlParams.get('phone');
    const customerId = urlParams.get('customerId'); // 获取 customerId

    // 打印变量值
    console.log("checkinTypeId:", checkinTypeId);
    console.log("unitId:", unitId);
    console.log("phone:", phone);
    console.log("customerId:", customerId);

    // 填充 checkinType 下拉菜单
    fetch('/api/checkin-type')
        .then(response => response.json())
        .then(data => {
            const selectElement = document.getElementById('checkinType');
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                if (item.id === checkinTypeId) { // 直接比较整数
                    option.selected = true;
                    console.log("Setting default for checkinType:", item.id); // 调试信息
                }
                selectElement.appendChild(option);
            });
        })
        .catch(error => console.error('Error fetching checkin types:', error));

    // 填充 checkinUnit 下拉菜单
    fetch('/api/checkin-unit')
        .then(response => response.json())
        .then(data => {
            const selectElement = document.getElementById('checkinUnit');
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                if (item.id === unitId) { // 直接比较整数
                    option.selected = true;
                    console.log("Setting default for checkinUnit:", item.id); // 调试信息
                }
                selectElement.appendChild(option);
            });
        })
        .catch(error => console.error('Error fetching checkin units:', error));

    document.getElementById('checkinForm').addEventListener('submit', function (event) {
        event.preventDefault();
        const dateSelected = document.getElementById('dateInput').value;
        const checkinType = parseInt(document.getElementById('checkinType').value, 10); // 转换为整数
        const checkinUnit = parseInt(document.getElementById('checkinUnit').value, 10); // 转换为整数
        const quantity = parseFloat(document.getElementById('quantity').value); // 确保是浮点数

        console.log("签到日期:", dateSelected);
        console.log("签到类型 ID:", checkinType);
        console.log("签到单位 ID:", checkinUnit);
        console.log("数量:", quantity);

        if (!customerId) {
            alert("缺少客户ID，无法提交签到");
            return;
        }

        // 转换日期格式为 YYYY-MM-DD 09:00:00
        const [month, day, year] = dateSelected.split('/');
        const formattedDateForDatabase = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')} 09:00:00`;

        // 发送 AJAX 请求
        $.ajax({
            url: '/api/checkin-records',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                customerId: parseInt(customerId, 10), // 使用 customerId
                checkinTypeId: checkinType, // 确保是整数
                quantity: quantity, // 包含 quantity 参数
                unitId: checkinUnit, // 确保是整数
                date: formattedDateForDatabase
            }),
            success: function (response) {
                console.log("签到记录已创建或更新:", response);
                $('#toastMessage').text(response.message);
                $('#toastId').text(response.id);
                $('#toast').removeClass('d-none');
            },
            error: function (xhr, status, error) {
                console.error("Error creating or updating checkin record:", error);
                alert("签到记录创建或更新失败，请重试。");
            }
        });
    });
});

function hideCheckinForm() {
    // This function can be used to hide the form if needed in future updates
}
