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
    const followupTaskDictSettingsLink = document.getElementById('followup-task-dict-settings-link');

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
    followupTaskDictSettingsLink.addEventListener('click', () => {
        // 跳转到随访任务类别设置页面
        window.location.href = '/followup-task-dict-settings';
    });


    // 建议类型id 名称映射
    const AdviceTypesMap = {}

    // 建议模板id 名称映射
    const AdviceModulesMap = {}


    // 表单提交事件
    addForm.addEventListener('submit', (event) => {
        event.preventDefault(); // 阻止默认的表单提交行为

        if (currentSection === 'checkin-type') {
            const name = document.getElementById('checkin-type-name').value.trim();
            const met = document.getElementById('met').value;
            const category = document.getElementById('category').value;
            const icon = document.getElementById('icon').value;
            const entryId = document.getElementById('entry-id').value;

            if (!name) return alert('类型名称不能为空');
            if (!met) return alert('Met值不能为空');
            if (!icon) return alert('SVG图标代码不能为空');

            const data = {
                name: name,
                met: parseFloat(met),
                category: category,
                icon: icon
            };

            if (entryId) {
                updateEntry(entryId, data);
            } else {
                addEntry(data);
            }
            return;
        }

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
        const sectionTitle = document.getElementById('department-title');
        if (sectionTitle) {
            sectionTitle.textContent = getSectionTitle(section);
        }

        // 清空表格内容
        const dataTableBody = document.getElementById('data-table-body');
        if (dataTableBody) {
            dataTableBody.innerHTML = '';
        }

        // 更新表格表头
        const tableHeader = document.getElementById('table-header');
        if (tableHeader) {
            if (section === 'checkin-type') {
                tableHeader.innerHTML = `
                    <th scope="col" width="80px">ID</th>
                    <th scope="col" width="120px">名称</th>
                    <th scope="col" width="100px">SVG图标</th>
                    <th scope="col" width="100px">Met值</th>
                    <th scope="col" width="80px">分类</th>
                    <th scope="col" width="120px">操作</th>
                `;
            } else if (section === 'advice-module-advice-type') {
                tableHeader.innerHTML = `
                    <th scope="col" width="80px">模块ID</th>
                    <th scope="col" width="150px">模块名称</th>
                    <th scope="col" width="80px">类型ID</th>
                    <th scope="col" width="150px">类型名称</th>
                    <th scope="col" width="120px">操作</th>
                `;
            } else {
                tableHeader.innerHTML = `
                    <th scope="col" width="80px">ID</th>
                    <th scope="col" width="120px">名称</th>
                    <th scope="col" width="120px">操作</th>
                `;
            }
        }

        // 高亮显示当前激活的按钮
        const allLinks = [
            document.getElementById('checkin-type-link'),
            document.getElementById('checkin-unit-link'),
            document.getElementById('checkin-interval-link'),
            document.getElementById('groups-link'),
            document.getElementById('campus-link'),
            document.getElementById('department-link'),
            document.getElementById('position-link'),
            document.getElementById('advice-module-link'),
            document.getElementById('advice-type-link'),
            document.getElementById('advice-module-advice-type-link'),
            document.getElementById('followup-task-dict-settings-link')
        ];

        allLinks.forEach(link => {
            if (link) link.classList.remove('active');
        });

        // 重置表单
        resetForm();

        // 获取表单元素
        const normalForm = document.getElementById('normal-form');
        const checkinTypeForm = document.getElementById('checkin-type-form');

        // 根据当前部分显示相应的表单
        if (normalForm && checkinTypeForm) {
            if (section === 'checkin-type') {
                normalForm.style.display = 'none';
                checkinTypeForm.style.display = 'block';

                // 激活打卡类型链接
                const checkinTypeLink = document.getElementById('checkin-type-link');
                if (checkinTypeLink) {
                    checkinTypeLink.classList.add('active');
                }
            } else {
                normalForm.style.display = 'flex';
                checkinTypeForm.style.display = 'none';

                // 根据不同部分激活相应的链接和加载数据
                switch (section) {
                    case 'checkin-unit':
                        const checkinUnitLink = document.getElementById('checkin-unit-link');
                        if (checkinUnitLink) checkinUnitLink.classList.add('active');
                        break;
                    case 'checkin-interval':
                        const checkinIntervalLink = document.getElementById('checkin-interval-link');
                        if (checkinIntervalLink) checkinIntervalLink.classList.add('active');
                        break;
                    case 'groups':
                        const groupsLink = document.getElementById('groups-link');
                        if (groupsLink) groupsLink.classList.add('active');
                        break;
                    case 'campus':
                        const campusLink = document.getElementById('campus-link');
                        if (campusLink) {
                            campusLink.classList.add('active');
                            loadGroups();
                        }
                        break;
                    case 'department':
                        const departmentLink = document.getElementById('department-link');
                        if (departmentLink) {
                            departmentLink.classList.add('active');
                            loadCampuses();
                        }
                        break;
                    case 'position':
                        const positionLink = document.getElementById('position-link');
                        if (positionLink) positionLink.classList.add('active');
                        break;
                    case 'advice-module':
                        const adviceModuleLink = document.getElementById('advice-module-link');
                        if (adviceModuleLink) adviceModuleLink.classList.add('active');
                        break;
                    case 'advice-type':
                        const adviceTypeLink = document.getElementById('advice-type-link');
                        if (adviceTypeLink) adviceTypeLink.classList.add('active');
                        break;
                    case 'advice-module-advice-type':
                        const adviceModuleAdviceTypeLink = document.getElementById('advice-module-advice-type-link');
                        if (adviceModuleAdviceTypeLink) {
                            adviceModuleAdviceTypeLink.classList.add('active');
                            await Promise.all([loadAdviceModules(), loadAdviceTypes()]);
                        }
                        break;
                }
            }
        }

        // 显示或隐藏相应的下拉菜单
        const containers = {
            'group-select-container': document.getElementById('group-select-container'),
            'campus-select-container': document.getElementById('campus-select-container'),
            'advice-module-select-container': document.getElementById('advice-module-select-container'),
            'advice-type-select-container': document.getElementById('advice-type-select-container')
        };

        Object.entries(containers).forEach(([id, container]) => {
            if (container) {
                container.style.display = 'none';
            }
        });

        // 根据当前部分显示相应的下拉菜单
        if (section === 'campus' && containers['group-select-container']) {
            containers['group-select-container'].style.display = 'block';
        }
        if (section === 'department' && containers['campus-select-container']) {
            containers['campus-select-container'].style.display = 'block';
        }
        if (section === 'advice-module-advice-type') {
            if (containers['advice-module-select-container']) {
                containers['advice-module-select-container'].style.display = 'block';
            }
            if (containers['advice-type-select-container']) {
                containers['advice-type-select-container'].style.display = 'block';
            }
            const nameInputContainer = document.getElementById('name-input-container');
            if (nameInputContainer) {
                nameInputContainer.style.display = 'none';
            }
        } else {
            const nameInputContainer = document.getElementById('name-input-container');
            if (nameInputContainer) {
                nameInputContainer.style.display = 'block';
            }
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
            console.log('Fetching entries for section:', currentSection);
            // 这些页面不需要用户数据
            const noUserDataSections = ['checkin-type', 'checkin-unit', 'checkin-interval', 'groups', 'campus', 'department', 'position', 'advice-module', 'advice-type', 'advice-module-advice-type'];

            const response = await fetch(`/api/${currentSection}`, {
                credentials: 'include',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`HTTP error! status: ${response.status}, message: ${errorText}`);
                throw new Error(`请求失败 (${response.status}): ${errorText}`);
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
        const tbody = document.getElementById('data-table-body');
        tbody.innerHTML = '';

        entries.forEach(entry => {
            const tr = document.createElement('tr');

            if (currentSection === 'checkin-type') {
                // 处理 met 值：如果是字符串则转换为数字，如果是 null 则显示 '-'
                const metValue = entry.met ? parseFloat(entry.met).toFixed(1) : '-';

                tr.innerHTML = `
                    <td class="text-center">${entry.ID}</td>
                    <td>${entry.name}</td>
                    <td class="text-center">
                        <div style="width: 24px; height: 24px; margin: auto;">
                            ${entry.icon || '-'}
                        </div>
                    </td>
                    <td class="text-center">${metValue}</td>
                    <td class="text-center">${entry.category === 'exercise' ? '运动' : (entry.category === 'diet' ? '饮食' : '-')}</td>
                    <td class="text-center">
                        <button class="btn btn-sm btn-primary edit-entry me-2" data-id="${entry.ID}">
                            <i class="fas fa-edit"></i> 编辑
                        </button>
                        <button class="btn btn-sm btn-danger delete-entry" data-id="${entry.ID}">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </td>
                `;
            } else if (currentSection === 'advice-module-advice-type') {
                // 使用映射获取模块名称和类型名称
                const moduleName = AdviceModulesMap[entry.adviceModuleId] || '未知模块';
                const typeName = AdviceTypesMap[entry.adviceTypeId] || '未知类型';

                tr.innerHTML = `
                    <td>${entry.adviceModuleId}</td>
                    <td>${moduleName}</td>
                    <td>${entry.adviceTypeId}</td>
                    <td>${typeName}</td>
                    <td>
                        <button class="btn btn-primary btn-sm edit-entry" 
                                data-module-id="${entry.adviceModuleId}" 
                                data-type-id="${entry.adviceTypeId}">
                            编辑
                        </button>
                        <button class="btn btn-danger btn-sm delete-entry" 
                                data-module-id="${entry.adviceModuleId}" 
                                data-type-id="${entry.adviceTypeId}">
                            删除
                        </button>
                    </td>
                `;
            } else {
                tr.innerHTML = `
                    <td>${entry.ID}</td>
                    <td>${entry.name}</td>
                    <td>
                        <button class="btn btn-primary btn-sm edit-entry" data-id="${entry.ID}">
                            编辑
                        </button>
                        <button class="btn btn-danger btn-sm delete-entry" data-id="${entry.ID}">
                            删除
                        </button>
                    </td>
                `;
            }

            tbody.appendChild(tr);
        });

        // 添加编辑按钮的事件监听器
        document.querySelectorAll('.edit-entry').forEach(button => {
            button.addEventListener('click', async (e) => {
                if (currentSection === 'advice-module-advice-type') {
                    const moduleId = e.currentTarget.getAttribute('data-module-id');
                    const typeId = e.currentTarget.getAttribute('data-type-id');
                    fetchEntry(moduleId, typeId);
                } else {
                    const id = e.currentTarget.getAttribute('data-id');
                    const entry = entries.find(e => e.ID === parseInt(id));

                    // 填充表单
                    document.getElementById('entry-id').value = entry.ID;
                    if (currentSection === 'checkin-type') {
                        document.getElementById('checkin-type-name').value = entry.name;
                        document.getElementById('icon').value = entry.icon || '';
                        document.getElementById('met').value = entry.met || '';
                        document.getElementById('category').value = entry.category || 'exercise';
                        // 更新图标预览
                        const iconPreview = document.getElementById('icon-preview');
                        if (iconPreview) {
                            iconPreview.innerHTML = entry.icon || '';
                        }

                        // 显示更新和取消按钮，隐藏添加按钮
                        const addButton = document.getElementById('add-button');
                        const updateButton = document.getElementById('update-button');
                        const cancelButton = document.getElementById('cancel-button');

                        if (addButton) addButton.style.display = 'none';
                        if (updateButton) updateButton.style.display = 'inline-block';
                        if (cancelButton) cancelButton.style.display = 'inline-block';
                    } else {
                        document.getElementById('name').value = entry.name;
                    }
                }
            });
        });

        // 添加删除按钮的事件监听器
        document.querySelectorAll('.delete-entry').forEach(button => {
            button.addEventListener('click', async (e) => {
                if (currentSection === 'advice-module-advice-type') {
                    const moduleId = e.currentTarget.getAttribute('data-module-id');
                    const typeId = e.currentTarget.getAttribute('data-type-id');
                    deleteEntry(moduleId, typeId);
                } else {
                    const id = e.currentTarget.getAttribute('data-id');
                    deleteEntry(id);
                }
            });
        });
    }

    // 获取单个条目
    async function fetchEntry(id, typeId) {
        if (currentSection === 'checkin-type') {
            try {
                const response = await fetch(`/api/${currentSection}/${id}`);
                const entry = await response.json();

                document.getElementById('checkin-type-name').value = entry.name;
                document.getElementById('icon').value = entry.icon || '';
                document.getElementById('met').value = entry.met || '';
                document.getElementById('category').value = entry.category || 'exercise';
                document.getElementById('icon-preview').innerHTML = entry.icon || '';
                document.getElementById('entry-id').value = entry.ID;

                // 显示更新和取消按钮
                const addButton = document.getElementById('add-button');
                const updateButton = document.getElementById('update-button');
                const cancelButton = document.getElementById('cancel-button');

                if (addButton) addButton.style.display = 'none';
                if (updateButton) updateButton.style.display = 'inline-block';
                if (cancelButton) cancelButton.style.display = 'inline-block';
            } catch (error) {
                console.error('Error fetching entry:', error);
                alert('获取数据失败，请重试');
            }
        } else if (currentSection === 'advice-module-advice-type') {
            try {
                const response = await fetch(`/api/${currentSection}/${id}/${typeId}`);
                const entry = await response.json();

                adviceModuleSelect.value = entry.adviceModuleId;
                adviceTypeSelect.value = entry.adviceTypeId;

                addButton.style.display = 'none';
                updateButton.style.display = 'block';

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
                    fetchEntries();
                })
                .catch(error => {
                    console.error('Error adding entry:', error);
                    alert('添加失败，请检查是否已存在相同的关联');
                });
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
                    alert('更新成功');
                    entryIdInput.value = '';
                    adviceModuleSelect.value = '';
                    adviceTypeSelect.value = '';
                    addButton.style.display = 'flex';
                    updateButton.style.display = 'none';
                    fetchEntries();
                })
                .catch(error => {
                    console.error('Error updating entry:', error);
                    alert('更新失败，请检查是否已存在相同的关联');
                });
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
                    alert('更新成功');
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
                // 确保id和typeId都是数字
                const moduleId = parseInt(id, 10);
                const adviceTypeId = parseInt(typeId, 10);
                if (isNaN(moduleId) || isNaN(adviceTypeId)) {
                    throw new Error('无效的模块ID或类型ID');
                }
                url = `/api/${currentSection}/${moduleId}/${adviceTypeId}`;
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
            alert('删除失败: ' + error.message);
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

    // 默认加载第一个部分（仅在Setup页面）
    if (window.location.pathname === '/Setup') {
        // 检查URL参数中是否有section参数
        const urlParams = new URLSearchParams(window.location.search);
        const section = urlParams.get('section');

        if (section) {
            loadSection(section);
        } else {
            loadSection('checkin-type');
        }
    }

    // 移除 updateButton 的点击事件监听器，直接在表单提交事件中调用 updateEntry 函数
    updateButton.addEventListener('click', (event) => {
        event.preventDefault(); // 阻止按钮的默认行为

        if (currentSection === 'checkin-type') {
            const entryId = document.getElementById('entry-id').value;
            const name = document.getElementById('checkin-type-name').value.trim();
            const met = document.getElementById('met').value;
            const category = document.getElementById('category').value;
            const icon = document.getElementById('icon').value;

            if (!name || !met || !icon || !category) {
                alert('请填写所有必填字段');
                return;
            }

            const data = {
                name: name,
                met: parseFloat(met),
                category: category,
                icon: icon
            };

            updateEntry(entryId, data);
        } else {
            const entryId = entryIdInput.value;
            const name = nameInput.value;
            const adviceTypeId = adviceTypeSelect?.value;

            if (entryId && (name || adviceTypeId)) {
                addForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            } else {
                alert('条目 ID 或名称未正确设置');
            }
        }
    });

    // 添加事件监听器到编辑和删除按钮
    function addTableEventListeners() {
        const editButtons = document.querySelectorAll('.edit-entry');
        const deleteButtons = document.querySelectorAll('.delete-entry');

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

    // 重置表单
    function resetForm() {
        // 清空表单字段
        document.getElementById('entry-id').value = '';
        document.getElementById('current-type-id').value = '';

        // 获取当前部分的表单元素
        const normalForm = document.getElementById('normal-form');
        const checkinTypeForm = document.getElementById('checkin-type-form');

        if (currentSection === 'checkin-type') {
            // 重置打卡类型表单
            if (checkinTypeForm) {
                const nameInput = document.getElementById('checkin-type-name');
                const metInput = document.getElementById('met');
                const iconInput = document.getElementById('icon');
                const iconPreview = document.getElementById('icon-preview');

                if (nameInput) nameInput.value = '';
                if (metInput) metInput.value = '';
                if (iconInput) iconInput.value = '';
                if (iconPreview) iconPreview.innerHTML = '';

                // 重置按钮状态
                const addButton = document.getElementById('add-button');
                const updateButton = document.getElementById('update-button');
                const cancelButton = document.getElementById('cancel-button');

                if (addButton) addButton.style.display = 'inline-block';
                if (updateButton) updateButton.style.display = 'none';
                if (cancelButton) cancelButton.style.display = 'none';
            }
        } else {
            // 重置普通表单
            if (normalForm) {
                const nameInput = document.getElementById('name');
                if (nameInput) nameInput.value = '';

                // 重置特定部分的下拉菜单
                if (currentSection === 'department') {
                    const campusSelect = document.getElementById('campus-id');
                    if (campusSelect) campusSelect.value = '';
                } else if (currentSection === 'campus') {
                    const groupSelect = document.getElementById('group-id');
                    if (groupSelect) groupSelect.value = '';
                } else if (currentSection === 'advice-module-advice-type') {
                    const moduleSelect = document.getElementById('advice-module-id');
                    const typeSelect = document.getElementById('advice-type-id');
                    if (moduleSelect) moduleSelect.value = '';
                    if (typeSelect) typeSelect.value = '';
                }

                // 重置按钮状态
                const addButton = document.getElementById('add-button');
                const updateButton = document.getElementById('update-button');

                if (addButton) addButton.style.display = 'inline-block';
                if (updateButton) updateButton.style.display = 'none';
            }
        }
    }

    // 添加取消按钮事件监听器
    document.getElementById('cancel-button').addEventListener('click', () => {
        resetForm();
    });

    // 添加图标预览功能
    document.getElementById('icon').addEventListener('input', function () {
        const previewDiv = document.getElementById('icon-preview');
        previewDiv.innerHTML = this.value;
    });

    // 提交表单
    async function submitForm(event) {
        event.preventDefault();

        let formData = {};
        let url = '';

        if (currentSection === 'checkin-type') {
            const nameInput = document.getElementById('checkin-type-name');
            const metInput = document.getElementById('met');
            const iconInput = document.getElementById('icon');

            // 验证所有必填字段
            if (!nameInput.value || !metInput.value || !iconInput.value) {
                alert('请填写所有必填字段');
                return;
            }

            // 验证Met值范围
            const metValue = parseFloat(metInput.value);
            if (isNaN(metValue) || metValue < 0 || metValue > 20) {
                alert('Met值必须在0-20之间');
                return;
            }

            formData = {
                name: nameInput.value,
                met: metValue,
                icon: iconInput.value
            };
            url = '/api/checkin-type';
        } else {
            const nameInput = document.getElementById('name');

            // 验证名称字段
            if (!nameInput.value) {
                alert('请填写名称');
                return;
            }

            formData = { name: nameInput.value };

            // 根据不同部分设置不同的URL
            switch (currentSection) {
                case 'checkin-unit': url = '/api/checkin-unit'; break;
                case 'checkin-interval': url = '/api/checkin-interval'; break;
                case 'groups': url = '/api/groups'; break;
                case 'campus': url = '/api/campus'; break;
                case 'department': url = '/api/department'; break;
                case 'position': url = '/api/position'; break;
                case 'advice-module': url = '/api/advice-module'; break;
                case 'advice-type': url = '/api/advice-type'; break;
                case 'advice-module-advice-type':
                    const moduleId = document.getElementById('advice-module-select').value;
                    const typeId = document.getElementById('advice-type-select').value;
                    if (!moduleId || !typeId) {
                        alert('请选择管理模块和建议类型');
                        return;
                    }
                    formData = { moduleId, typeId };
                    url = '/api/advice-module-advice-type';
                    break;
                default:
                    alert('未知的部分');
                    return;
            }
        }

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // 重置表单并重新加载数据
            resetForm();
            await loadData();
        } catch (error) {
            console.error('Error:', error);
            alert('提交失败，请重试');
        }
    }
});
