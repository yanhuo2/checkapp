document.addEventListener('DOMContentLoaded', () => {
    const positionId = $('#session-data').data('position-id');
    const userId = $('#session-data').data('user-id');
    console.log("Users.js: UserID: ", userId);
    console.log("Users.js: positionId: ", positionId);


    const form = document.getElementById('prompt-form');
    const adviceModuleIdInput = document.getElementById('advice-module-id');
    const saveButton = document.getElementById('save-prompt');
    const promptList = document.getElementById('prompt-list');
    var UpdatePrompt = false;
    saveButton.addEventListener('click', savePrompt);
    // 用户ID 从 EJS 模板中注入

    function fetchPrompts(userId) {
        const selectedAdviceModuleId = adviceModuleIdInput.value;

        console.log("UserID :", userId);
        console.log("selectedAdviceModuleId :", selectedAdviceModuleId);
        
        fetch(`/api/prompts/user/${userId}?adviceModuleId=${selectedAdviceModuleId}`)
            .then(response => response.json())
            .then(prompts => {
                console.log(prompts);
                promptList.innerHTML = '';

                if (prompts.length) {
                    console.log("Prompt Exist");
                    UpdatePrompt = true;
                    const adviceTypeInputs = document.querySelectorAll('.advice-type-input');
                    adviceTypeInputs.forEach(input => {
                        const adviceTypeId = input.getAttribute('data-advice-type-id');
                        const matchingPrompt = prompts.find(p => p.adviceTypeId == adviceTypeId);
                        if (matchingPrompt) {
                            input.value = matchingPrompt.prompt;
                            input.dataset.promptId = matchingPrompt.id; // 将 promptId 附加到 input 上
                        }
                    });
                }
            })
            .catch(error => console.error('Error fetching prompts:', error));
    }
    
    function fetchAdviceModules() {
        fetch('/api/advice-module')
            .then(response => response.json())
            .then(adviceModules => {
                adviceModuleIdInput.innerHTML = '<option value="">选择管理模块</option>';
                adviceModules.forEach(module => {
                    const option = document.createElement('option');
                    option.value = module.id;
                    option.textContent = module.name;
                    adviceModuleIdInput.appendChild(option);
                });
            })
            .catch(error => console.error('Error fetching advice modules:', error));
    }

    function fetchAdviceTypes() {
        fetch('/api/advice-type')
            .then(response => response.json())
            .then(adviceTypes => {
                window.adviceTypes = adviceTypes; // 存储 adviceTypes 到全局变量
            })
            .catch(error => console.error('Error fetching advice types:', error));
    }

    function generateAdviceTypeInputs(adviceModuleId) {
        fetch(`/api/advice-module-advice-type/${adviceModuleId}`)
            .then(response => response.json())
            .then(adviceTypeIds => {
                const adviceTypeContainer = document.getElementById('advice-type-container');
                adviceTypeContainer.innerHTML = '';

                adviceTypeIds.forEach(adviceTypeId => {
                    const adviceType = window.adviceTypes.find(type => type.id === adviceTypeId);
                    if (adviceType) {
                        const div = document.createElement('div');
                        div.innerHTML = `
                            <label>${adviceType.name}:</label>
                            <textarea class="advice-type-input height-2" data-advice-type-id="${adviceType.id}" placeholder="输入提示词"></textarea>
                        `;
                        adviceTypeContainer.appendChild(div);
                    }
                });
            })
            .catch(error => console.error('Error fetching advice types for module:', error));
    }

    function savePrompt(event) {
        event.preventDefault();
        const adviceModuleId = adviceModuleIdInput.value;

        const adviceTypeInputs = document.querySelectorAll('.advice-type-input');
        const payload = Array.from(adviceTypeInputs).map(input => ({
            id: input.dataset.promptId || null, // 添加 id 字段
            userId: userId,
            adviceModuleId: adviceModuleId,
            adviceTypeId: input.getAttribute('data-advice-type-id'),
            prompt: input.value
        }));

        console.log(UpdatePrompt);
        console.log(payload);

        if (UpdatePrompt) {
            // 发送 PUT 请求更新现有提示
            fetch(`/api/prompts`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            })
            .then(response => response.json())
            .then(data => {
                console.log('Prompt updated successfully:', data);
                showMessage();
                fetchPrompts(userId); // 刷新提示列表
            })
            .catch(error => console.error('Error updating prompt:', error));
        } else {
            // 发送 POST 请求创建新提示
            fetch(`/api/prompts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            })
            .then(response => response.json())
            .then(data => {
                console.log('Prompt created successfully:', data);
                fetchPrompts(userId); // 刷新提示列表
            })
            .catch(error => console.error('Error creating prompt:', error));
        }
    }

    // Fetch advice modules and types when the page loads
    fetchAdviceModules();
    fetchAdviceTypes();

    // Generate advice-type inputs when advice-module is selected
    adviceModuleIdInput.addEventListener('change', (event) => {
        const adviceModuleId = event.target.value;
        if (adviceModuleId) {
            generateAdviceTypeInputs(adviceModuleId);
            fetchPrompts(userId);
        } 
    });
});
