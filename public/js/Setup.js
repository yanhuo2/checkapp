document.addEventListener('DOMContentLoaded', () => {
    const checkinTypeLink = document.getElementById('checkin-type-link');
    const checkinUnitLink = document.getElementById('checkin-unit-link');
    const checkinIntervalLink = document.getElementById('checkin-interval-link');
    const sectionTitle = document.getElementById('section-title');
    const dataTableBody = document.getElementById('data-table-body');
    const addForm = document.getElementById('add-form');
    const nameInput = document.getElementById('name');
    const entryIdInput = document.getElementById('entry-id');
    const addButton = document.getElementById('add-button');
    const updateButton = document.getElementById('update-button');

    let currentSection = '';

    // 导航栏点击事件
    checkinTypeLink.addEventListener('click', () => loadSection('checkin-type'));
    checkinUnitLink.addEventListener('click', () => loadSection('checkin-unit'));
    checkinIntervalLink.addEventListener('click', () => loadSection('checkin-interval'));

    // 表单提交事件
    addForm.addEventListener('submit', (event) => {
        event.preventDefault(); // 阻止默认的表单提交行为

        const name = nameInput.value.trim();
        const entryId = entryIdInput.value;

        if (!name) return alert('名称不能为空');

        if (entryId) {
            updateEntry(entryId, name);
        } else {
            addEntry(name);
        }
    });

    // 加载指定部分的数据
    function loadSection(section) {
        currentSection = section;
        sectionTitle.textContent = getSectionTitle(section);
        dataTableBody.innerHTML = '';
        fetchEntries();

        // 高亮显示当前激活的按钮
        checkinTypeLink.classList.remove('active');
        checkinUnitLink.classList.remove('active');
        checkinIntervalLink.classList.remove('active');

        if (section === 'checkin-type') {
            checkinTypeLink.classList.add('active');
        } else if (section === 'checkin-unit') {
            checkinUnitLink.classList.add('active');
        } else if (section === 'checkin-interval') {
            checkinIntervalLink.classList.add('active');
        }
    }

    // 获取部分标题
    function getSectionTitle(section) {
        switch (section) {
            case 'checkin-type':
                return '打卡类型';
            case 'checkin-unit':
                return '对应单位';
            case 'checkin-interval':
                return '打卡时长';
            default:
                return '';
        }
    }

    // 获取数据
    function fetchEntries() {
        fetch(`/api/${currentSection}`)
            .then(response => response.json())
            .then(entries => renderTable(entries))
            .catch(error => console.error('Error fetching entries:', error));
    }

    // 渲染表格
    function renderTable(entries) {
        dataTableBody.innerHTML = '';
        entries.forEach(entry => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4">${entry.id}</td>
                <td class="px-6 py-4">${entry.name}</td>
                <td class="px-6 py-4">
                    <button data-id="${entry.id}" class="edit-button text-blue-500 hover:text-blue-700">编辑</button>
                    <button data-id="${entry.id}" class="delete-button text-red-500 hover:text-red-700">删除</button>
                </td>
            `;
            dataTableBody.appendChild(row);
        });

        // 添加事件监听器到编辑和删除按钮
        const editButtons = document.querySelectorAll('.edit-button');
        const deleteButtons = document.querySelectorAll('.delete-button');

        editButtons.forEach(button => {
            button.addEventListener('click', () => {
                const id = button.getAttribute('data-id');
                fetchEntry(id);
            });
        });

        deleteButtons.forEach(button => {
            button.addEventListener('click', () => {
                const id = button.getAttribute('data-id');
                deleteEntry(id);
            });
        });
    }

    // 获取单个条目
    function fetchEntry(id) {
        fetch(`/api/${currentSection}/${id}`)
            .then(response => response.json())
            .then(entry => {
                entryIdInput.value = entry.id;
                nameInput.value = entry.name;
                addButton.classList.add('hidden');
                updateButton.classList.remove('hidden');
            })
            .catch(error => console.error('Error fetching entry:', error));
    }

    // 添加条目
    function addEntry(name) {
        fetch(`/api/${currentSection}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        })
        .then(response => response.json())
        .then(entry => {
            alert('条目已添加');
            entryIdInput.value = '';
            nameInput.value = '';
            fetchEntries();
        })
        .catch(error => console.error('Error adding entry:', error));
    }

    // 更新条目
    function updateEntry(id, name) {
        fetch(`/api/${currentSection}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(entry => {
            entryIdInput.value = '';
            nameInput.value = '';
            addButton.classList.remove('hidden');
            updateButton.classList.add('hidden');
            fetchEntries();
        })
        .catch(error => console.error('Error updating entry:', error));
    }

    // 删除条目
    function deleteEntry(id) {
        if (!confirm('确定要删除此条目吗？')) return;

        fetch(`/api/${currentSection}/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(function() {
            alert('条目已删除');
            fetchEntries();
        })
        .catch(error => console.error('Error deleting entry:', error));
    }

    // 默认加载第一个部分
    loadSection('checkin-type');

    // 移除 updateButton 的点击事件监听器，直接在表单提交事件中调用 updateEntry 函数
    updateButton.addEventListener('click', (event) => {
        event.preventDefault(); // 阻止按钮的默认行为

        const entryId = entryIdInput.value;
        const name = nameInput.value;

        if (entryId && name) {
            addForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        } else {
            alert('条目 ID 或名称未正确设置');
        }
    });
});
