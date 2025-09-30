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
                contactResultSelect.innerHTML = '<option value="">请选择联系结果</option>';
                categories.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category.name;
                    option.textContent = category.name;
                    option.dataset.categoryId = category.id;
                    option.dataset.options = JSON.stringify(category.options || []);
                    option.dataset.paymentOptions = JSON.stringify(category.paymentOptions || []);
                    contactResultSelect.appendChild(option);
                });

                // 绑定联系结果变化事件
                contactResultSelect.addEventListener('change', function() {
                    handleContactResultChange(form, this);
                });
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

        // 获取或创建二级选择器（随访详情）
        let detailSelect = form.querySelector('.followup-detail-select');
        let detailContainer = form.querySelector('.followup-detail-container');
        
        if (!detailContainer && selectedOption.value) {
            // 创建二级选择器容器
            const contactResultContainer = contactResultSelect.parentElement;
            const containerHtml = `
                <div class="followup-detail-container">
                    <label class="form-label">随访详情</label>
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
                    handleDetailChange(form, this, categoryId, paymentOptions);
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
    function handleDetailChange(form, detailSelect, categoryId, paymentOptions) {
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
        
        if (categoryId === 'confirmed' && paymentOptions.length > 0 && selectedValue) {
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
     * 显示随访记录的已上传文件（只显示文件名，点击可预览）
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

            // 生成文件列表HTML（只显示文件名）
            const filesHtml = `
                <div class="uploaded-files">
                    <div class="text-muted small mb-1">
                        <i class="fas fa-image me-1"></i>已上传图片 (${files.length})
                    </div>
                    <div class="file-name-list">
                        ${files.map(file => `
                            <span class="file-name-item" onclick="window.viewFollowupFile(${file.id}, '${file.filePath}')" title="点击预览">
                                <i class="fas fa-file-image text-primary me-1"></i>
                                ${file.fileName}
                            </span>
                        `).join('')}
                    </div>
                </div>
            `;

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

})();
