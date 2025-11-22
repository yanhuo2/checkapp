/**
 * 随访记录增强功能
 * 包括：图片上传、快捷内容选择
 */

(function () {
    'use strict';

    // 全局变量存储选中的文件
    window.selectedFollowupFiles = {};

    // 当前目标textarea（用于快捷选择）
    let currentTargetTextarea = null;

    /**
     * 处理文件选择
     */
    window.handleFollowupFileSelect = function (event, taskId) {
        const files = Array.from(event.target.files);
        const previewContainerId = `followup-file-preview-${taskId}`;
        const previewContainer = document.getElementById(previewContainerId);

        if (!previewContainer) {
            console.error('文件预览容器未找到:', previewContainerId);
            return;
        }

        // 初始化任务的文件数组
        if (!window.selectedFollowupFiles[taskId]) {
            window.selectedFollowupFiles[taskId] = [];
        }

        // 添加新文件到数组
        window.selectedFollowupFiles[taskId] = window.selectedFollowupFiles[taskId].concat(files);

        // 更新预览
        updateFilePreview(taskId);
    };

    /**
     * 更新文件预览
     */
    function updateFilePreview(taskId) {
        const previewContainerId = `followup-file-preview-${taskId}`;
        const previewContainer = document.getElementById(previewContainerId);
        
        if (!previewContainer) {
            return;
        }

        const files = window.selectedFollowupFiles[taskId] || [];
        previewContainer.innerHTML = '';

        files.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = function (e) {
                const previewHtml = `
                    <div class="col-4 col-md-3 col-lg-2">
                        <div class="position-relative">
                            <img src="${e.target.result}" class="img-thumbnail" style="width: 100%; height: 100px; object-fit: cover;">
                            <button type="button" class="btn btn-danger btn-sm position-absolute top-0 end-0 m-1" 
                                    onclick="removeSelectedFile('${taskId}', ${index})"
                                    style="padding: 0.25rem 0.5rem; font-size: 0.75rem;">
                                <i class="fas fa-times"></i>
                            </button>
                            <div class="small text-truncate mt-1">${file.name}</div>
                        </div>
                    </div>
                `;
                previewContainer.insertAdjacentHTML('beforeend', previewHtml);
            };
            reader.readAsDataURL(file);
        });
    }

    /**
     * 移除选中的文件
     */
    window.removeSelectedFile = function (taskId, index) {
        if (window.selectedFollowupFiles[taskId]) {
            window.selectedFollowupFiles[taskId].splice(index, 1);
            updateFilePreview(taskId);
        }
    };

    /**
     * 清空文件预览
     */
    window.clearFilePreview = function (taskId) {
        const previewContainerId = `followup-file-preview-${taskId}`;
        const previewContainer = document.getElementById(previewContainerId);
        const fileInputId = `followup-files-${taskId}`;
        const fileInput = document.getElementById(fileInputId);

        if (previewContainer) {
            previewContainer.innerHTML = '';
        }

        if (fileInput) {
            fileInput.value = '';
        }

        if (window.selectedFollowupFiles[taskId]) {
            window.selectedFollowupFiles[taskId] = [];
        }
    };

    /**
     * 上传随访记录文件
     */
    window.uploadFollowupFiles = async function (recordId, taskOrEditKey) {
        const files = window.selectedFollowupFiles[taskOrEditKey] || [];
        
        if (files.length === 0) {
            console.log('没有文件需要上传。');
            return;
        }

        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        try {
            const response = await fetch(`/api/followup-record/${recordId}/upload-files`, {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                const result = await response.json();
                console.log('文件上传成功:', result.data);
                if (typeof showMessage === 'function') {
                    showMessage(`成功上传 ${result.data.length} 个文件`, 'success');
                }
                // 清空已上传的文件
                window.clearFilePreview(taskOrEditKey);
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `文件上传失败，状态码: ${response.status}`);
            }
        } catch (error) {
            console.error('文件上传失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('文件上传失败: ' + error.message, 'error');
            }
        }
    };

    /**
     * 初始化联系结果联动和快捷内容选项
     */
    window.initInlineQuickOptions = async function (taskId) {
        // 找到对应任务的表单
        const form = document.querySelector(`.inline-record-form[data-task-id="${taskId}"]`);
        if (!form) {
            console.error('无法找到对应的表单，任务ID:', taskId);
            return;
        }

        currentTargetTextarea = form.querySelector('textarea[name="content"]');
        
        // 加载数据并初始化联动
        await loadQuickOptions(taskId, form);
    };

    /**
     * 加载快捷选项数据并初始化联动
     */
    async function loadQuickOptions(taskId, form) {
        try {
            const response = await fetch('/api/followup-record/quick-content-options');
            if (!response.ok) {
                throw new Error('获取快捷选项失败');
            }

            const result = await response.json();
            const data = result.data || {};
            const categories = data.categories || [];

            // 初始化联系结果下拉框（使用分类作为联系结果）
            const contactResultSelect = form.querySelector('select[name="contactResult"]');
            if (contactResultSelect) {
                // 判断是否有分类数据
                const hasCategories = categories && categories.length > 0;
                const firstCategory = hasCategories ? categories[0] : null;
                
                // 创建自定义下拉框容器
                const customDropdown = document.createElement('div');
                customDropdown.className = 'custom-select-wrapper';
                customDropdown.style.cssText = 'position: relative; width: 100%;';
                
                // 创建显示框
                const selectedDisplay = document.createElement('div');
                selectedDisplay.className = 'custom-select-display';
                selectedDisplay.style.cssText = `
                    padding: 0.375rem 2.25rem 0.375rem 0.75rem !important;
                    border: 1px solid #ced4da !important;
                    border-radius: 0.375rem !important;
                    background: white !important;
                    cursor: pointer !important;
                    position: relative !important;
                    font-size: 13px !important;
                    line-height: 1.3 !important;
                    height: calc(1.5em + 0.75rem + 2px) !important;
                    box-sizing: border-box !important;
                `;
                console.log('Custom dropdown created with height:', selectedDisplay.style.height);
                
                // 如果有分类数据，显示第一个分类；否则显示默认文本
                if (hasCategories && firstCategory) {
                    selectedDisplay.textContent = firstCategory.name;
                    if (firstCategory.color) {
                        selectedDisplay.style.backgroundColor = firstCategory.color;
                        selectedDisplay.style.color = getContrastTextColor(firstCategory.color);
                    }
                } else {
                    selectedDisplay.textContent = '请选择联系结果';
                }
                
                // 创建选项列表
                const optionsList = document.createElement('div');
                optionsList.className = 'custom-select-options';
                optionsList.style.cssText = `
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    background: white;
                    border: 1px solid #ced4da;
                    border-radius: 0.375rem;
                    margin-top: 0.25rem;
                    max-height: 300px;
                    overflow-y: auto;
                    display: none;
                    z-index: 1000;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                `;
                
                // 只有在没有分类数据时才添加默认选项
                if (!hasCategories) {
                    const defaultOption = document.createElement('div');
                    defaultOption.className = 'custom-option';
                    defaultOption.style.cssText = 'padding: 0.25rem 0.5rem; cursor: pointer; font-size: 0.875rem; line-height: 1.2;';
                    defaultOption.textContent = '请选择联系结果';
                    defaultOption.dataset.value = '';
                    optionsList.appendChild(defaultOption);
                }
                
                // 添加分类选项
                categories.forEach(category => {
                    const optionDiv = document.createElement('div');
                    optionDiv.className = 'custom-option';
                    optionDiv.dataset.value = category.name;
                    optionDiv.dataset.categoryId = category.id;
                    optionDiv.dataset.options = JSON.stringify(category.options || []);
                    optionDiv.dataset.paymentOptions = JSON.stringify(category.paymentOptions || []);
                    optionDiv.dataset.hasPaymentOptions = category.hasPaymentOptions || false;
                    
                    // 应用颜色
                    if (category.color) {
                        optionDiv.style.backgroundColor = category.color;
                        optionDiv.style.color = getContrastTextColor(category.color);
                    }
                    
                    optionDiv.style.cssText += 'padding: 0.25rem 0.5rem; cursor: pointer; transition: opacity 0.2s; font-size: 0.875rem; line-height: 1.2;';
                    optionDiv.textContent = category.name;
                    
                    // 添加悬停效果
                    optionDiv.addEventListener('mouseenter', function() {
                        this.style.opacity = '0.8';
                    });
                    optionDiv.addEventListener('mouseleave', function() {
                        this.style.opacity = '1';
                    });
                    
                    // 点击选择
                    optionDiv.addEventListener('click', function() {
                        // 更新显示
                        selectedDisplay.childNodes[0].textContent = category.name;
                        if (category.color) {
                            selectedDisplay.style.backgroundColor = category.color;
                            selectedDisplay.style.color = getContrastTextColor(category.color);
                        } else {
                            selectedDisplay.style.backgroundColor = 'white';
                            selectedDisplay.style.color = '#212529';
                        }
                        
                        // 更新隐藏的 select
                        contactResultSelect.value = category.name;
                        
                        // 触发 change 事件
                        const changeEvent = new Event('change', { bubbles: true });
                        contactResultSelect.dispatchEvent(changeEvent);
                        
                        // 关闭下拉框
                        optionsList.style.display = 'none';
                    });
                    
                    optionsList.appendChild(optionDiv);
                });
                
                // 点击显示框切换下拉
                selectedDisplay.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const isVisible = optionsList.style.display === 'block';
                    optionsList.style.display = isVisible ? 'none' : 'block';
                });
                
                // 点击外部关闭
                document.addEventListener('click', function() {
                    optionsList.style.display = 'none';
                });
                
                // 组装
                customDropdown.appendChild(selectedDisplay);
                customDropdown.appendChild(optionsList);
                
                // 隐藏原生 select，但保留用于表单提交
                contactResultSelect.style.display = 'none';
                
                // 如果没有分类数据，添加默认选项
                if (!hasCategories) {
                    contactResultSelect.innerHTML = '<option value="">请选择联系结果</option>';
                } else {
                    contactResultSelect.innerHTML = '';
                }
                
                categories.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category.name;
                    option.textContent = category.name;
                    option.dataset.categoryId = category.id;
                    option.dataset.options = JSON.stringify(category.options || []);
                    option.dataset.paymentOptions = JSON.stringify(category.paymentOptions || []);
                    option.dataset.hasPaymentOptions = category.hasPaymentOptions || false;
                    contactResultSelect.appendChild(option);
                });
                
                // 如果有分类数据，默认选中第一个
                if (hasCategories && firstCategory) {
                    contactResultSelect.value = firstCategory.name;
                }
                
                // 插入自定义下拉框
                contactResultSelect.parentNode.insertBefore(customDropdown, contactResultSelect);
                
                // 绑定联系结果变化事件
                contactResultSelect.addEventListener('change', function() {
                    handleContactResultChange(form, this);
                });
                
                // 如果有分类数据，立即触发 change 事件以加载二级联动
                if (hasCategories && firstCategory) {
                    setTimeout(() => {
                        const changeEvent = new Event('change', { bubbles: true });
                        contactResultSelect.dispatchEvent(changeEvent);
                    }, 100);
                }
            }

        } catch (error) {
            console.error('加载快捷内容选项失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('加载快捷选项失败: ' + error.message, 'error');
            }
        }
    }

    /**
     * 处理联系结果变化（一级联动）
     */
    function handleContactResultChange(form, contactResultSelect) {
        const selectedOption = contactResultSelect.options[contactResultSelect.selectedIndex];
        const categoryId = selectedOption.dataset.categoryId;
        const options = JSON.parse(selectedOption.dataset.options || '[]');
        const paymentOptions = JSON.parse(selectedOption.dataset.paymentOptions || '[]');
        const hasPaymentOptions = selectedOption.dataset.hasPaymentOptions === 'true';

        // 获取或创建二级选择器（随访详情）
        let detailSelect = form.querySelector('.followup-detail-select');
        let detailContainer = form.querySelector('.followup-detail-container');
        
        if (!detailContainer && selectedOption.value) {
            // 创建二级选择器容器
            const contactResultContainer = contactResultSelect.parentElement;
            const containerHtml = `
                <div class="followup-detail-container">
                    <label class="form-label">快速选择随访结果</label>
                    <select class="form-select followup-detail-select">
                        <option value="">请选择</option>
                    </select>
                </div>
            `;
            contactResultContainer.insertAdjacentHTML('afterend', containerHtml);
            detailSelect = form.querySelector('.followup-detail-select');
            detailContainer = form.querySelector('.followup-detail-container');
        }

        if (detailContainer) {
            if (selectedOption.value && options.length > 0) {
                detailContainer.style.display = 'block';
                detailSelect = form.querySelector('.followup-detail-select');
                
                // 填充二级选项
                detailSelect.innerHTML = '<option value="">请选择</option>';
                options.forEach(opt => {
                    const optElement = document.createElement('option');
                    optElement.value = opt;
                    optElement.textContent = opt;
                    detailSelect.appendChild(optElement);
                });

                // 绑定二级选择事件
                detailSelect.addEventListener('change', function() {
                    handleDetailChange(form, this, hasPaymentOptions, paymentOptions);
                });
            } else {
                detailContainer.style.display = 'none';
                // 清除三级联动
                const paymentContainer = form.querySelector('.payment-container');
                if (paymentContainer) paymentContainer.style.display = 'none';
            }
        }

        // 如果没有二级选项，清除三级联动
        if (options.length === 0) {
            const paymentContainer = form.querySelector('.payment-container');
            if (paymentContainer) paymentContainer.style.display = 'none';
        }
    }

    /**
     * 处理随访详情变化（二级联动，可能触发三级）
     */
    function handleDetailChange(form, detailSelect, hasPaymentOptions, paymentOptions) {
        const selectedValue = detailSelect.value;
        
        // 将选中的内容填充到随访内容（不清空选择）
        if (selectedValue) {
            const contentTextarea = form.querySelector('textarea[name="content"]');
            if (contentTextarea) {
                const editorId = contentTextarea.id;
                if (window.tinymce && window.tinymce.get(editorId)) {
                    window.tinymce.get(editorId).setContent(selectedValue);
                } else {
                    contentTextarea.value = selectedValue;
                }
            }
            
            // 保持选中状态，不重置为"请选择"
            // detailSelect.value 保持不变
        }

        // 检查是否需要显示三级联动（支付方式）
        let paymentSelect = form.querySelector('.payment-select');
        let paymentContainer = form.querySelector('.payment-container');
        
        if (hasPaymentOptions && paymentOptions.length > 0 && selectedValue) {
            if (!paymentContainer) {
                // 创建三级选择器容器
                const detailContainer = form.querySelector('.followup-detail-container');
                const containerHtml = `
                    <div class="payment-container">
                        <label class="form-label">支付方式</label>
                        <select class="form-select payment-select">
                            <option value="">请选择支付方式</option>
                        </select>
                    </div>
                `;
                detailContainer.insertAdjacentHTML('afterend', containerHtml);
                paymentSelect = form.querySelector('.payment-select');
                paymentContainer = form.querySelector('.payment-container');
            }

            paymentContainer.style.display = 'block';
            
            // 填充支付方式选项
            paymentSelect.innerHTML = '<option value="">请选择支付方式</option>';
            paymentOptions.forEach(opt => {
                const optElement = document.createElement('option');
                optElement.value = opt;
                optElement.textContent = opt;
                paymentSelect.appendChild(optElement);
            });
        } else if (paymentContainer) {
            paymentContainer.style.display = 'none';
        }
    }

    /**
     * 显示随访记录的已上传文件（表格行样式，每行一个文件）
     */
    window.displayRecordFiles = async function (recordId) {
        try {
            const response = await fetch(`/api/followup-record/${recordId}/files`);
            if (!response.ok) {
                console.error('获取文件列表失败');
                return;
            }

            const result = await response.json();
            const files = result.data || [];

            if (files.length === 0) {
                return; // 没有文件就不显示
            }

            const container = document.getElementById(`record-files-${recordId}`);
            if (!container) {
                console.error('找不到文件容器');
                return;
            }

            // 生成表格行样式，每行显示一个文件
            const filesHtml = files.map(file => `
                <tr>
                    <td>关联附件</td>
                    <td>
                        <a href="javascript:void(0)" 
                           class="file-link" 
                           onclick="window.viewFollowupFile(${file.id}, '${file.filePath}')" 
                           title="点击预览">
                            ${file.fileName}
                        </a>
                    </td>
                </tr>
            `).join('');

            container.innerHTML = filesHtml;
        } catch (error) {
            console.error('加载文件列表失败:', error);
        }
    };

    /**
     * 预览随访记录文件（使用图片预览插件或新窗口）
     */
    window.viewFollowupFile = function (fileId, filePath) {
        // 使用viewer.js或其他图片预览插件
        if (window.Viewer && typeof window.Viewer === 'function') {
            const img = document.createElement('img');
            img.src = `/${filePath}`;
            const viewer = new window.Viewer(img, {
                inline: false,
                viewed() {
                    viewer.destroy();
                },
                title: false,
            });
            viewer.show();
        } else {
            // 如果没有预览插件，在新窗口打开
            window.open(`/${filePath}`, '_blank');
        }
    };

    /**
     * 初始化编辑表单的联动选择
     */
    window.initEditQuickOptions = async function (recordId, currentContactResult) {
        const form = document.getElementById(`edit-form-${recordId}`);
        if (!form) {
            console.error('找不到编辑表单');
            return;
        }

        currentTargetTextarea = form.querySelector('textarea[name="content"]');
        
        // 加载数据并初始化联动
        await loadQuickOptions(recordId, form);
        
        // 如果有当前联系结果，设置选中
        if (currentContactResult) {
            const contactResultSelect = form.querySelector('select[name="contactResult"]');
            if (contactResultSelect) {
                // 延迟设置，确保选项已加载
                setTimeout(() => {
                    contactResultSelect.value = currentContactResult;
                    // 触发change事件以加载二级联动
                    contactResultSelect.dispatchEvent(new Event('change'));
                }, 100);
            }
        }
        
        // 加载已上传的图片列表
        await loadEditExistingFiles(recordId);
    };

    /**
     * 加载编辑表单的已上传图片列表（支持删除）
     */
    async function loadEditExistingFiles(recordId) {
        try {
            const response = await fetch(`/api/followup-record/${recordId}/files`);
            if (!response.ok) {
                return;
            }

            const result = await response.json();
            const files = result.data || [];

            if (files.length === 0) {
                return;
            }

            const container = document.getElementById(`edit-existing-files-${recordId}`);
            if (!container) {
                return;
            }

            // 生成文件列表HTML（带删除按钮）
            const filesHtml = files.map(file => `
                <div class="existing-file-item" id="edit-file-${file.id}">
                    <span class="file-name" onclick="window.viewFollowupFile(${file.id}, '${file.filePath}')" title="点击预览">
                        <i class="fas fa-file-image text-primary me-1"></i>
                        ${file.fileName}
                    </span>
                    <button type="button" class="btn btn-sm btn-outline-danger delete-file-btn" 
                            onclick="deleteEditFile(${file.id}, ${recordId})" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `).join('');

            container.innerHTML = filesHtml;
        } catch (error) {
            console.error('加载已上传文件失败:', error);
        }
    }

    /**
     * 删除编辑表单中的已上传文件
     */
    window.deleteEditFile = async function (fileId, recordId) {
        if (!confirm('确定要删除此图片吗？')) {
            return;
        }

        try {
            const response = await fetch(`/api/followup-record/file/${fileId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                // 从DOM中移除
                const fileElement = document.getElementById(`edit-file-${fileId}`);
                if (fileElement) {
                    fileElement.remove();
                }

                if (typeof showMessage === 'function') {
                    showMessage('图片删除成功', 'success');
                }

                // 重新加载文件列表
                await loadEditExistingFiles(recordId);
            } else {
                throw new Error('删除失败');
            }
        } catch (error) {
            console.error('删除文件失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('删除文件失败: ' + error.message, 'error');
            }
        }
    };

    /**
     * 处理编辑表单的新文件选择
     */
    window.handleEditFileSelect = function (event, recordId) {
        const files = Array.from(event.target.files);
        
        // 使用与添加记录相同的逻辑
        if (!window.selectedFollowupFiles) {
            window.selectedFollowupFiles = {};
        }
        
        window.selectedFollowupFiles[`edit-${recordId}`] = files;
        
        // 显示预览
        const previewContainer = document.getElementById(`edit-file-preview-${recordId}`);
        if (!previewContainer) return;

        previewContainer.innerHTML = files.map((file, index) => `
            <div class="col-auto">
                <div class="file-preview-item">
                    <img src="${URL.createObjectURL(file)}" alt="${file.name}" class="preview-img">
                    <div class="file-info">
                        <span class="file-name">${file.name}</span>
                        <button type="button" class="btn btn-sm btn-danger" onclick="window.removeEditFile('${recordId}', ${index})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    };

    /**
     * 移除编辑表单中选择的新文件
     */
    window.removeEditFile = function (recordId, index) {
        const key = `edit-${recordId}`;
        if (window.selectedFollowupFiles && window.selectedFollowupFiles[key]) {
            window.selectedFollowupFiles[key].splice(index, 1);
            
            // 重新创建事件来刷新预览
            const fileInput = document.getElementById(`edit-files-${recordId}`);
            if (fileInput) {
                const dt = new DataTransfer();
                window.selectedFollowupFiles[key].forEach(file => dt.items.add(file));
                fileInput.files = dt.files;
                
                // 刷新预览
                window.handleEditFileSelect({ target: fileInput }, recordId);
            }
        }
    };

    /**
     * 根据背景颜色计算对比文本颜色
     */
    function getContrastTextColor(hexColor) {
        // 移除 # 号
        const hex = hexColor.replace('#', '');
        
        // 转换为 RGB
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        // 计算亮度
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        
        // 根据亮度返回黑色或白色
        return brightness > 128 ? '#000000' : '#ffffff';
    }

})();
