document.addEventListener('DOMContentLoaded', () => {
    const checkinTypeLink = document.getElementById('checkin-type-link');
    const checkinUnitLink = document.getElementById('checkin-unit-link');
    const checkinIntervalLink = document.getElementById('checkin-interval-link');
    const groupsLink = document.getElementById('groups-link');
    const campusLink = document.getElementById('campus-link');
    const departmentLink = document.getElementById('department-link');
    const positionLink = document.getElementById('position-link');
    const adviceModuleLink = document.getElementById('advice-module-link');
    const adviceTypeLink = document.getElementById('advice-type-link');
    const adviceModuleAdviceTypeLink = document.getElementById('advice-module-advice-type-link');

    const sectionTitle = document.getElementById('department-title');
    const dataTableBody = document.getElementById('data-table-body');
    const addForm = document.getElementById('add-form');
    const nameInput = document.getElementById('name');
    const entryIdInput = document.getElementById('entry-id');
    const addButton = document.getElementById('add-button');
    const updateButton = document.getElementById('update-button');

    const groupSelectContainer = document.getElementById('group-select-container');
    const campusSelectContainer = document.getElementById('campus-select-container');
    const groupSelect = document.getElementById('group-id');
    const campusSelect = document.getElementById('campus-id');
    const departmentSelect = document.getElementById('department-id');

    const adviceModuleSelectContainer = document.getElementById('advice-module-select-container');
    const adviceTypeSelectContainer = document.getElementById('advice-type-select-container');
    const adviceModuleSelect = document.getElementById('advice-module-id');
    const adviceTypeSelect = document.getElementById('advice-type-id');

    let currentSection = '';

    // 导航栏点击事件
    checkinTypeLink.addEventListener('click', () => loadSection('checkin-type'));
    checkinUnitLink.addEventListener('click', () => loadSection('checkin-unit'));
    checkinIntervalLink.addEventListener('click', () => loadSection('checkin-interval'));
    groupsLink.addEventListener('click', () => loadSection('groups'));
    campusLink.addEventListener('click', () => loadSection('campus'));
    departmentLink.addEventListener('click', () => loadSection('department'));
    positionLink.addEventListener('click', () => loadSection('position'));
    adviceModuleLink.addEventListener('click', () => loadSection('advice-module'));
    adviceTypeLink.addEventListener('click', () => loadSection('advice-type'));
    adviceModuleAdviceTypeLink.addEventListener('click', () => loadSection('advice-module-advice-type'));


    // 建议类型id 名称映射
    const AdviceTypesMap = {}

    // 建议模板id 名称映射
    const AdviceModulesMap = {}


    // 表单提交事件
    addForm.addEventListener('submit', (event) => {
        event.preventDefault(); // 阻止默认的表单提交行为

        let data = {};

        if (currentSection === 'advice-module-advice-type') {
            const adviceModuleId = parseInt(adviceModuleSelect.value, 10);
            const adviceTypeId = parseInt(adviceTypeSelect.value, 10);
            if (!adviceModuleId) return alert('请选择管理模块');
            if (!adviceTypeId) return alert('请选择建议类型');
            data = {
                adviceModuleId: adviceModuleId,
                adviceTypeId: adviceTypeId
            };
        } else {
            const name = nameInput.value.trim();
            if (!name) return alert('名称不能为空');
            data.name = name;

            if (currentSection === 'campus') {
                const groupId = groupSelect.value;
                if (!groupId) return alert('Group ID 不能为空');
                data.groupId = parseInt(groupId, 10);
            } else if (currentSection === 'department') {
                const campusId = campusSelect.value;
                if (!campusId) return alert('Campus ID 不能为空');
                data.campusId = parseInt(campusId, 10);
            }
        }

        const entryId = entryIdInput.value;

        if (entryId) {
            updateEntry(entryId, data);
        } else {
            addEntry(data);
        }
    });

    // 加载指定部分的数据
    async function loadSection(section) {
        currentSection = section;
        sectionTitle.textContent = getSectionTitle(section);
        dataTableBody.innerHTML = '';

        // 高亮显示当前激活的按钮
        checkinTypeLink.classList.remove('active');
        checkinUnitLink.classList.remove('active');
        checkinIntervalLink.classList.remove('active');
        groupsLink.classList.remove('active');
        campusLink.classList.remove('active');
        departmentLink.classList.remove('active');
        positionLink.classList.remove('active');
        adviceModuleLink.classList.remove('active');
        adviceTypeLink.classList.remove('active');
        adviceModuleAdviceTypeLink.classList.remove('active');

        if (section === 'checkin-type') {
            checkinTypeLink.classList.add('active');
        } else if (section === 'checkin-unit') {
            checkinUnitLink.classList.add('active');
        } else if (section === 'checkin-interval') {
            checkinIntervalLink.classList.add('active');
        } else if (section === 'groups') {
            groupsLink.classList.add('active');
        } else if (section === 'campus') {
            campusLink.classList.add('active');
            loadGroups();
        } else if (section === 'department') {
            departmentLink.classList.add('active');
            loadCampuses();
        } else if (section === 'position') {
            positionLink.classList.add('active');
        } else if (section === 'advice-module') {
            adviceModuleLink.classList.add('active');
        } else if (section === 'advice-type') {
            adviceTypeLink.classList.add('active');
        } else if (section === 'advice-module-advice-type') {
            adviceModuleAdviceTypeLink.classList.add('active');
            // 先加载管理模块和建议类型数据，再加载关联数据
            await Promise.all([loadAdviceModules(), loadAdviceTypes()]);
        }

        // 显示或隐藏相应的下拉菜单
        console.log(currentSection, 'currentSection');
        groupSelectContainer.style.display = currentSection === 'campus' ? 'block' : 'none';
        campusSelectContainer.style.display = currentSection === 'department' ? 'block' : 'none';
        adviceModuleSelectContainer.style.display = currentSection === 'advice-module-advice-type' ? 'block' : 'none';
        adviceTypeSelectContainer.style.display = currentSection === 'advice-module-advice-type' ? 'block' : 'none';

        // 隐藏不需要的输入字段
        if (currentSection === 'advice-module-advice-type') {
            document.querySelector('label[for="name"]').style.display = 'none';
            document.querySelector('input[name="name"]').style.display = 'none';
        } else {
            document.querySelector('label[for="name"]').style.display = 'block';
            document.querySelector('input[name="name"]').style.display = 'block';
        }

        // 加载数据
        fetchEntries();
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
                return '集团';
            case 'campus':
                return '院区';
            case 'department':
                return '部门';
            case 'position':
                return '职务';
            case 'advice-module':
                return '管理模块';
            case 'advice-type':
                return '建议类型';
            case 'advice-module-advice-type':
                return '建议类型-管理模块关联表';
            default:
                return '';
        }
    }

    // 获取数据
    async function fetchEntries() {
        try {
            const response = await fetch(`/api/${currentSection}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const entries = await response.json();
            console.log('Fetched entries:', entries);
            renderTable(entries);
        } catch (error) {
            console.error('Error fetching entries:', error);
            alert('获取数据失败，请检查网络连接');
        }
    }

    // 渲染表格
    function renderTable(entries) {
        dataTableBody.innerHTML = '';
        console.log('Rendering entries:', entries);

        // 修改表头
        const tableHeaders = document.querySelector('#data-table thead tr');
        if (currentSection === 'advice-module-advice-type') {
            tableHeaders.innerHTML = `
                <th scope="col" width="100px">管理模块</th>
                <th scope="col" width="100px">建议类型</th>
                <th scope="col" width="100px">操作</th>
            `;
        } else {
            tableHeaders.innerHTML = `
                <th scope="col" width="100px">ID</th>
                <th scope="col" width="100px">名称</th>
                <th scope="col" width="100px">操作</th>
            `;
        }

        entries.forEach(entry => {
            console.log('Entry:', entry);
            const row = document.createElement('tr');
            if (currentSection === 'advice-module-advice-type') {
                const moduleName = AdviceModulesMap[entry.adviceModuleId] || `模块 ${entry.adviceModuleId}`;
                const typeName = AdviceTypesMap[entry.adviceTypeId] || `类型 ${entry.adviceTypeId}`;
                row.innerHTML = `
                    <td class="px-6 py-4">${moduleName}</td>
                    <td class="px-6 py-4">${typeName}</td>
                    <td class="px-6 py-4">
                        <button data-module-id="${entry.adviceModuleId}" data-type-id="${entry.adviceTypeId}" class="error-color border-node edit-button text-blue-500 hover:text-blue-700">编辑</button>
                        <button data-module-id="${entry.adviceModuleId}" data-type-id="${entry.adviceTypeId}" class="error-bs border-node delete-button text-red-500 hover:text-red-700">删除</button>
                    </td>
                `;
            } else {
                row.innerHTML = `
                    <td class="px-6 py-4">${entry.ID}</td>
                    <td class="px-6 py-4">${entry.name}</td>
                    <td class="px-6 py-4">
                        <button data-id="${entry.ID}" class="border-node error-bs edit-button text-blue-500 hover:text-blue-700">编辑</button>
                        <button data-id="${entry.ID}" class="border-node error-color delete-button text-red-500 hover:text-red-700">删除</button>
                    </td>
                `;
            }
            dataTableBody.appendChild(row);
        });

        // 添加事件监听器到编辑和删除按钮
        const editButtons = document.querySelectorAll('.edit-button');
        const deleteButtons = document.querySelectorAll('.delete-button');

        editButtons.forEach(button => {
            button.addEventListener('click', () => {
                if (currentSection === 'advice-module-advice-type') {
                    const moduleId = button.getAttribute('data-module-id');
                    const typeId = button.getAttribute('data-type-id');
                    fetchEntry(moduleId, typeId);
                } else {
                    const id = button.getAttribute('data-id');
                    fetchEntry(id);
                }
            });
        });

        deleteButtons.forEach(button => {
            button.addEventListener('click', () => {
                if (currentSection === 'advice-module-advice-type') {
                    const moduleId = button.getAttribute('data-module-id');
                    const typeId = button.getAttribute('data-type-id');
                    deleteEntry(moduleId, typeId);
                } else {
                    const id = button.getAttribute('data-id');
                    deleteEntry(id);
                }
            });
        });
    }

    // 获取单个条目
    async function fetchEntry(id, typeId) {
        if (currentSection === 'advice-module-advice-type') {
            try {
                const response = await fetch(`/api/${currentSection}/${id}/${typeId}`);
                const entry = await response.json();
                
                // 设置选择框的值
                adviceModuleSelect.value = entry.adviceModuleId;
                adviceTypeSelect.value = entry.adviceTypeId;
                
                // 显示更新按钮，隐藏添加按钮
                addButton.style.display = 'none';
                updateButton.style.display = 'block';
                
                // 存储当前编辑的记录ID
                entryIdInput.value = entry.adviceModuleId;
                document.getElementById('current-type-id').value = entry.adviceTypeId;
            } catch (error) {
                console.error('Error fetching entry:', error);
            }
        } else {
            try {
                const response = await fetch(`/api/${currentSection}/${id}`);
                const entry = await response.json();
                
                nameInput.value = entry.name;
                entryIdInput.value = entry.ID;
                
                if (currentSection === 'campus' && entry.groupId) {
                    groupSelect.value = entry.groupId;
                } else if (currentSection === 'department' && entry.campusId) {
                    campusSelect.value = entry.campusId;
                }
                
                addButton.style.display = 'none';
                updateButton.style.display = 'block';
            } catch (error) {
                console.error('Error fetching entry:', error);
            }
        }
    }

    // 添加条目
    function addEntry(data) {
        if (currentSection === 'advice-module-advice-type') {
            fetch(`/api/advice-module-advice-type`, {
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
                    adviceModuleSelect.value = '';
                    adviceTypeSelect.value = '';
                    adviceModuleSelectContainer.style.display = 'none';
                    adviceTypeSelectContainer.style.display = 'none';
                    fetchEntries();
                })
                .catch(error => console.error('Error adding entry:', error));
        } else {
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
                    campusSelectContainer.style.display = 'none';
                    fetchEntries();
                })
                .catch(error => console.error('Error adding entry:', error));
        }
    }

    // 更新条目
    function updateEntry(id, data) {
        if (currentSection === 'advice-module-advice-type') {
            fetch(`/api/advice-module-advice-type/${id}/${data.adviceTypeId}`, {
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
                    adviceModuleSelect.value = '';
                    adviceTypeSelect.value = '';
                    adviceModuleSelectContainer.style.display = 'none';
                    adviceTypeSelectContainer.style.display = 'none';
                    addButton.style.display = 'flex';
                    updateButton.style.display = 'none';
                    fetchEntries();
                })
                .catch(error => console.error('Error updating entry:', error));
        } else {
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
                    campusSelectContainer.style.display = 'none';
                    addButton.style.display = 'flex';
                    updateButton.style.display = 'none';
                    fetchEntries();
                })
                .catch(error => console.error('Error updating entry:', error));
        }
    }

    // 删除条目
    async function deleteEntry(id, typeId) {
        if (!confirm('确定要删除这条记录吗？')) {
            return;
        }

        try {
            let url;
            if (currentSection === 'advice-module-advice-type') {
                url = `/api/${currentSection}/${id}/${typeId}`;
            } else {
                url = `/api/${currentSection}/${id}`;
            }

            const response = await fetch(url, {
                method: 'DELETE',
            });

            if (response.ok) {
                alert('删除成功');
                fetchEntries();
            } else {
                const error = await response.json();
                alert(`删除失败: ${error.message}`);
            }
        } catch (error) {
            console.error('Error deleting entry:', error);
            alert('删除失败，请检查网络连接');
        }
    }

    // 加载 Advice Modules
    async function loadAdviceModules() {
        try {
            const response = await fetch('/api/advice-module');
            const modules = await response.json();
            adviceModuleSelect.innerHTML = '<option value="">请选择管理模块</option>';
            modules.forEach(module => {
                AdviceModulesMap[module.ID] = module.name;
                const option = document.createElement('option');
                option.value = module.ID;
                option.textContent = module.name;
                adviceModuleSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading advice modules:', error);
        }
    }

    // 加载 Advice Types
    async function loadAdviceTypes() {
        try {
            const response = await fetch('/api/advice-type');
            const types = await response.json();
            adviceTypeSelect.innerHTML = '<option value="">请选择建议类型</option>';
            types.forEach(type => {
                AdviceTypesMap[type.ID] = type.name;
                const option = document.createElement('option');
                option.value = type.ID;
                option.textContent = type.name;
                adviceTypeSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading advice types:', error);
        }
    }

    // 加载 Groups
    function loadGroups() {
        groupSelect.innerHTML = '';
        fetch('/api/groups')
            .then(response => response.json())
            .then(groups => {
                groups.forEach(group => {
                    const option = document.createElement('option');
                    option.value = group.ID;
                    option.textContent = group.name;
                    groupSelect.appendChild(option);
                });
            })
            .catch(error => console.error('Error fetching groups:', error));
    }

    // 加载 Campuses
    function loadCampuses() {
        campusSelect.innerHTML = '';
        fetch('/api/campus')
            .then(response => response.json())
            .then(campuses => {
                campuses.forEach(campus => {
                    const option = document.createElement('option');
                    option.value = campus.ID;
                    option.textContent = campus.name;
                    campusSelect.appendChild(option);
                });
            })
            .catch(error => console.error('Error fetching campuses:', error));
    }

    // 加载 Departments
    function loadDepartments() {
        departmentSelect.innerHTML = '';
        fetch('/api/department')
            .then(response => response.json())
            .then(departments => {
                departments.forEach(department => {
                    const option = document.createElement('option');
                    option.value = department.ID;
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
        const adviceTypeId = adviceTypeSelect.value;

        if (entryId && (name || adviceTypeId)) {
            addForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        } else {
            alert('条目 ID 或名称未正确设置');
        }
    });
});
