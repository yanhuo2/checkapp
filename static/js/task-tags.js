/**
 * 任务标签管理功能
 * 提供标签的添加、编辑、删除功能
 * 支持从历史标签中选择或手动输入新标签
 */

// 历史标签缓存
let historicalTagsCache = null;

/**
 * 获取历史标签
 * @returns {Promise<Array>} 历史标签数组
 */
async function fetchHistoricalTags() {
    try {
        console.log('开始获取历史标签...');

        // 如果有缓存，直接返回
        if (historicalTagsCache) {
            console.log('使用缓存的历史标签:', historicalTagsCache);
            return historicalTagsCache;
        }

        console.log('调用API: /followup-task/tags/historical');
        const response = await fetch('/followup-task/tags/historical');

        console.log('API响应状态:', response.status);
        if (!response.ok) {
            throw new Error('获取历史标签失败');
        }

        const tags = await response.json();
        console.log('获取到的历史标签:', tags);

        historicalTagsCache = tags;
        return tags;
    } catch (error) {
        console.error('获取历史标签失败:', error);
        return [];
    }
}

/**
 * 清除历史标签缓存（在保存标签后调用）
 */
function clearHistoricalTagsCache() {
    historicalTagsCache = null;
}

/**
 * 编辑任务标签
 * @param {number} taskId - 任务ID
 * @param {Event} event - 点击事件对象
 */
async function editTaskTags(taskId, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }

    try {
        // 获取当前任务的标签（兼容多种数据源）
        let task = null;
        let currentTags = [];

        // 尝试从不同的全局变量中获取任务数据
        if (window.currentTasks) {
            // followup-tasks.ejs 页面
            task = window.currentTasks.find(t => t.id === taskId);
        } else if (window.currentTaskData) {
            // customer-health.ejs 页面
            task = window.currentTaskData.find(t => t.id === taskId);
        }

        if (task) {
            currentTags = task.tags || [];
        } else {
            console.warn('未找到任务数据，将使用空标签列表');
        }

        // 获取历史标签
        const historicalTags = await fetchHistoricalTags();

        // 显示标签编辑模态框
        showTagEditModal(taskId, currentTags, historicalTags);
    } catch (error) {
        console.error('打开标签编辑器失败:', error);
        alert('打开标签编辑器失败，请重试');
    }
}

/**
 * 显示标签编辑模态框
 * @param {number} taskId - 任务ID
 * @param {Array<string>} currentTags - 当前标签数组
 * @param {Array<Object>} historicalTags - 历史标签数组
 */
function showTagEditModal(taskId, currentTags = [], historicalTags = []) {
    // 获取页面中已存在的模态框
    const modal = document.getElementById('taskTagsModal');

    if (!modal) {
        console.error('标签编辑模态框未找到，请确保页面中包含 id="taskTagsModal" 的元素');
        alert('标签编辑功能初始化失败，请刷新页面重试');
        return;
    }

    // 保存任务ID到模态框数据属性
    modal.setAttribute('data-task-id', taskId);

    // 渲染当前标签
    renderCurrentTags(currentTags);

    // 渲染历史标签下拉列表
    renderHistoricalTagsDropdown(historicalTags, currentTags);

    // 渲染快捷标签按钮（显示前10个最常用的）
    renderQuickTags(historicalTags, currentTags);

    // 获取或创建 Bootstrap Modal 实例
    let bsModal = bootstrap.Modal.getInstance(modal);
    if (!bsModal) {
        bsModal = new bootstrap.Modal(modal);
    }
    bsModal.show();

    // 清空输入框
    const tagInput = document.getElementById('tagInput');
    if (tagInput) {
        tagInput.value = '';

        // 监听回车键添加标签
        tagInput.removeEventListener('keypress', handleTagInputKeypress);
        tagInput.addEventListener('keypress', handleTagInputKeypress);

        // 延迟聚焦，确保模态框完全显示
        setTimeout(() => {
            tagInput.focus();
        }, 300);
    }
}

/**
 * 处理标签输入框的回车键事件
 */
function handleTagInputKeypress(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTagFromInput();
    }
}

/**
 * 渲染当前标签
 * @param {Array<string>} tags - 标签数组
 */
