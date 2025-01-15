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

        console.log("fetchPrompts - UserID:", userId);
        console.log("fetchPrompts - Session UserID:", $('#session-data').data('user-id'));
        console.log("fetchPrompts - AdviceModuleId:", selectedAdviceModuleId);
        
        if (!userId) {
            console.error("Error: userId is undefined or empty");
            return;
        }
        
        fetch(`/api/prompts/user?userId=${userId}&adviceModuleId=${selectedAdviceModuleId}`)
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => Promise.reject(err));
                }
                return response.json();
            })
            .then(prompts => {
                console.log(prompts);
                promptList.innerHTML = '';

                if (prompts.length) {
                    // console.log("Prompt Exist");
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

                // 添加全宽度 Textarea
                const fullWidthTextarea = document.createElement('div');
                fullWidthTextarea.style.position = 'relative';
                fullWidthTextarea.style.marginBottom = '20px';
                fullWidthTextarea.innerHTML = `
                    <textarea style="width: 100%; height: 130px;" advice-userprompt-id="UserPrompt">BMI偏高 ||| 甘油三脂偏高 ||| 脂肪肝 ||| 全血粘度1偏高 ||| 葡萄糖偏高 ||| 全血低切相对指数偏高 ||| 血沉方程K值偏高 ||| 全血粘度50偏高 ||| 红细胞偏高 ||| 双肾结石 ||| 单核细胞数偏高 ||| 全血粘度5偏高 ||| 1、收缩压：152，偏高,该指标异常，参考值：90-140 2、舒张压：103，偏高,该指标异常，参考值：60-90 ||| 全血高切相对指数偏高 ||| 全血低切还原粘度偏高 ||| 全血粘度150偏高 ||| 谷丙转氨酶偏高 ||| 全血粘度200偏高</textarea>
                `;
                adviceTypeContainer.appendChild(fullWidthTextarea);

                adviceTypeIds.forEach(adviceTypeId => {
                    const adviceType = window.adviceTypes.find(type => type.id === adviceTypeId);
                    if (adviceType) {
                        const div = document.createElement('div');
                        div.style.position = 'relative';
                        div.style.marginBottom = '20px';
                        div.style.marginTop = '80px';
                        div.innerHTML = `
                            <label style="position: absolute; top: -30px; left: 0;">${adviceType.name}:</label>
                            <button style="position: absolute; top: -50px; left: 100px;" advice-button-id="${adviceType.id}">测试提示词</button>
                            <textarea class="advice-type-input height-2" data-advice-type-id="${adviceType.id}" placeholder="输入提示词" style="width: 50%; height: 400px; margin-right: 2%;"></textarea>
                            <textarea class="advice-type-name" readonly style="width: 45%; height: 400px;" advice-result-id="${adviceType.id}">Result</textarea>
                        `;
                        adviceTypeContainer.appendChild(div);

                        // 添加点击事件监听器
                        const button = div.querySelector(`button[advice-button-id="${adviceType.id}"]`);
                        button.addEventListener('click', () => {
                            const loadingGif = document.querySelector('#loading-gif');
                            loadingGif.style.display = 'block'; // 显示加载动画
                            const SystemPrompt = document.querySelector(`textarea[data-advice-type-id="${adviceType.id}"]`).value;
                            const userPrompt = document.querySelector('textarea[advice-userprompt-id="UserPrompt"]').value;
                            const adviceTypeId = adviceType.id;
                            const resultTextarea = document.querySelector(`textarea[advice-result-id="${adviceType.id}"]`);
                            resultTextarea.value = `等待生成新结果。。。`;
                            fetch('/AI_query', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({
                                    systemPrompt: SystemPrompt,
                                    userPrompt: userPrompt,
                                    AdviceTypeID: adviceTypeId
                                })
                            })
                            .then(response => response.json())
                            .then(data => {
                                const resultTextarea = document.querySelector(`textarea[advice-result-id="${adviceType.id}"]`);
                                resultTextarea.value = `${data.Result}`;
                                loadingGif.style.display = 'none'; // 隐藏加载动画
                            })
                            .catch(error => {
                                console.error('Error fetching AI query:', error);
                                loadingGif.style.display = 'none'; // 隐藏加载动画
                            });
                        });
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
