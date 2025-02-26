document.addEventListener('DOMContentLoaded', () => {
    // 从session-data元素获取用户ID和职位ID
    const sessionData = document.getElementById('session-data');
    if (!sessionData) {
        console.error('Session data element not found');
        return;
    }

    const userId = sessionData.getAttribute('data-user-id');
    const positionId = sessionData.getAttribute('data-position-id');

    if (!userId) {
        console.error('User ID not found in session data');
        showMessage('用户未登录或会话已过期', 'error');
        return;
    }

    console.log("Session data loaded - UserID:", userId, "PositionID:", positionId);

    const form = document.getElementById('prompt-form');
    const adviceModuleIdInput = document.getElementById('advice-module-id');
    const saveButton = document.getElementById('save-prompt');
    const promptList = document.getElementById('prompt-list');
    
    saveButton.addEventListener('click', savePrompt);

    function fetchPrompts(selectedAdviceModuleId) {
        console.log("fetchPrompts - UserID:", userId);
        console.log("fetchPrompts - AdviceModuleId:", selectedAdviceModuleId);
        
        if (!selectedAdviceModuleId) {
            console.log("No advice module selected");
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
                console.log("Fetched prompts:", prompts);
                promptList.innerHTML = '';

                if (prompts.length) {
                    const adviceTypeInputs = document.querySelectorAll('.advice-type-input');
                    adviceTypeInputs.forEach(input => {
                        const adviceTypeId = input.getAttribute('data-advice-type-id');
                        const matchingPrompt = prompts.find(p => p.adviceTypeId == adviceTypeId);
                        if (matchingPrompt) {
                            input.value = matchingPrompt.prompt;
                            input.dataset.promptId = matchingPrompt.ID; // 使用大写的ID
                        }
                    });
                }
            })
            .catch(error => {
                console.error('Error fetching prompts:', error);
                showMessage('获取提示词失败', 'error');
            });
    }

    function fetchAdviceModules() {
        fetch('/api/advice-module')
            .then(response => response.json())
            .then(adviceModules => {
                adviceModuleIdInput.innerHTML = '<option value="">选择管理模块</option>';
                adviceModules.forEach(module => {
                    const option = document.createElement('option');
                    option.value = module.ID;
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
                    const adviceType = window.adviceTypes.find(type => type.ID === adviceTypeId);
                    if (adviceType) {
                        const div = document.createElement('div');
                        div.style.position = 'relative';
                        div.style.marginBottom = '20px';
                        div.style.marginTop = '80px';
                        div.innerHTML = `
                            <label style="position: absolute; top: -30px; left: 0;">${adviceType.name}:</label>
                            <button style="position: absolute; top: -50px; left: 100px;" advice-button-id="${adviceType.ID}">测试提示词</button>
                            <textarea class="advice-type-input height-2" data-advice-type-id="${adviceType.ID}" placeholder="输入提示词" style="width: 50%; height: 400px; margin-right: 2%;"></textarea>
                            <textarea class="advice-type-name" readonly style="width: 45%; height: 400px;" advice-result-id="${adviceType.ID}">Result</textarea>
                        `;
                        adviceTypeContainer.appendChild(div);

                        // 添加点击事件监听器
                        const button = div.querySelector(`button[advice-button-id="${adviceType.ID}"]`);
                        button.addEventListener('click', () => {
                            const loadingGif = document.querySelector('#loading-gif');
                            loadingGif.style.display = 'block'; // 显示加载动画
                            const SystemPrompt = document.querySelector(`textarea[data-advice-type-id="${adviceType.ID}"]`).value;
                            const userPrompt = document.querySelector('textarea[advice-userprompt-id="UserPrompt"]').value;
                            const adviceTypeId = adviceType.ID;
                            const resultTextarea = document.querySelector(`textarea[advice-result-id="${adviceType.ID}"]`);
                            resultTextarea.value = `正在生成中，请稍候...`;
                            
                            // 设置超时处理
                            const timeoutId = setTimeout(() => {
                                loadingGif.style.display = 'none';
                                resultTextarea.value = `请求超时，请稍后重试。`;
                                showMessage('AI生成请求超时，请稍后重试', 'warning');
                            }, 150000); // 150秒超时（2分半）
                            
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
                            .then(response => {
                                clearTimeout(timeoutId); // 清除超时计时器
                                
                                if (!response.ok) {
                                    if (response.status === 504) {
                                        throw new Error('服务器处理超时，请稍后重试');
                                    }
                                    return response.text().then(text => {
                                        try {
                                            return JSON.parse(text);
                                        } catch (e) {
                                            throw new Error(`服务器错误 (${response.status}): ${text.substring(0, 100)}`);
                                        }
                                    });
                                }
                                return response.json();
                            })
                            .then(data => {
                                loadingGif.style.display = 'none'; // 隐藏加载动画
                                
                                if (data.error) {
                                    resultTextarea.value = `生成失败: ${data.message || '未知错误'}`;
                                    showMessage('AI生成失败: ' + (data.message || '未知错误'), 'error');
                                    return;
                                }
                                
                                resultTextarea.value = `${data.Result}`;
                            })
                            .catch(error => {
                                clearTimeout(timeoutId); // 确保清除超时计时器
                                console.error('Error fetching AI query:', error);
                                loadingGif.style.display = 'none'; // 隐藏加载动画
                                resultTextarea.value = `生成失败: ${error.message || '网络错误，请检查网络连接'}`;
                                showMessage('AI生成失败: ' + (error.message || '网络错误'), 'error');
                            });
                        });
                    }
                });
                
                // 在输入框生成后，再获取并填充提示词数据
                fetchPrompts(adviceModuleId);
            })
            .catch(error => console.error('Error fetching advice types for module:', error));
    }

    function savePrompt(event) {
        event.preventDefault();
        const adviceModuleId = adviceModuleIdInput.value;

        if (!adviceModuleId) {
            showMessage('请选择管理模块', 'error');
            return;
        }

        const adviceTypeInputs = document.querySelectorAll('.advice-type-input');
        const payload = Array.from(adviceTypeInputs).map(input => {
            const promptId = input.dataset.promptId;
            return {
                id: promptId ? parseInt(promptId) : null,
                userId: parseInt(userId),
                adviceModuleId: parseInt(adviceModuleId),
                adviceTypeId: parseInt(input.getAttribute('data-advice-type-id')),
                prompt: input.value
            };
        });

        console.log("Saving prompts:", payload);

        fetch(`/api/prompts`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        .then(response => response.json())
        .then(data => {
            console.log('Prompts saved successfully:', data);
            showMessage('保存成功', 'success');
            fetchPrompts(adviceModuleId);
        })
        .catch(error => {
            console.error('Error saving prompts:', error);
            showMessage('保存失败', 'error');
        });
    }

    // 初始化页面数据
    fetchAdviceModules();
    fetchAdviceTypes();

    // 当选择管理模块时生成对应的输入框
    adviceModuleIdInput.addEventListener('change', (event) => {
        const selectedAdviceModuleId = event.target.value;
        if (selectedAdviceModuleId) {
            generateAdviceTypeInputs(selectedAdviceModuleId);
        }
    });

    // 显示消息的辅助函数
    function showMessage(message, type = 'success') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `alert alert-${type} position-fixed top-0 start-50 translate-middle-x mt-3`;
        messageDiv.style.zIndex = '1050';
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
});
