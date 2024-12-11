document.addEventListener('DOMContentLoaded', function() {
    // 初始加载 Checkin Type 部分
    showSection('checkin-type');
    loadData('checkin-type');
});

function showSection(section) {
    const sections = ['checkin-type', 'checkin-unit', 'checkin-interval'];
    sections.forEach(sec => {
        document.getElementById(`${sec}-section`).style.display = sec === section ? 'block' : 'none';
    });
    loadData(section);
}

// 加载数据
function loadData(section) {
    $.ajax({
        url: `/api/${section}`,
        method: 'GET',
        success: function(data) {
            const tableBody = document.getElementById(`${section}-list`);
            tableBody.innerHTML = '';
            data.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${item.ID}</td>
                    <td>${item.Name}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteData('${section}', ${item.ID})">删除</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        },
        error: function(error) {
            console.error('Error loading data:', error);
        }
    });
}

// 保存数据
function saveData(section, formData) {
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });

    $.ajax({
        url: `/api/${section}`,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: function(response) {
            console.log('Data saved successfully:', response);
            loadData(section);
            document.getElementById(`${section}-form`).reset();
        },
        error: function(error) {
            console.error('Error saving data:', error);
        }
    });
}

// 删除数据
function deleteData(section, id) {
    $.ajax({
        url: `/api/${section}/${id}`,
        method: 'DELETE',
        success: function(response) {
            console.log('Data deleted successfully:', response);
            loadData(section);
        },
        error: function(error) {
            console.error('Error deleting data:', error);
        }
    });
}