function renderCurrentTags(tags) {
    const container = document.getElementById('currentTagsContainer');
    if (!container) return;

    if (!tags || tags.length === 0) {
        container.innerHTML = '<span class="text-muted">暂无标签</span>';
        return;
    }

    container.innerHTML = tags.map(tag => `
        <span class="task-tag-item">
            ${tag}
            <button class="task-tag-remove-btn" onclick="removeTag('${tag}')" title="删除标签">
                <i class="fas fa-times"></i>
            </button>
        </span>
    `).join('');
}

/**
 * 渲染历史标签下拉列表
 * @param {Array<Object>} historicalTags - 历史标签数组 [{tag, count}, ...]
 * @param {Array<string>} currentTags - 当前已选标签数组
 */
function renderHistoricalTagsDropdown(historicalTags, currentTags) {
    console.log('开始渲染历史标签下拉列表');
    console.log('historicalTags:', historicalTags);
    console.log('currentTags:', currentTags);

    const dropdown = document.getElementById('tagDropdownList');
    if (!dropdown) {
        console.error('找不到下拉列表元素 #tagDropdownList');
        return;
    }

    console.log('找到下拉列表元素:', dropdown);

    // 保存所有历史标签到全局变量，供过滤使用
    window.allHistoricalTags = historicalTags;
    window.currentSelectedTags = currentTags;

    // 过滤掉已选择的标签
    const availableTags = historicalTags.filter(item => !currentTags.includes(item.tag));
    console.log('过滤后的可用标签:', availableTags);

    if (availableTags.length === 0) {
        console.log('没有可用标签，显示空状态');
        dropdown.innerHTML = '<div class="tag-dropdown-empty">暂无历史标签<br><small>输入新标签后将自动保存到历史记录</small></div>';
        return;
    }

    console.log('渲染', availableTags.length, '个标签');
    dropdown.innerHTML = availableTags.map(item => {
        return `
            <div class="tag-dropdown-item" onclick="selectTagFromDropdown('${item.tag.replace(/'/g, "\\'")}')">
                <span class="tag-dropdown-item-name">${item.tag}</span>
                <span class="tag-dropdown-item-count">已使用 ${item.count} 次</span>
            </div>
        `;
    }).join('');
    console.log('标签下拉列表渲染完成');
}

/**
 * 渲染快捷标签按钮（显示前10个最常用的）
 * @param {Array<Object>} historicalTags - 历史标签数组 [{tag, count}, ...]
 * @param {Array<string>} currentTags - 当前已选标签数组
 */
