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
    window.uploadFollowupFiles = async function (recordId, taskId) {
        const files = window.selectedFollowupFiles[taskId] || [];
        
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
                window.clearFilePreview(taskId);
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
     * 初始化快捷内容选项（二级联动，在一级页面上）
     */
    window.initInlineQuickOptions = async function (taskId) {
        // 找到对应任务的表单和textarea
        const form = document.querySelector(`.inline-record-form[data-task-id="${taskId}"]`);
        if (!form) {
            console.error('无法找到对应的表单，任务ID:', taskId);
            return;
        }

        currentTargetTextarea = form.querySelector('textarea[name="content"]');
        if (!currentTargetTextarea) {
            console.error('无法找到目标文本区域');
            return;
        }

        // 找到或创建快捷选择容器
        let quickSelectContainer = form.querySelector('.quick-select-container');
        if (!quickSelectContainer) {
            // 在随访内容输入框前面插入容器
            const contentTextarea = form.querySelector('textarea[name="content"]');
            if (contentTextarea) {
                const containerHtml = `
                    <div class="quick-select-container mb-2">
                        <div class="row g-2 align-items-end">
                            <div class="col-auto">
                                <label class="form-label small text-muted mb-1">快速选择：</label>
                            </div>
                            <div class="col-auto" style="min-width: 160px;">
                                <select class="form-select form-select-sm category-select">
                                    <option value="">选择分类</option>
                                </select>
                            </div>
                            <div class="col" style="min-width: 200px;">
                                <select class="form-select form-select-sm option-select" disabled>
                                    <option value="">请先选择分类</option>
                                </select>
                            </div>
                        </div>
                    </div>
                `;
                contentTextarea.insertAdjacentHTML('beforebegin', containerHtml);
                quickSelectContainer = form.querySelector('.quick-select-container');
            }
        }

        if (!quickSelectContainer) {
            console.error('无法创建快捷选择容器');
            return;
        }

        // 加载数据
        await loadQuickOptions(taskId, form);
    };

    /**
     * 加载快捷选项数据（二级联动）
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

            // 填充分类下拉框
            const categorySelect = form.querySelector('.category-select');
            const optionSelect = form.querySelector('.option-select');

            if (!categorySelect || !optionSelect) {
                console.error('找不到下拉框元素');
                return;
            }

            // 清空并填充分类
            categorySelect.innerHTML = '<option value="">请选择分类</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                option.dataset.options = JSON.stringify(category.options);
                categorySelect.appendChild(option);
            });

            // 移除旧的事件监听器
            const newCategorySelect = categorySelect.cloneNode(true);
            categorySelect.parentNode.replaceChild(newCategorySelect, categorySelect);
            const newOptionSelect = optionSelect.cloneNode(true);
            optionSelect.parentNode.replaceChild(newOptionSelect, optionSelect);

            // 重新获取元素引用
            const finalCategorySelect = form.querySelector('.category-select');
            const finalOptionSelect = form.querySelector('.option-select');

            // 绑定分类选择事件
            finalCategorySelect.addEventListener('change', function() {
                const selectedOption = this.options[this.selectedIndex];
                if (selectedOption.value) {
                    const options = JSON.parse(selectedOption.dataset.options || '[]');
                    
                    // 填充内容下拉框
                    finalOptionSelect.innerHTML = '<option value="">请选择内容</option>';
                    options.forEach(opt => {
                        const optElement = document.createElement('option');
                        optElement.value = opt;
                        optElement.textContent = opt;
                        finalOptionSelect.appendChild(optElement);
                    });
                    finalOptionSelect.disabled = false;
                } else {
                    finalOptionSelect.innerHTML = '<option value="">请先选择分类</option>';
                    finalOptionSelect.disabled = true;
                }
            });

            // 绑定内容选择事件
            finalOptionSelect.addEventListener('change', function() {
                if (this.value) {
                    // 重新获取当前表单的textarea（确保每次都是正确的）
                    const currentForm = form.querySelector('textarea[name="content"]');
                    if (currentForm) {
                        // 将选中的内容填充到TinyMCE编辑器
                        const editorId = currentForm.id;
                        if (window.tinymce && window.tinymce.get(editorId)) {
                            window.tinymce.get(editorId).setContent(this.value);
                        } else {
                            currentForm.value = this.value;
                        }

                        // 显示成功提示
                        if (typeof showMessage === 'function') {
                            showMessage('已插入快捷内容', 'success');
                        }
                    }

                    // 重置选择（保留分类选择，只重置内容选择）
                    this.value = '';
                }
            });

        } catch (error) {
            console.error('加载快捷内容选项失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('加载快捷选项失败: ' + error.message, 'error');
            }
        }
    }

})();
