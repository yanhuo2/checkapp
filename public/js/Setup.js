document.addEventListener('DOMContentLoaded', () => {
    const checkinTypeLink = document.getElementById('checkin-type-link');
    const checkinUnitLink = document.getElementById('checkin-unit-link');
    const checkinIntervalLink = document.getElementById('checkin-interval-link');
    const groupsLink = document.getElementById('groups-link');
    const departmentLink = document.getElementById('department-link');
    const sectionLink = document.getElementById('section-link');
    const positionLink = document.getElementById('position-link');
    const adviceModuleLink = document.getElementById('advice-module-link');
    const adviceTypeLink = document.getElementById('advice-type-link');

    const sectionTitle = document.getElementById('section-title');
    const dataTableBody = document.getElementById('data-table-body');
    const addForm = document.getElementById('add-form');
    const nameInput = document.getElementById('name');
    const entryIdInput = document.getElementById('entry-id');
    const addButton = document.getElementById('add-button');
    const updateButton = document.getElementById('update-button');

    const groupSelectContainer = document.getElementById('group-select-container');
    const departmentSelectContainer = document.getElementById('department-select-container');
    const groupSelect = document.getElementById('group-id');
    const departmentSelect = document.getElementById('department-id');

    let currentSection = '';

    // 导航栏点击事件
    checkinTypeLink.addEventListener('click', () => loadSection('checkin-type'));
    checkinUnitLink.addEventListener('click', () => loadSection('checkin-unit'));
    checkinIntervalLink.addEventListener('click', () => loadSection('checkin-interval'));
    groupsLink.addEventListener('click', () => loadSection('groups'));
    departmentLink.addEventListener('click', () => loadSection('department'));
    sectionLink.addEventListener('click', () => loadSection('section'));
    positionLink.addEventListener('click', () => loadSection('position'));
    adviceModuleLink.addEventListener('click', () => loadSection('advice-module'));
    adviceTypeLink.addEventListener('click', () => loadSection('advice-type'));

    // 表单提交事件
    addForm.addEventListener('submit', (event) => {
        event.preventDefault(); // 阻止默认的表单提交行为

        const name = nameInput.value.trim();
        const entryId = entryIdInput.value;

        if (!name) return alert('名称不能为空');

        let data = { name };

        if (currentSection === 'department') {
            const groupID = groupSelect.value;
            if (!groupID) return alert('Group ID 不能为空');
            data.groupID = parseInt(groupID, 10);
        } else if (currentSection === 'section') {
            const departmentID = departmentSelect.value;
            if (!departmentID) return alert('Department ID 不能为空');
            data.departmentID = parseInt(departmentID, 10);
        }

        if (entryId) {
            updateEntry(entryId, data);
        } else {
            addEntry(data);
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
        groupsLink.classList.remove('active');
        departmentLink.classList.remove('active');
        sectionLink.classList.remove('active');
        positionLink.classList.remove('active');
        adviceModuleLink.classList.remove('active');
        adviceTypeLink.classList.remove('active');

        if (section === 'checkin-type') {
            checkinTypeLink.classList.add('active');
        } else if (section === 'checkin-unit') {
            checkinUnitLink.classList.add('active');
        } else if (section === 'checkin-interval') {
            checkinIntervalLink.classList.add('active');
        } else if (section === 'groups') {
            groupsLink.classList.add('active');
        } else if (section === 'department') {
            departmentLink.classList.add('active');
            loadGroups();
        } else if (section === 'section') {
            sectionLink.classList.add('active');
            loadDepartments();
        } else if (section === 'position') {
            positionLink.classList.add('active');
        } else if (section === 'advice-module') {
            adviceModuleLink.classList.add('active');
        } else if (section === 'advice-type') {
            adviceTypeLink.classList.add('active');
        }

        // 显示或隐藏相应的下拉菜单
        groupSelectContainer.style.display = currentSection === 'department' ? 'block' : 'none';
        departmentSelectContainer.style.display = currentSection === 'section' ? 'block' : 'none';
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
            case 'groups':
                return 'Groups';
            case 'department':
                return 'Department';
            case 'section':
                return 'Section';
            case 'position':
                return 'Position';
            case 'advice-module':
                return 'Advice Module';
            case 'advice-type':
                return 'Advice Type';
            default:
                return '';
        }
    }

    // 获取数据
    function fetchEntries() {
        fetch(`/api/${currentSection}`)
            .then(response => response.json())
            .then(entries => {
                console.log('Fetched entries:', entries); // 添加调试信息
                renderTable(entries);
            })
            .catch(error => console.error('Error fetching entries:', error));
    }

    // 渲染表格
    function renderTable(entries) {
        dataTableBody.innerHTML = '';
        console.log('Rendering entries:', entries); // 添加调试信息
        entries.forEach(entry => {
            console.log('Entry:', entry); // 添加调试信息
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

                if (currentSection === 'department') {
                    groupSelect.value = entry.groupID;
                } else if (currentSection === 'section') {
                    departmentSelect.value = entry.departmentID;
                }

                addButton.classList.add('hidden');
                updateButton.classList.remove('hidden');
            })
            .catch(error => console.error('Error fetching entry:', error));
    }

    // 添加条目
    function addEntry(data) {
        fetch(`/api/${currentSection}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(entry => {
            alert('条目已添加');
            entryIdInput.value = '';
            nameInput.value = '';
            groupSelectContainer.style.display = 'none';
            departmentSelectContainer.style.display = 'none';
            fetchEntries();
        })
        .catch(error => console.error('Error adding entry:', error));
    }

    // 更新条目
    function updateEntry(id, data) {
        fetch(`/api/${currentSection}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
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
            groupSelectContainer.style.display = 'none';
            departmentSelectContainer.style.display = 'none';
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

    // 加载 Groups
    function loadGroups() {
        groupSelect.innerHTML = '';
        fetch('/api/groups')
            .then(response => response.json())
            .then(groups => {
                groups.forEach(group => {
                    const option = document.createElement('option');
                    option.value = group.id;
                    option.textContent = group.name;
                    groupSelect.appendChild(option);
                });
            })
            .catch(error => console.error('Error fetching groups:', error));
    }

    // 加载 Departments
    function loadDepartments() {
        departmentSelect.innerHTML = '';
        fetch('/api/department')
            .then(response => response.json())
            .then(departments => {
                departments.forEach(department => {
                    const option = document.createElement('option');
                    option.value = department.id;
                    option.textContent = department.name;
                    departmentSelect.appendChild(option);
                });
            })
            .catch(error => console.error('Error fetching departments:', error));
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