function renderQuickTags(historicalTags, currentTags) {
    const section = document.getElementById('quickTagsSection');
    const container = document.getElementById('quickTagsContainer');
    if (!section || !container) return;

    // 过滤掉已选择的标签，取前10个
    const topTags = historicalTags
        .filter(item => !currentTags.includes(item.tag))
        .slice(0, 10);

    if (topTags.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    container.innerHTML = topTags.map(item => {
        return `
            <button 
                class="btn btn-sm btn-outline-primary quick-tag-btn"
                onclick="addQuickTag('${item.tag.replace(/'/g, "\\'")}')"
                title="已使用${item.count}次"
            >
                ${item.tag} <span class="badge bg-secondary ms-1">${item.count}</span>
            </button>
        `;
    }).join('');
}

/**
 * 添加快捷标签
 * @param {string} tag - 标签名称
 */
function addQuickTag(tag) {
    const currentTags = getCurrentTagsFromModal();

    // 检查是否已存在
    if (currentTags.includes(tag)) {
        showToast('该标签已添加', 'warning');
        return;
    }

    // 添加标签
    currentTags.push(tag);

    // 重新渲染
    renderCurrentTags(currentTags);

    // 重新获取历史标签并更新
    fetchHistoricalTags().then(historicalTags => {
        renderHistoricalTagsDropdown(historicalTags, currentTags);
        renderQuickTags(historicalTags, currentTags);
    });

    // 显示提示
    showToast(`已添加标签: ${tag}`, 'success');
}

/**
 * 从输入框添加标签
 */
function addTagFromInput() {
    const input = document.getElementById('tagInput');
    if (!input) return;

    const tagName = input.value.trim();
    if (!tagName) {
        showToast('请输入标签名称', 'warning');
        return;
    }

    if (tagName.length > 20) {
        showToast('标签名称不能超过20个字符', 'warning');
        return;
    }

    const currentTags = getCurrentTagsFromModal();

    // 检查是否已存在
    if (currentTags.includes(tagName)) {
        showToast('该标签已添加', 'warning');
        return;
    }

    // 添加新标签
    currentTags.push(tagName);

    // 重新渲染
    renderCurrentTags(currentTags);

    // 重新获取历史标签并更新
    fetchHistoricalTags().then(historicalTags => {
        renderHistoricalTagsDropdown(historicalTags, currentTags);
        renderQuickTags(historicalTags, currentTags);
    });

    // 清空输入框并隐藏下拉列表
    input.value = '';
    const dropdown = document.getElementById('tagDropdownList');
    if (dropdown) {
        dropdown.style.display = 'none';
    }
    input.focus();

    // 显示提示
    showToast(`已添加标签: ${tagName}`, 'success');
}

/**
 * 移除标签
 * @param {string} tag - 要移除的标签名称
 */
function removeTag(tag) {
    const currentTags = getCurrentTagsFromModal();
    const index = currentTags.indexOf(tag);

    if (index > -1) {
        currentTags.splice(index, 1);
        renderCurrentTags(currentTags);

        // 重新获取历史标签并更新
        fetchHistoricalTags().then(historicalTags => {
            renderHistoricalTagsDropdown(historicalTags, currentTags);
            renderQuickTags(historicalTags, currentTags);
        });
    }
}

/**
 * 从模态框中获取当前标签数组
 * @returns {Array<string>} 标签数组
 */
function getCurrentTagsFromModal() {
    const container = document.getElementById('currentTagsContainer');
    if (!container) return [];

    const tagElements = container.querySelectorAll('.task-tag-item');
    return Array.from(tagElements).map(el => {
        // 提取标签文本（排除删除按钮）
        const text = el.childNodes[0].textContent.trim();
        return text;
    });
}

/**
 * 保存任务标签
 */
async function saveTaskTags() {
    const modal = document.getElementById('taskTagsModal');
    const taskId = modal.getAttribute('data-task-id');
    const tags = getCurrentTagsFromModal();

    try {
        // 显示加载状态
        const saveBtn = modal.querySelector('.modal-footer .btn-primary');
        const originalText = saveBtn.innerHTML;
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>保存中...';

        // 调用API更新标签
        const response = await fetch(`/followup-task/${taskId}/tags`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ tags })
        });

        if (!response.ok) {
            throw new Error('更新标签失败');
        }

        // 更新本地任务数据（兼容多种数据源）
        let taskUpdated = false;

        if (window.currentTasks) {
            // followup-tasks.ejs 页面
            const task = window.currentTasks.find(t => t.id == taskId);
            if (task) {
                task.tags = tags;
                taskUpdated = true;
            }
        }

        if (window.currentTaskData) {
            // customer-health.ejs 页面
            const task = window.currentTaskData.find(t => t.id == taskId);
            if (task) {
                task.tags = tags;
                taskUpdated = true;
            }
        }

        // 清除历史标签缓存（因为可能新增了标签）
        clearHistoricalTagsCache();

        // 恢复按钮状态
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;

        // 关闭模态框（尝试多种方式确保关闭）
        try {
            // 方法1：使用 Bootstrap Modal API
            let bsModal = bootstrap.Modal.getInstance(modal);
            if (bsModal) {
                bsModal.hide();
            } else {
                // 方法2：如果实例不存在，尝试使用 jQuery（如果可用）
                if (typeof $ !== 'undefined' && $.fn.modal) {
                    $(modal).modal('hide');
                } else {
                    // 方法3：手动触发关闭
                    const closeBtn = modal.querySelector('.btn-close, [data-bs-dismiss="modal"]');
                    if (closeBtn) {
                        closeBtn.click();
                    } else {
                        // 方法4：手动移除 show 类和背景
                        modal.classList.remove('show');
                        modal.style.display = 'none';
                        document.body.classList.remove('modal-open');
                        const backdrop = document.querySelector('.modal-backdrop');
                        if (backdrop) {
                            backdrop.remove();
                        }
                    }
                }
            }
        } catch (e) {
            console.error('关闭模态框失败:', e);
            // 强制关闭
            modal.classList.remove('show');
            modal.style.display = 'none';
            document.body.classList.remove('modal-open');
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) {
                backdrop.remove();
            }
        }

        // 显示成功消息
        showToast('标签更新成功', 'success');

        // 延迟刷新任务列表，确保模态框完全关闭
        setTimeout(async () => {
            if (typeof refreshFollowupData === 'function') {
                // customer-health.ejs 页面的刷新方法
                await refreshFollowupData();
            } else if (typeof refreshTasks === 'function') {
                // followup-tasks.ejs 页面的刷新方法
                await refreshTasks();
            } else if (typeof renderTaskList === 'function' && window.currentTasks) {
                // 降级方案：直接重新渲染
                await renderTaskList(window.currentTasks, window.currentTaskCategory);
            } else if (typeof loadAndRenderTasks === 'function') {
                // customer-health.ejs 的另一个可能的刷新方法
                await loadAndRenderTasks();
            }
        }, 300);

    } catch (error) {
        console.error('保存标签失败:', error);

        // 恢复按钮状态
        const saveBtn = modal.querySelector('.modal-footer .btn-primary');
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = '<i class="fas fa-save me-1"></i>保存';
        }

        alert('保存标签失败，请重试');
    }
}

