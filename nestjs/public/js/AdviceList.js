document.addEventListener('DOMContentLoaded', () => {
    const positionId = $('#session-data').data('position-id');
    const userId = $('#session-data').data('user-id');
    let allAdviceData = []; // 存储所有数据

    // 初始化日期选择器
    flatpickr("#search-date", {
        locale: "zh",
        dateFormat: "Y-m-d",
        allowInput: true,
        altFormat: "Y-m-d",
        altInput: true,
        altInputClass: "form-control"
    });

    // 滚动按钮功能
    const scrollTopBtn = document.getElementById('scroll-top');
    const scrollBottomBtn = document.getElementById('scroll-bottom');

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    scrollBottomBtn.addEventListener('click', () => {
        window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: 'smooth'
        });
    });

    // 检查滚动按钮显示状态
    function checkScrollButtons() {
        const scrollY = window.scrollY;
        const pageHeight = document.documentElement.scrollHeight;
        const windowHeight = window.innerHeight;
        
        // 当页面滚动超过一屏高度时显示返回顶部按钮
        if (scrollY > windowHeight / 2) {
            scrollTopBtn.style.display = 'flex';
        } else {
            scrollTopBtn.style.display = 'none';
        }
        
        // 当距离底部超过一屏高度时显示返回底部按钮
        if (pageHeight - (scrollY + windowHeight) > windowHeight / 2) {
            scrollBottomBtn.style.display = 'flex';
        } else {
            scrollBottomBtn.style.display = 'none';
        }
    }

    // 控制滚动按钮的显示和隐藏
    window.addEventListener('scroll', checkScrollButtons);

    function renderAdviceList(data) {
        const adviceList = document.getElementById('advice-list');
        adviceList.innerHTML = ''; // 清空现有数据
        
        data.forEach((advice, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
              <td style="width: 60px">${index + 1}</td>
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

        // 在数据渲染完成后检查滚动按钮状态
        setTimeout(checkScrollButtons, 100);
    }

    function filterAdviceData() {
        const searchName = document.getElementById('search-name').value.toLowerCase();
        const searchPhone = document.getElementById('search-phone').value;
        const searchDate = document.getElementById('search-date').value;
        const searchDiagnosis = document.getElementById('search-diagnosis').value.toLowerCase();

        const filteredData = allAdviceData.filter(advice => {
            const matchName = !searchName || advice.name.toLowerCase().includes(searchName);
            const matchPhone = !searchPhone || advice.phone.includes(searchPhone);
            const matchDate = !searchDate || advice.Order_Time.includes(searchDate);
            const matchDiagnosis = !searchDiagnosis || 
                (advice.diagnosisNames && advice.diagnosisNames.toLowerCase().includes(searchDiagnosis));

            return matchName && matchPhone && matchDate && matchDiagnosis;
        });

        renderAdviceList(filteredData);
    }

    // 初始化数据
    fetch(`/api/users/${userId}/advice`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            allAdviceData = data.data;
            renderAdviceList(allAdviceData);
        })
        .catch(error => {
            console.error('Error fetching advice:', error);
        });

    // 搜索按钮点击事件
    document.getElementById('search-btn').addEventListener('click', filterAdviceData);

    // 重置按钮点击事件
    document.getElementById('reset-btn').addEventListener('click', () => {
        document.getElementById('search-name').value = '';
        document.getElementById('search-phone').value = '';
        document.getElementById('search-date').value = '';
        document.getElementById('search-diagnosis').value = '';
        renderAdviceList(allAdviceData);
    });

    // 为搜索输入框添加回车键搜索功能
    const searchInputs = ['search-name', 'search-phone', 'search-date', 'search-diagnosis'];
    searchInputs.forEach(inputId => {
        document.getElementById(inputId).addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                filterAdviceData();
            }
        });
    });

    // 初始化时检查一次滚动按钮状态
    setTimeout(checkScrollButtons, 500);
});