/**
 * 显示提示消息
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success, error, warning, info)
 */
function showToast(message, type = 'info') {
    // 简单的Toast实现，你可以根据项目使用的UI库调整
    const toast = document.createElement('div');
    toast.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} position-fixed`;
    toast.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 250px;';
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} me-2"></i>
        ${message}
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

/**
 * 显示标签下拉列表
 */
function showTagDropdown() {
    const dropdown = document.getElementById('tagDropdownList');
    if (!dropdown) return;

    dropdown.style.display = 'block';

    // 点击其他地方时关闭下拉列表
    document.addEventListener('click', handleOutsideClick);
}

/**
 * 处理点击外部区域关闭下拉列表
 */
function handleOutsideClick(event) {
    const dropdown = document.getElementById('tagDropdownList');
    const input = document.getElementById('tagInput');

    if (dropdown && input &&
        !dropdown.contains(event.target) &&
        !input.contains(event.target)) {
        dropdown.style.display = 'none';
        document.removeEventListener('click', handleOutsideClick);
    }
}

/**
 * 根据输入过滤标签下拉列表
 * @param {string} searchText - 搜索文本
 */
function filterTagDropdown(searchText) {
    const dropdown = document.getElementById('tagDropdownList');
    if (!dropdown || !window.allHistoricalTags) return;

    const search = searchText.trim().toLowerCase();
    const currentTags = window.currentSelectedTags || [];

    if (!search) {
        // 如果没有搜索文本，显示所有可用标签
        renderHistoricalTagsDropdown(window.allHistoricalTags, currentTags);
        dropdown.style.display = 'block';
        return;
    }

    // 过滤标签
    const filteredTags = window.allHistoricalTags.filter(item =>
        !currentTags.includes(item.tag) &&
        item.tag.toLowerCase().includes(search)
    );

    if (filteredTags.length === 0) {
        dropdown.innerHTML = '<div class="tag-dropdown-empty">未找到匹配的标签<br><small>按回车或点击"添加"按钮创建新标签</small></div>';
    } else {
        dropdown.innerHTML = filteredTags.map(item => {
            return `
                <div class="tag-dropdown-item" onclick="selectTagFromDropdown('${item.tag.replace(/'/g, "\\'")}')">
                    <span class="tag-dropdown-item-name">${item.tag}</span>
                    <span class="tag-dropdown-item-count">已使用 ${item.count} 次</span>
                </div>
            `;
        }).join('');
    }

    dropdown.style.display = 'block';
}

/**
 * 从下拉列表中选择标签
 * @param {string} tag - 标签名称
 */
function selectTagFromDropdown(tag) {
    const input = document.getElementById('tagInput');
    const dropdown = document.getElementById('tagDropdownList');

    if (input) {
        input.value = tag;
    }

    if (dropdown) {
        dropdown.style.display = 'none';
    }

    // 自动添加标签
    addTagFromInput();
}
