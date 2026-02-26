/**
 * 转诊UI交互模块
 * 负责转诊功能的UI交互和用户体验
 */

class ReferralUI {
    constructor(manager) {
        this.manager = manager;
        this.currentReferralId = null;
        this.pendingReasons = []; // 暂存的转诊原因（新建转诊时使用）
        this.isEditMode = false;
        this.editingReferral = null;
        this.referralModalInstance = null;
        this.defaultSubmitLabel = '<i class="fas fa-paper-plane"></i> 提交转诊';
        this.defaultSaveLabel = '<i class="fas fa-save"></i> 保存修改';
        this.systemConfig = null; // 系统配置
        this.isLoadingDetail = false; // 防止重复点击查看详情
        this.loadSystemConfig(); // 加载系统配置
    }

    /**
     * 加载系统配置
     */
    async loadSystemConfig() {
        try {
            const response = await fetch('/system-config/key/referral.notify', {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error('获取系统配置失败');
            }
            this.systemConfig = await response.json();
            console.log('✅ 转诊模块获取到系统配置:', this.systemConfig);
            // 配置加载后，更新预约与通知复选框状态
            this.updateNotificationCheckboxes();
        } catch (error) {
            console.warn('⚠️ 获取系统配置失败，使用默认值:', error);
            this.systemConfig = {};
        }
    }

    /**
     * 更新预约与通知复选框的禁用状态
     */
    updateNotificationCheckboxes() {
        // 获取 referral.notify 配置，默认为 true（启用）
        const notifyEnabled = this.systemConfig?.['configValue'] !== 'false';
        const checkboxIds = [
            'auto-appointment',
            'patient-notification',
            'wechat-notification',
            'followup-reminder'
        ];

        checkboxIds.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.disabled = !notifyEnabled;
                // 如果禁用，则取消选中
                if (!notifyEnabled) {
                    checkbox.checked = false;
                }
            }
        });

        console.log(`📋 预约与通知功能${notifyEnabled ? '已启用' : '已禁用'}`);
    }

    /**
     * 绑定一键转诊模态框的生命周期事件
     */
    attachModalEvents() {
        const modalElement = document.getElementById('referralModal');
        if (!modalElement) {
            console.warn('未找到一键转诊模态框，无法绑定事件');
            return;
        }
        modalElement.addEventListener('hidden.bs.modal', () => {
            this.handleReferralModalHidden();
        });
        // 监听关闭按钮点击，确保可以关闭
        modalElement.addEventListener('hide.bs.modal', (event) => {
            // 在关闭前临时移除 backdrop: 'static' 限制
            if (this.referralModalInstance && this.referralModalInstance._config) {
                if (this.referralModalInstance._config.backdrop === 'static') {
                    this.referralModalInstance._config.backdrop = true;
                }
            }
        });
    }

    /**
     * 处理模态框关闭事件
     */
    handleReferralModalHidden() {
        this.cleanupModalBackdrops();
        this.resetEditModeState();
        this.applyModalMode('create');
        this.resetReferralFormValues();
        // 确保模态框实例的配置允许关闭
        const modalElement = document.getElementById('referralModal');
        if (modalElement && this.referralModalInstance) {
            if (this.referralModalInstance._config && this.referralModalInstance._config.backdrop === 'static') {
                this.referralModalInstance._config.backdrop = true;
            }
        }
    }

    /**
     * 重置编辑状态
     */
    resetEditModeState() {
        this.isEditMode = false;
        this.editingReferral = null;
    }

    /**
     * 重置表单值
     */
    resetReferralFormValues() {
        const fields = [
            'selected-department',
            'referral-date',
            'expected-visit-date',
            'referral-doctor',
            'referral-description',
            'referral-notes'
        ];
        fields.forEach((fieldId) => {
            const element = document.getElementById(fieldId);
            if (!element) {
                return;
            }
            element.value = '';
        });
        const priorityInput = document.getElementById('referral-priority');
        if (priorityInput) {
            priorityInput.value = 'normal';
        }

        // 重置预约与通知复选框：默认全部取消选中
        const notificationCheckboxes = [
            'auto-appointment',
            'patient-notification',
            'wechat-notification',
            'followup-reminder'
        ];

        notificationCheckboxes.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.checked = false;
            }
        });

        // 根据系统配置更新禁用状态
        this.updateNotificationCheckboxes();
    }

    /**
     * 设置模态框模式（新建或编辑）
     */
    applyModalMode(mode, referral = null) {
        const modalElement = document.getElementById('referralModal');
        if (modalElement) {
            modalElement.setAttribute('data-mode', mode);
        }
        const submitBtn = document.querySelector('button[onclick="submitReferral()"]');
        if (submitBtn) {
            if (mode === 'edit') {
                submitBtn.innerHTML = this.defaultSaveLabel;
            } else {
                submitBtn.innerHTML = this.defaultSubmitLabel;
            }
        }
        const modalTitle = document.querySelector('#referralModal .modal-title');
        if (modalTitle) {
            let badgeElement = modalTitle.querySelector('.referral-mode-badge');
            if (mode === 'edit') {
                if (!badgeElement) {
                    badgeElement = document.createElement('span');
                    badgeElement.className = 'referral-mode-badge badge bg-warning text-dark ms-2';
                    modalTitle.appendChild(badgeElement);
                }
                const referralNoText = referral?.referralNo ? ` ${this.escapeHtml(referral.referralNo)}` : '';
                badgeElement.innerHTML = `编辑模式${referralNoText}`;
            } else if (badgeElement) {
                badgeElement.remove();
            }
        }
    }

    /**
     * 将服务器时间转换为 datetime-local
     */
    convertDateToLocalInput(value) {
        if (!value) {
            return '';
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return '';
        }
        return this.formatDateTimeLocal(date);
    }

    /**
     * 填充表单字段
     */
    populateReferralForm(referral) {
        const departmentInput = document.getElementById('selected-department');
        if (departmentInput) {
            departmentInput.value = referral?.departmentName || '';
        }
        const priorityInput = document.getElementById('referral-priority');
        if (priorityInput) {
            priorityInput.value = referral?.priority || 'normal';
        }
        const referralDateInput = document.getElementById('referral-date');
        if (referralDateInput) {
            referralDateInput.value = this.convertDateToLocalInput(referral?.referralDate);
        }
        const expectedVisitDateInput = document.getElementById('expected-visit-date');
        if (expectedVisitDateInput) {
            expectedVisitDateInput.value = this.convertDateToLocalInput(referral?.expectedVisitDate);
        }
        const doctorInput = document.getElementById('referral-doctor');
        if (doctorInput) {
            doctorInput.value = referral?.doctor || '';
        }
        const notesInput = document.getElementById('referral-notes');
        if (notesInput) {
            notesInput.value = referral?.notes || '';
        }
        const descriptionInput = document.getElementById('referral-description');
        if (descriptionInput) {
            const manualDescription = referral?.referralDescription;
            if (manualDescription) {
                descriptionInput.value = manualDescription;
            } else {
                const reasons = Array.isArray(referral?.reasons) ? referral.reasons : [];
                if (reasons.length > 0) {
                    const descriptionText = reasons
                        .map((reason, index) => {
                            const text = reason?.reasonDescription || '';
                            return text ? `${index + 1}. ${text}` : '';
                        })
                        .filter((line) => !!line)
                        .join('\n');
                    descriptionInput.value = descriptionText || referral?.aiSuggestion || '';
                } else {
                    descriptionInput.value = referral?.aiSuggestion || '';
                }
            }
        }
        const autoAppointmentInput = document.getElementById('auto-appointment');
        if (autoAppointmentInput) {
            autoAppointmentInput.checked = referral?.appointmentStatus === 'confirmed'
                || referral?.appointmentStatus === 'pending';
        }
        const patientNotificationInput = document.getElementById('patient-notification');
        if (patientNotificationInput) {
            patientNotificationInput.checked = referral?.notificationStatus === 'sent';
        }
        const wechatNotificationInput = document.getElementById('wechat-notification');
        if (wechatNotificationInput) {
            wechatNotificationInput.checked = referral?.notificationStatus === 'sent';
        }
        const followupReminderInput = document.getElementById('followup-reminder');
        if (followupReminderInput) {
            followupReminderInput.checked = true;
        }
    }

    /**
     * 显示一键转诊模态框
     */
    showReferralModal() {
        const modalElement = document.getElementById('referralModal');
        if (!modalElement) {
            if (typeof showMessage === 'function') {
                showMessage('找不到一键转诊模态框', 'error');
            }
            return;
        }
        // this.cleanupModalBackdrops(); // 移除此处调用，避免与 show() 产生的 backdrop 发生竞态条件
        this.referralModalInstance = bootstrap.Modal.getOrCreateInstance(modalElement, {
            backdrop: 'static',
            keyboard: true,
        });
        // 显示模态框前更新预约与通知复选框状态
        this.updateNotificationCheckboxes();
        // 确保每次显示模态框时都应用正确的模式（主要是为了控制预览按钮的显示）
        this.applyModalMode(this.isEditMode ? 'edit' : 'create', this.editingReferral);

        this.referralModalInstance.show();
    }

    /**
     * 进入编辑模式
     */
    enterReferralEditMode(referral) {
        this.isEditMode = true;
        this.editingReferral = referral;
        this.currentReferralId = referral?.id || null;
        this.populateReferralForm(referral);
        this.applyModalMode('edit', referral);
    }

    /**
     * 清理多余的模态框backdrop
     * 确保backdrop数量与打开的模态框数量一致
     */
    cleanupModalBackdrops() {
        setTimeout(() => {
            const openModals = document.querySelectorAll('.modal.show');
            const backdrops = document.querySelectorAll('.modal-backdrop');

            console.log(`🧹 检查backdrop: 打开的模态框=${openModals.length}, backdrop数量=${backdrops.length}`);

            // 如果backdrop数量多于打开的模态框，移除多余的
            if (backdrops.length > openModals.length) {
                console.log(`🗑️ 清理多余的backdrop: ${backdrops.length} -> ${openModals.length}`);
                // 从后往前删除多余的backdrop
                const toRemove = backdrops.length - openModals.length;
                for (let i = 0; i < toRemove; i++) {
                    const lastBackdrop = backdrops[backdrops.length - 1 - i];
                    if (lastBackdrop) {
                        console.log(`🗑️ 移除第 ${backdrops.length - i} 个backdrop`);
                        lastBackdrop.remove();
                    }
                }
            }

            // 如果没有打开的模态框，清理所有遗留的backdrop和body样式
            if (openModals.length === 0) {
                console.log('🧹 没有打开的模态框，清理所有backdrop和body样式');
                // 移除所有可能遗留的backdrop
                document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
                    backdrop.remove();
                });

                // 恢复body样式
                document.body.classList.remove('modal-open');
                document.body.style.removeProperty('overflow');
                document.body.style.removeProperty('padding-right');
            } else if (backdrops.length === openModals.length && backdrops.length === 1) {
                console.log('✅ backdrop数量正常（1个模态框，1个backdrop）');
            }
        }, 150);
    }

    /**
     * 启用成功模态框的背景暗色
     */
    showSuccessOverlay() {
        let overlay = document.getElementById('referral-success-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'referral-success-overlay';
            overlay.className = 'referral-success-overlay';
            document.body.appendChild(overlay);
        }
        overlay.style.display = 'block';
    }

    hideSuccessOverlay() {
        const overlay = document.getElementById('referral-success-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    /**
     * 提交转诊
     */
    async submitReferral() {
        console.log('📤 提交转诊');
        const submitBtn = document.querySelector('button[onclick="submitReferral()"]');
        const isEditing = this.isEditMode && !!this.currentReferralId;
        const originalLabel = isEditing ? this.defaultSaveLabel : this.defaultSubmitLabel;
        const loadingLabel = isEditing
            ? '<i class="fas fa-spinner fa-spin"></i> 保存中...'
            : '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = loadingLabel;
        }
        try {
            const selectedDeptInput = document.getElementById('selected-department');
            const descriptionInput = document.getElementById('referral-description');
            const referralDateInput = document.getElementById('referral-date');
            const expectedVisitDateInput = document.getElementById('expected-visit-date');
            const notesInput = document.getElementById('referral-notes');
            const priorityInput = document.getElementById('referral-priority');
            const descriptionValue = descriptionInput ? descriptionInput.value.trim() : '';
            const notesValue = notesInput ? notesInput.value.trim() : '';
            const priorityValue = priorityInput ? priorityInput.value : 'normal';
            const referralDateValue = referralDateInput?.value?.trim() || '';
            const expectedVisitDateValue = expectedVisitDateInput?.value?.trim() || '';
            const referralDoctorInput = document.getElementById('referral-doctor');
            console.log('👨‍⚕️ 获取到的转诊医生输入框值:', referralDoctorInput?.value);

            if (!referralDateValue) {
                throw new Error('请选择转诊日期');
            }
            const formattedReferralDate = this.formatDateTimeForApi(referralDateValue);
            const formattedExpectedVisitDate = expectedVisitDateValue
                ? this.formatDateTimeForApi(expectedVisitDateValue)
                : null;
            if (!selectedDeptInput || !selectedDeptInput.value) {
                throw new Error('请选择转入科室');
            }

            let result;

            if (isEditing) {
                // 构建更新载荷
                const updatePayload = {
                    departmentName: selectedDeptInput.value.trim(),
                    doctor: referralDoctorInput.value.trim(),
                    ...(descriptionValue ? { referralDescription: descriptionValue } : {}),
                    notes: notesValue,
                    priority: priorityValue,
                    referralDate: formattedReferralDate,
                    ...(formattedExpectedVisitDate ? { expectedVisitDate: formattedExpectedVisitDate } : {})
                };
                console.log('📤 更新转诊数据:', updatePayload, 'ID:', this.currentReferralId);
                result = await this.manager.updateReferral(this.currentReferralId, updatePayload);
                console.log('✅ 转诊更新成功:', result);
                this.editingReferral = result;
            } else {
                if (!this.manager.currentOrderId) {
                    throw new Error('缺少订单信息，请刷新页面重试');
                }
                if (!this.manager.currentCustomerId) {
                    throw new Error('缺少客户信息，请刷新页面重试');
                }

                const userId = window.currentUserId || window.user?.userId || 1;

                // 转诊单号由后端自动生成，前端不再传递
                // 收集用户勾选的原因 ID（未勾选的不进入转诊单）
                const checkedCheckboxes = document.querySelectorAll(
                    '#referral-analysis .reason-select-checkbox:checked'
                );
                const selectedReasonIds = Array.from(checkedCheckboxes).map(
                    cb => parseInt(cb.getAttribute('data-reason-id'), 10)
                ).filter(id => !isNaN(id));
                console.log('📋 用户选择的转诊原因 IDs:', selectedReasonIds);

                const referralData = {
                    orderId: this.manager.currentOrderId,
                    customerId: this.manager.currentCustomerId,
                    departmentName: selectedDeptInput.value.trim(),
                    doctor: referralDoctorInput.value.trim(),
                    referralDate: formattedReferralDate,
                    ...(formattedExpectedVisitDate ? { expectedVisitDate: formattedExpectedVisitDate } : {}),
                    ...(descriptionValue ? { referralDescription: descriptionValue } : {}),
                    notes: notesValue,
                    priority: priorityValue,
                    selectedReasonIds: selectedReasonIds.length > 0 ? selectedReasonIds : undefined
                };

                console.log('📤 提交转诊数据:', referralData);

                result = await this.manager.createReferral(referralData);
                console.log('✅ 转诊创建成功:', result);
            }

            this.currentReferralId = result.id;

            const successReferralIdEl = document.getElementById('success-referral-id');
            const successReferralDeptEl = document.getElementById('success-referral-dept');

            if (successReferralIdEl) {
                successReferralIdEl.textContent = result.referralNo;
            }
            if (successReferralDeptEl) {
                successReferralDeptEl.textContent = result.departmentName || '未知科室';
            }

            const referralModalEl = document.getElementById('referralModal');
            const successModalEl = document.getElementById('referralSuccessModal');

            // 显示成功模态框的函数
            const showSuccessModal = () => {
                this.cleanupModalBackdrops();
                setTimeout(() => {
                    this.cleanupModalBackdrops();
                    if (successModalEl) {
                        const successModal = new bootstrap.Modal(successModalEl);
                        successModalEl.addEventListener('show.bs.modal', () => {
                            this.showSuccessOverlay();
                        }, { once: true });
                        successModalEl.addEventListener('hidden.bs.modal', () => {
                            this.hideSuccessOverlay();
                        }, { once: true });
                        successModal.show();
                    }
                }, 100);
            };

            // 关闭转诊模态框，等待完全关闭后再显示成功模态框
            console.log('🔍 开始关闭转诊模态框...');
            if (referralModalEl) {
                let referralModal = bootstrap.Modal.getInstance(referralModalEl);
                if (!referralModal) {
                    referralModal = bootstrap.Modal.getOrCreateInstance(referralModalEl);
                }
                if (referralModal) {
                    // 临时移除 backdrop: 'static' 限制，允许关闭
                    if (referralModal._config && referralModal._config.backdrop === 'static') {
                        referralModal._config.backdrop = true;
                    }
                    // 监听模态框完全关闭事件，然后显示成功模态框
                    const handleHidden = () => {
                        console.log('✅ 转诊模态框已完全关闭');
                        referralModalEl.classList.remove('show');
                        referralModalEl.style.display = 'none';
                        referralModalEl.setAttribute('aria-hidden', 'true');
                        referralModalEl.removeAttribute('aria-modal');
                        referralModalEl.removeAttribute('role');
                        // 清理 backdrop
                        this.cleanupModalBackdrops();
                        // 等待一小段时间确保 DOM 更新完成，然后显示成功模态框
                        setTimeout(() => {
                            showSuccessModal();
                        }, 200);
                    };
                    referralModalEl.addEventListener('hidden.bs.modal', handleHidden, { once: true });
                    try {
                        referralModal.hide();
                        // 如果 hide() 没有触发事件，设置超时强制关闭
                        setTimeout(() => {
                            if (referralModalEl.classList.contains('show')) {
                                console.warn('⚠️ 模态框未正常关闭，强制关闭');
                                handleHidden();
                            }
                        }, 500);
                    } catch (hideError) {
                        console.error('❌ 关闭转诊模态框失败:', hideError);
                        // 如果关闭失败，强制清理并显示成功模态框
                        referralModalEl.removeEventListener('hidden.bs.modal', handleHidden);
                        referralModalEl.classList.remove('show');
                        referralModalEl.style.display = 'none';
                        referralModalEl.setAttribute('aria-hidden', 'true');
                        referralModalEl.removeAttribute('aria-modal');
                        referralModalEl.removeAttribute('role');
                        this.cleanupModalBackdrops();
                        setTimeout(() => {
                            showSuccessModal();
                        }, 200);
                    }
                } else {
                    // 如果没有实例，直接清理并显示成功模态框
                    referralModalEl.classList.remove('show');
                    referralModalEl.style.display = 'none';
                    referralModalEl.setAttribute('aria-hidden', 'true');
                    referralModalEl.removeAttribute('aria-modal');
                    referralModalEl.removeAttribute('role');
                    this.cleanupModalBackdrops();
                    setTimeout(() => {
                        showSuccessModal();
                    }, 200);
                }
            } else {
                console.warn('⚠️ 未找到 referralModal 元素，直接显示成功模态框');
                showSuccessModal();
            }

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = this.defaultSubmitLabel;
            }

            await this.loadReferralHistory();
        } catch (error) {
            console.error('❌ 提交转诊失败:', error);
            if (typeof showMessage === 'function') {
                showMessage(error.message || '提交失败，请稍后重试', 'error');
            } else {
                alert(error.message || '提交失败，请稍后重试');
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalLabel;
            }
        }
    }

    /**
     * 收集转诊原因
     */
    collectReasons() {
        const reasons = [];
        // 查找所有的转诊原因项（使用新的类名）
        const reasonElements = document.querySelectorAll('.clinical-finding-item');
        console.log(`🔍 找到 ${reasonElements.length} 条转诊原因`);

        reasonElements.forEach((item, index) => {
            // 提取原因信息
            const strongElement = item.querySelector('strong');

            // 获取所有 .small.text-muted 元素，使用更精确的方式提取数据
            const textMutedElements = item.querySelectorAll('.small.text-muted');

            // 遍历找到包含"检查结果："和"参考范围："的元素
            let value = '';
            let reference = '';

            textMutedElements.forEach((el) => {
                const text = el.textContent || '';
                if (text.includes('检查结果：')) {
                    value = text.replace('检查结果：', '').trim();
                } else if (text.includes('参考范围：')) {
                    reference = text.replace('参考范围：', '').trim();
                }
            });

            if (strongElement) {
                const itemName = strongElement.textContent?.replace('异常', '').trim() || '';
                const description = `${itemName}：${value}（参考范围：${reference || '未提供'}）`;

                // 从 class 中提取严重程度
                let severity = 'moderate';
                if (item.classList.contains('severe') || item.classList.contains('critical')) {
                    severity = 'severe';
                } else if (item.classList.contains('moderate')) {
                    severity = 'moderate';
                } else if (item.classList.contains('mild')) {
                    severity = 'mild';
                }

                console.log(`  - 原因 ${index + 1}: ${description} (严重程度: ${severity})`);
                reasons.push({
                    reasonDescription: description,
                    severity: severity,
                    source: 'manual',
                    sortOrder: index,
                });
            }
        });

        console.log(`✅ 共收集到 ${reasons.length} 条转诊原因`);
        return reasons;
    }

    /**
     * 预览转诊单
     * 支持两种模式：
     * 1. 如果有 currentReferralId，则预览已保存的转诊记录
     * 2. 如果没有，则从模态框表单数据生成预览（使用统一的预览页面）
     */
    async previewReferral() {
        console.log('🔍 预览转诊单');
        if (!this.currentReferralId) {
            if (typeof showMessage === 'function') {
                showMessage('请先提交转诊单后再进行预览', 'warning');
            } else {
                alert('请先提交转诊单后再进行预览');
            }
            return;
        }
        console.log('📋 预览已保存的转诊记录，ID:', this.currentReferralId);
        this.openReferralPreviewWindow(this.currentReferralId);
    }

    /**
     * 预览指定的转诊记录
     */
    previewReferralRecord(referralId) {
        console.log('🔍 预览转诊记录:', referralId);
        const normalizedId = String(referralId || '').trim();
        if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
            if (typeof showMessage === 'function') {
                showMessage('无法获取有效的转诊记录ID', 'warning');
            }
            return;
        }
        this.openReferralPreviewWindow(normalizedId);
    }

    /**
     * 打开转诊单预览页面
     */
    openReferralPreviewWindow(referralId) {
        const referralUrl = `/referral-print?id=${encodeURIComponent(referralId)}`;
        const printWindow = window.open(
            referralUrl,
            'referral-preview',
            'width=1200,height=800,scrollbars=yes,resizable=yes',
        );
        if (printWindow) {
            printWindow.focus();
        } else {
            if (typeof showMessage === 'function') {
                showMessage('无法打开预览窗口，请检查浏览器弹窗设置', 'warning');
            } else {
                alert('无法打开预览窗口，请检查浏览器弹窗设置');
            }
        }
    }

    /**
     * 从模态框收集表单数据
     */
    async collectFormData() {
        console.log('📦 开始收集表单数据...');

        const customerId = new URLSearchParams(window.location.search).get('customerId');
        const selectedDeptInput = document.getElementById('selected-department');
        const referralDateInput = document.getElementById('referral-date'); // 转诊日期
        const expectedVisitDateInput = document.getElementById('expected-visit-date'); // 期望就诊时间
        const referralDoctorInput = document.getElementById('referral-doctor'); // 转诊医生
        const priorityInput = document.getElementById('referral-priority');
        const referralNotesInput = document.getElementById('referral-notes');
        const customerNameElement = document.getElementById('customer-name');

        console.log('  - 客户ID:', customerId);
        console.log('  - 客户姓名元素:', customerNameElement);
        console.log('  - 客户姓名值:', customerNameElement?.textContent?.trim());
        console.log('  - 转诊科室:', selectedDeptInput?.value);
        console.log('  - 转诊日期:', referralDateInput?.value);
        console.log('  - 期望就诊时间:', expectedVisitDateInput?.value);
        console.log('  - 转诊医生:', referralDoctorInput?.value);
        console.log('  - 优先级:', priorityInput?.value);
        console.log('  - 备注:', referralNotesInput?.value);

        if (!selectedDeptInput?.value) {
            throw new Error('请选择转诊科室');
        }

        // 获取客户详细信息（从页面中提取）
        let customerInfo = {};
        try {
            // 尝试从全局变量获取
            if (window.customerData) {
                customerInfo = window.customerData;
                console.log('  ✅ 从 window.customerData 获取客户信息:', customerInfo);
            } else {
                // 从页面DOM元素获取（使用ID选择器，因为页面主体的客户信息卡片使用ID）
                const genderElement = document.getElementById('customer-gender');
                const birthdayElement = document.getElementById('customer-birthday'); // 获取生日而不是年龄
                const idCardElement = document.getElementById('customer-idcard'); // 修正：使用 customer-idcard
                const addressElement = document.getElementById('customer-address');

                // 手机号码：尝试从多个可能的位置获取
                let phoneValue = '';
                // 1. 尝试从手机号码列表获取第一个
                const phonesListElement = document.getElementById('customer-phones-list');
                if (phonesListElement) {
                    const firstPhoneSpan = phonesListElement.querySelector('.phone-number');
                    if (firstPhoneSpan) {
                        phoneValue = firstPhoneSpan.textContent?.trim() || '';
                    }
                }
                // 2. 如果列表中没有，尝试从单个手机号元素获取（兼容其他页面）
                if (!phoneValue) {
                    const phoneElement = document.getElementById('customer-phone');
                    phoneValue = phoneElement?.textContent?.trim() || '';
                }

                console.log('  📍 从页面DOM元素获取客户信息:');
                console.log('    - 性别元素:', genderElement, '值:', genderElement?.textContent?.trim());
                console.log('    - 生日元素:', birthdayElement, '值:', birthdayElement?.textContent?.trim());
                console.log('    - 电话值:', phoneValue);
                console.log('    - 身份证元素:', idCardElement, '值:', idCardElement?.textContent?.trim());
                console.log('    - 地址元素:', addressElement, '值:', addressElement?.textContent?.trim());

                customerInfo = {
                    gender: genderElement?.textContent?.trim() || '',
                    birthDate: birthdayElement?.textContent?.trim() || '', // 使用 birthDate 字段
                    phone: phoneValue,
                    idCard: idCardElement?.textContent?.trim() || '',
                    address: addressElement?.textContent?.trim() || ''
                };

                console.log('  ✅ 提取的客户信息:', customerInfo);
            }
        } catch (e) {
            console.error('❌ 获取客户详细信息失败:', e);
        }

        // 获取转诊原因（优先从后端按订单查询，确保与正式打印一致）
        let reasons = [];
        try {
            if (this.manager.currentOrderId) {
                const orderReasons = await this.manager.getReasonsByOrder(this.manager.currentOrderId);
                if (Array.isArray(orderReasons)) {
                    reasons = orderReasons;
                }
            }
        } catch (e) {
            console.warn('获取订单转诊原因失败，尝试使用备用数据：', e);
        }

        // 如果没有转诊原因，不做特殊处理

        // 获取转诊描述
        const descriptionInput = document.getElementById('referral-description');
        const referralDescription = descriptionInput ? descriptionInput.value.trim() : '';

        // 从后端获取预览转诊单号
        let previewReferralNo = ''; // 默认值
        try {
            console.log('  📡 正在从后端获取预览转诊单号...');
            previewReferralNo = await this.manager.getNextReferralNo();
            console.log('  ✅ 获取到预览单号:', previewReferralNo);
        } catch (e) {
            console.warn('  ⚠️ 获取预览单号失败，使用临时单号:', e);
        }

        const formData = {
            customerId,
            customerName: customerNameElement?.textContent?.trim() || '未知',
            customerInfo: customerInfo,
            department: selectedDeptInput.value,
            referralDate: this.formatDateTimeForApi(referralDateInput?.value || ''), // 转诊日期：转换为 API 格式
            expectedVisitDate: this.formatDateTimeForApi(expectedVisitDateInput?.value || ''), // 期望就诊时间：转换为 API 格式
            priority: priorityInput?.value || 'normal',
            doctorName: referralDoctorInput?.value || window.user?.name || '健康管理师', // 转诊医生：优先使用表单填写的值
            notes: referralNotesInput?.value || '',
            referralDescription: referralDescription,
            reasons: reasons,
            referralNo: previewReferralNo // 使用从后端获取的预览单号
        };

        console.log('✅ 表单数据收集完成:', formData);
        return formData;
    }

    /**
     * 将表单数据转换为预览页面所需的格式
     * 将 collectFormData 返回的格式转换为 API 返回的格式
     */
    convertFormDataToPreviewFormat(formData) {
        console.log('🔄 转换表单数据为预览格式...');

        // 获取医疗历史数据
        const getMedicalHistoryText = (typeCode) => {
            try {
                const healthData = window.customerData || window.currentCustomer;
                if (!healthData || !healthData.medicalHistory) {
                    return '';
                }
                const records = healthData.medicalHistory.filter(item => item.typeCode === typeCode);
                return records.map(r => r.content).join('；');
            } catch (e) {
                return '';
            }
        };

        // 获取用药信息
        const getMedicationText = (typeCode) => {
            try {
                const healthData = window.customerData || window.currentCustomer;
                if (!healthData || !healthData.medication) {
                    return '';
                }
                const records = healthData.medication.filter(item => item.typeCode === typeCode);
                return records.map(r => r.content).join('；');
            } catch (e) {
                return '';
            }
        };

        // 转换为 API 格式
        console.log('🔄 正在转换预览数据格式...');
        console.log('  - 源数据转诊单号:', formData.referralNo);

        const previewData = {
            referral: {
                id: null,
                referralNo: formData.referralNo,
                referralDate: formData.referralDate,
                expectedVisitDate: formData.expectedVisitDate,
                priority: formData.priority,
                healthManagerName: formData.doctorName,
                notes: formData.notes,
                referralDescription: formData.referralDescription || ''
            },
            customer: {
                name: formData.customerName,
                gender: formData.customerInfo?.gender || '',
                birthDate: formData.customerInfo?.birthDate || '',
                birthday: formData.customerInfo?.birthDate || '', // 兼容字段
                phone: formData.customerInfo?.phone || '',
                idCard: formData.customerInfo?.idCard || '',
                address: formData.customerInfo?.address || '',
                email: formData.customerInfo?.email || '',
                occupation: formData.customerInfo?.occupation || '',
                bloodType: formData.customerInfo?.bloodType || '',
                emergencyContact: formData.customerInfo?.emergencyContact || '',
                emergencyPhone: formData.customerInfo?.emergencyPhone || '',
                medicalHistory: getMedicalHistoryText('CHRONIC'),
                familyHistory: getMedicalHistoryText('GENETIC'),
                allergyHistory: getMedicalHistoryText('ALLERGY'),
                currentMedication: getMedicationText('LONG_TERM')
            },
            department: {
                id: null,
                name: formData.department,
                deptName: formData.department // 兼容字段
            },
            reasons: (formData.reasons || []).map((reason, index) => {
                const severity = this.normalizeSeverityForPreview(reason.severity);
                const healthIndicatorType = reason.healthIndicatorType || reason.itemName || '健康指标';
                const healthIndicatorValue = reason.healthIndicatorValue || reason.value || '';
                const referenceRange = reason.referenceRange || reason.reference || '';
                const description =
                    reason.reasonDescription ||
                    reason.description ||
                    `${healthIndicatorType}${healthIndicatorValue ? `：${healthIndicatorValue}` : ''}${referenceRange ? `（参考范围：${referenceRange}）` : ''}`;
                return {
                    id: reason.id ?? null,
                    healthIndicatorType: healthIndicatorType,
                    healthIndicatorValue: healthIndicatorValue,
                    severity: severity,
                    reasonDescription: description,
                    referenceRange: referenceRange
                };
            })
        };

        console.log('✅ 数据转换完成');
        return previewData;
    }

    // ========================================
    // 已废弃的方法（已由 EJS 模板替代）
    // ========================================
    //
    // 以下方法已经不再使用，现在使用统一的 referral-print.ejs 模板
    // 通过 previewReferral() → convertFormDataToPreviewFormat() → sessionStorage → EJS 渲染
    // 
    // 删除原因：
    // 1. ❌ 在 JS 中维护大量 HTML 字符串不符合最佳实践
    // 2. ❌ 造成两套模板（JS HTML 字符串 + EJS 模板）维护困难
    // 3. ❌ 样式不统一，容易出现不一致
    // 4. ✅ 现在统一使用 EJS 服务端渲染，代码更清晰
    //
    // 如需查看历史代码，请查看 Git 历史记录
    // ========================================

    /**
     * 打印转诊单
     */
    async printReferral() {
        console.log('🖨️ 打印转诊单');
        const referralIdElement = document.getElementById('success-referral-id');
        let referralId = this.currentReferralId;
        if (referralIdElement) {
            const referralNo = referralIdElement.textContent.trim();
            try {
                const list = await this.manager.getReferralList({
                    referralNo: referralNo,
                    pageSize: 1,
                });
                if (list.data && list.data.length > 0) {
                    referralId = list.data[0].id;
                }
            } catch (error) {
                console.error('查询转诊记录失败:', error);
            }
        }
        if (!referralId) {
            if (typeof showMessage === 'function') {
                showMessage('请先创建转诊记录', 'warning');
            } else {
                alert('请先创建转诊记录');
            }
            return;
        }
        const referralUrl = `/referral-print?id=${referralId}`;
        const printWindow = window.open(
            referralUrl,
            'referral-print',
            'width=1200,height=800,scrollbars=yes,resizable=yes',
        );
        if (printWindow) {
            printWindow.onload = function () {
                printWindow.print();
            };
        } else {
            if (typeof showMessage === 'function') {
                showMessage('无法打开打印窗口，请检查浏览器弹窗设置', 'warning');
            } else {
                alert('无法打开打印窗口，请检查浏览器弹窗设置');
            }
        }
    }

    /**
     * 初始化转诊表单
     */
    async initializeReferralForm() {
        console.log('🔧 初始化转诊表单');
        try {
            await Promise.all([
                this.loadReferralAnalysis(),
                this.loadDepartmentSelection(),
                this.loadReferralFormFields()
            ]);
        } catch (error) {
            console.error('❌ 初始化转诊表单失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('初始化转诊表单失败', 'error');
            }
        }
    }

    /**
     * 获取严重程度的优先级（数值越小优先级越高）
     * 排序规则：重度(Severe/High) > 中度(Moderate/Medium) > 轻度(Mild/Low) > 正常(Normal)
     */
    getSeverityPriority(severity) {
        const priorities = {
            'critical': 0,
            'severe': 0,
            'high': 0,
            'moderate': 1,
            'medium': 1,
            'mild': 2,
            'low': 2,
            'normal': 3
        };
        const normalizedSeverity = (severity || '').toString().toLowerCase();
        return priorities[normalizedSeverity] ?? 99;
    }

    /**
     * 归一化严重程度，统一映射为 high/medium/low
     */
    normalizeSeverityForPreview(rawSeverity) {
        const severity = (rawSeverity || '').toString().toLowerCase();
        if (severity === 'critical' || severity === 'severe' || severity === 'high') {
            return 'high';
        }
        if (severity === 'moderate' || severity === 'medium') {
            return 'medium';
        }
        if (severity === 'mild' || severity === 'low') {
            return 'low';
        }
        if (severity === 'normal') {
            return 'normal';
        }
        return 'medium';
    }

    /**
     * 从原因对象中获取严重程度（兼容大小写字段）
     */
    getSeverityFromReason(reason) {
        if (!reason) return 'medium';
        // 优先使用 severity，其次 Severity，最后默认为 medium
        const val = reason.severity || reason.Severity;
        // 如果值存在但不是字符串（比如是数字），可能需要映射，这里假设是字符串
        return val || 'medium';
    }

    /**
     * 按严重程度排序转诊原因
     */
    sortReasonsBySeverity(reasons) {
        if (!Array.isArray(reasons)) return [];
        return [...reasons].sort((a, b) => {
            return this.getSeverityPriority(a.severity) - this.getSeverityPriority(b.severity);
        });
    }

    /**
     * 根据转诊原因的最高严重程度自动设置全局优先级
     */
    updatePriorityBasedOnReasons() {
        console.log('🔄 根据转诊原因更新全局优先级...');

        // 获取所有转诊原因
        const reasonElements = document.querySelectorAll('.clinical-finding-item');
        if (reasonElements.length === 0) {
            console.log('  - 没有找到转诊原因，保持默认优先级');
            return;
        }

        // 提取所有严重程度
        const severities = [];
        reasonElements.forEach(item => {
            if (item.classList.contains('severe') || item.classList.contains('critical')) {
                severities.push('severe');
            } else if (item.classList.contains('moderate')) {
                severities.push('moderate');
            } else if (item.classList.contains('mild')) {
                severities.push('mild');
            }
        });

        console.log('  - 找到的严重程度:', severities);

        // 根据最高严重程度设置全局优先级
        // 严重程度 -> 全局优先级映射：
        // severe/critical -> urgent (紧急)
        // moderate -> high (高)
        // mild -> normal (正常)
        let priority = 'normal';

        if (severities.includes('severe') || severities.includes('critical')) {
            priority = 'urgent';
        } else if (severities.includes('moderate')) {
            priority = 'high';
        } else if (severities.includes('mild')) {
            priority = 'normal';
        }

        console.log('  - 计算出的优先级:', priority);

        // 设置优先级下拉框
        const priorityInput = document.getElementById('referral-priority');
        if (priorityInput) {
            priorityInput.value = priority;
            console.log('  ✅ 已自动设置优先级为:', priority);
        } else {
            console.warn('  ⚠️ 未找到优先级下拉框');
        }
    }

    /**
     * 加载转诊原因分析（统一渲染订单原因，并自动合并未采纳AI建议）
     */
    async loadReferralAnalysis() {
        const container = document.getElementById('referral-analysis');
        if (!container) return;
        container.innerHTML = '<div class="text-center text-muted"><i class="fas fa-spinner fa-spin me-2"></i>加载转诊原因...</div>';

        try {
            const orderId = this.manager.currentOrderId;

            let html = `
                <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                    <span class="text-muted small">
                        <i class="fas fa-clipboard-list me-1"></i>转诊原因
                        <span class="ms-1" style="font-size:0.72rem;color:#9ca3af;">勾选后进入转诊单，默认全选</span>
                    </span>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-secondary" type="button"
                            onclick="(function(){const cs=document.querySelectorAll('#referral-analysis .reason-select-checkbox');const allChecked=[...cs].every(c=>c.checked);cs.forEach(c=>c.checked=!allChecked);})()"
                            title="切换全选/取消全选">
                            <i class="fas fa-check-square me-1"></i>全选/取消
                        </button>
                        <button class="btn btn-sm btn-outline-primary" type="button" onclick="window.referralUI?.addReason()">
                            <i class="fas fa-plus me-1"></i>新增转诊原因
                        </button>
                    </div>
                </div>
            `;

            let savedReasons = orderId ? await this.manager.getReasonsByOrder(orderId) : [];

            // 按严重程度排序：重度 > 中度 > 轻度
            savedReasons = this.sortReasonsBySeverity(savedReasons);

            // 统一渲染"原因卡片"，提供编辑/删除
            const toClass = (sev) => {
                const s = (sev || '').toLowerCase();
                return s === 'high' || s === 'severe' || s === 'critical' ? 'severe' :
                    s === 'medium' || s === 'moderate' ? 'moderate' : 'mild';
            };

            (savedReasons || []).forEach((r) => {
                const severity = this.getSeverityFromReason(r);
                const normalizedSev = (severity || '').toLowerCase();
                const sevClass = toClass(severity);
                const isABClass = r.source === 'ab_classification';
                const isAI = r.source === 'ai';

                // 从 reasonDescription 中解析 AB 类型（A/B）
                let abType = '';
                if (isABClass && r.reasonDescription) {
                    const m = r.reasonDescription.match(/【([AB])类/);
                    if (m) abType = m[1];
                }

                // 合并的单一徽章：AB类直接显示"A类异常"或"B类异常"，其余统一为"其他异常"
                let badge = '';
                if (isABClass && abType === 'A') {
                    badge = '<span class="badge" style="background:#dc3545;">A类异常</span>';
                } else if (isABClass && abType === 'B') {
                    badge = '<span class="badge" style="background:#f59e0b;">B类异常</span>';
                } else if (isABClass) {
                    badge = '<span class="badge" style="background:#dc3545;">AB类异常</span>';
                } else {
                    badge = '<span class="badge bg-secondary">其他异常</span>';
                }

                const healthType = r.healthIndicatorType || '转诊原因';
                const healthValue = r.healthIndicatorValue || '';
                const suggestion = r.suggestion || '';
                const desc = r.reasonDescription || '';
                // AB 类的 reasonDescription 格式为"【A类检验异常】itemName：result"，不再重复显示
                const showDesc = !isABClass && desc && desc !== healthType;

                const suggestionIcon = (normalizedSev === 'high' || normalizedSev === 'severe' || abType === 'A')
                    ? '<i class="fas fa-exclamation-triangle me-1"></i>'
                    : '<i class="fas fa-info-circle me-1"></i>';

                html += `
                    <div class="clinical-finding-item saved-reason ${sevClass}" data-reason-id="${r.id}">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <div class="flex-grow-1 d-flex align-items-center gap-1 flex-wrap">
                                <input type="checkbox"
                                    class="reason-select-checkbox form-check-input flex-shrink-0"
                                    id="reason-cb-${r.id}"
                                    data-reason-id="${r.id}"
                                    checked
                                    title="勾选此原因进入转诊单"
                                    style="width:1rem;height:1rem;cursor:pointer;margin-top:1px;">
                                <strong>${this.escapeHtml(healthType)}</strong>
                            </div>
                            <div class="d-flex align-items-center gap-2 flex-shrink-0 ms-2">
                                ${badge}
                                <button class="btn btn-sm btn-link text-primary p-0" onclick="window.referralUI?.editReason(${r.id})" title="编辑">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-sm btn-link text-danger p-0" onclick="window.referralUI?.deleteReason(${r.id})" title="删除">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        ${healthValue ? `<div class="text-muted small mb-1">检查结果：${this.escapeHtml(healthValue.length > 120 ? healthValue.slice(0, 120) + '…' : healthValue)}</div>` : ''}
                        ${showDesc ? `<div class="text-muted small mb-1">${this.escapeHtml(desc)}</div>` : ''}
                        ${suggestion ? `
                            <div class="suggestion-text">
                                ${suggestionIcon}
                                <span>${this.escapeHtml(suggestion.length > 120 ? suggestion.slice(0, 120) + '…' : suggestion)}</span>
                            </div>` : ''}
                    </div>
                `;
            });

            container.innerHTML = html;
            this.updateReasonsCount();
            // 在编辑模式下，不自动更新优先级，保持数据库中的原始值
            if (!this.isEditMode) {
                this.updatePriorityBasedOnReasons();
            }

            // 同时更新转诊异常概览
            await this.loadReferralReasonsToAbnormalOverview();
        } catch (e) {
            console.error('加载转诊原因失败:', e);
            container.innerHTML = '<div class="text-center text-danger"><i class="fas fa-times-circle me-2"></i>加载失败</div>';
        }
    }

    /**
     * 获取建议文本 - 与原型保持一致
     */
    getRecommendationText(item, severity) {
        const recommendations = {
            '血压': {
                'severe': '血压显著升高，存在心血管事件风险，建议立即专科评估',
                'moderate': '血压升高，需要专科指导用药和生活方式干预'
            },
            '总胆固醇': {
                'moderate': '血脂水平偏高，需要专科指导用药和生活方式干预'
            },
            '血糖': {
                'moderate': '血糖控制不佳，需要专科指导调整治疗方案'
            }
        };
        return recommendations[item]?.[severity] || '需要专科进一步评估';
    }

    /**
     * 加载科室选择区域（从数据库获取所有科室，同时标记推荐科室）
     */
    async loadDepartmentSelection() {
        const container = document.getElementById('department-selection');
        if (!container) {
            console.warn('找不到科室选择容器');
            return;
        }
        container.innerHTML = '<div class="col-12 text-center text-muted"><i class="fas fa-spinner fa-spin me-2"></i>加载科室...</div>';
        try {
            let recommendedDepartments = [];
            if (this.manager.currentOrderId) {
                const reasons = await this.manager.getReasonsByOrder(this.manager.currentOrderId);
                recommendedDepartments = this.buildRecommendedDepartments(reasons || []);
            } else {
                console.warn('当前订单ID不存在，无法基于转诊原因为科室推荐');
            }
            if (recommendedDepartments.length > 0) {
                this.renderDepartmentCards(container, recommendedDepartments);
                return;
            }
            container.innerHTML = `
                <div class="col-12 text-center text-muted">
                    <i class="fas fa-info-circle me-2"></i>
                    暂无推荐科室
                </div>
            `;
        } catch (error) {
            console.error('❌ 加载科室列表失败:', error);
            container.innerHTML = `
                <div class="col-12 text-center text-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    加载科室列表失败，请刷新重试
                </div>
            `;
        }
    }

    buildRecommendedDepartments(reasons) {
        const departmentMap = new Map();
        reasons.forEach((reason) => {
            const departmentName = (reason.recommendedDepartmentName || '').trim();
            if (!departmentName) {
                return;
            }
            const departmentKey = (reason.recommendedDepartmentKey || departmentName).trim();
            const severityPriority = this.getReasonSeverityPriority(reason.severity);
            const current = departmentMap.get(departmentKey);
            if (current) {
                if (severityPriority < current.severityPriority) {
                    current.severityPriority = severityPriority;
                    current.severity = reason.severity || current.severity;
                }
                if (!current.description && reason.recommendedDepartmentDescription) {
                    current.description = reason.recommendedDepartmentDescription;
                }
                return;
            }
            departmentMap.set(departmentKey, {
                key: departmentKey,
                name: departmentName,
                icon: reason.recommendedDepartmentIcon || this.getDepartmentIcon(departmentName),
                iconColor: reason.recommendedDepartmentIconColor || this.getDepartmentColor(departmentName),
                description: reason.recommendedDepartmentDescription || reason.suggestion || '建议转诊至相关专科进行进一步评估',
                severity: reason.severity || 'medium',
                severityPriority: severityPriority,
                isUrgent: (reason.severity || '').toLowerCase() === 'high'
            });
        });
        const departments = Array.from(departmentMap.values()).sort((a, b) => {
            if (a.severityPriority !== b.severityPriority) {
                return a.severityPriority - b.severityPriority;
            }
            return a.name.localeCompare(b.name);
        });
        return departments.map((dept, index) => {
            const badgeConfig = this.getDepartmentBadgeConfig(index, dept.severityPriority);
            return {
                ...dept,
                badgeText: badgeConfig.text,
                badgeClass: badgeConfig.className,
                isDefault: index === 0
            };
        });
    }

    renderDepartmentCards(container, departments) {
        let html = '';
        departments.forEach((dept, index) => {
            const isDefault = dept.isDefault ?? index === 0;
            const departmentKeyValue = dept.key != null ? dept.key : (dept.id != null ? dept.id : dept.name);
            const departmentKey = String(departmentKeyValue || '');
            const departmentName = dept.name || '未知科室';
            const iconPresentation = this.getIconColorPresentation(dept.iconColor);
            const iconClasses = `${dept.icon || 'fas fa-hospital'} ${iconPresentation.className} fa-2x mb-2`.trim();
            const iconStyleAttr = iconPresentation.styleAttr ? ` style="${this.escapeAttribute(iconPresentation.styleAttr)}"` : '';
            const badgeText = dept.badgeText || dept.badge || '推荐';
            const badgeClass = dept.badgeClass || 'bg-secondary';
            const urgentBadgeHtml = dept.isUrgent ? '<span class="badge bg-warning">紧急</span>' : '';
            const description = dept.description ? this.escapeHtml(dept.description) : '专业医疗服务';
            html += `
                <div class="col-md-6 mb-2">
                    <div class="dept-card card" data-department="${this.escapeAttribute(departmentName)}" data-department-key="${this.escapeAttribute(departmentKey)}">
                        <div class="card-body text-center py-3">
                            <i class="${this.escapeAttribute(iconClasses)}"${iconStyleAttr}></i>
                            <h6 class="mb-1">${this.escapeHtml(departmentName)}</h6>
                            <small class="text-muted">${description}</small>
                            <div class="mt-2">
                                <span class="badge ${this.escapeAttribute(badgeClass)}">${this.escapeHtml(badgeText)}</span>
                                ${urgentBadgeHtml}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
        const cardElements = container.querySelectorAll('.dept-card');
        cardElements.forEach((card) => {
            card.addEventListener('click', (event) => {
                const targetKey = card.dataset.departmentKey || '';
                const targetName = card.dataset.department || card.dataset.departmentName || card.querySelector('h6')?.textContent?.trim() || '';
                this.handleDepartmentSelection(targetKey, targetName, event);
            });
        });
        // 只在编辑模式下，根据已选择的科室来设置选中状态（不自动选中推荐科室）
        if (this.isEditMode) {
            const selectedDeptInput = document.getElementById('selected-department');
            if (selectedDeptInput && selectedDeptInput.value) {
                const selectedDeptName = selectedDeptInput.value.trim();
                const selectedDeptKey = selectedDeptInput.dataset.recommendedDepartmentKey || '';
                // 找到匹配的科室卡片并设置为选中状态（只选中已选择的科室，不选中推荐科室）
                cardElements.forEach((card) => {
                    const cardKey = card.dataset.departmentKey || '';
                    const cardName = card.dataset.department || card.querySelector('h6')?.textContent?.trim() || '';
                    // 只有当科室名称完全匹配时才选中（不根据推荐科室自动选中）
                    if (cardName === selectedDeptName) {
                        card.classList.add('selected');
                        if (selectedDeptKey && cardKey === selectedDeptKey) {
                            selectedDeptInput.dataset.recommendedDepartmentKey = selectedDeptKey;
                        }
                    } else {
                        card.classList.remove('selected');
                    }
                });
            }
        }
        // 新建模式下，不自动选择任何科室（包括默认科室）
    }

    getReasonSeverityPriority(severity) {
        const map = {
            high: 0,
            medium: 1,
            low: 2
        };
        return map[(severity || '').toLowerCase()] ?? 99;
    }

    getDepartmentBadgeConfig(index, severityPriority) {
        if (severityPriority === 0) {
            return index === 0 ? { text: '首选', className: 'bg-danger' } : { text: '重点', className: 'bg-danger' };
        }
        if (severityPriority === 1) {
            return { text: '推荐', className: 'bg-info' };
        }
        return { text: '备选', className: 'bg-secondary' };
    }

    getIconColorPresentation(iconColor) {
        if (!iconColor) {
            return { className: 'text-primary', styleAttr: '' };
        }
        const trimmed = iconColor.trim();
        if (!trimmed) {
            return { className: 'text-primary', styleAttr: '' };
        }
        if (trimmed.startsWith('text-')) {
            return { className: trimmed, styleAttr: '' };
        }
        if (trimmed.startsWith('#') || trimmed.startsWith('rgb') || trimmed.startsWith('var(')) {
            return { className: 'text-primary', styleAttr: `color: ${trimmed};` };
        }
        return { className: `text-${trimmed}`, styleAttr: '' };
    }

    handleDepartmentSelection(departmentKey, departmentName, event) {
        if (event && typeof event.preventDefault === 'function') {
            event.preventDefault();
        }
        const deptKey = departmentKey != null ? String(departmentKey) : '';
        const deptName = departmentName || '';
        this.updateDepartmentCardSelection(deptKey);
        const selectedDeptInput = document.getElementById('selected-department');
        if (typeof window.selectDepartment === 'function') {
            window.selectDepartment(deptKey, deptName);
        } else if (selectedDeptInput) {
            selectedDeptInput.value = deptName;
        }
        if (selectedDeptInput) {
            selectedDeptInput.dataset.recommendedDepartmentKey = deptKey;
        }
    }

    /**
     * 更新科室卡片选中样式
     */
    updateDepartmentCardSelection(departmentKey) {
        const normalizedKey = departmentKey != null ? String(departmentKey) : '';
        const cards = document.querySelectorAll('.dept-card');
        cards.forEach((card) => {
            const cardKey = card.dataset.departmentKey || '';
            const fallbackKey = card.dataset.department || '';
            if (normalizedKey && (cardKey === normalizedKey || (!cardKey && fallbackKey === normalizedKey))) {
                card.classList.add('selected');
            } else {
                card.classList.remove('selected');
            }
        });
    }

    /**
     * 根据科室名称更新科室卡片选中样式（用于编辑模式）
     */
    updateDepartmentCardSelectionByValue(departmentName) {
        if (!departmentName) {
            return;
        }
        const normalizedName = String(departmentName).trim();
        const cards = document.querySelectorAll('.dept-card');
        const selectedDeptInput = document.getElementById('selected-department');
        let foundMatch = false;
        cards.forEach((card) => {
            const cardName = card.dataset.department || card.querySelector('h6')?.textContent?.trim() || '';
            const cardKey = card.dataset.departmentKey || '';
            if (cardName === normalizedName) {
                card.classList.add('selected');
                foundMatch = true;
                // 如果找到了匹配的科室，也更新 input 的 dataset
                if (selectedDeptInput && cardKey) {
                    selectedDeptInput.dataset.recommendedDepartmentKey = cardKey;
                }
            } else {
                card.classList.remove('selected');
            }
        });
        // 如果没有找到匹配的卡片，但 input 中有值，确保 input 的值保持不变
        if (!foundMatch && selectedDeptInput && selectedDeptInput.value === normalizedName) {
            console.log('⚠️ 未找到匹配的科室卡片，但保持 input 值:', normalizedName);
        }
    }

    /**
     * 获取科室图标
     */
    getDepartmentIcon(deptName) {
        const iconMap = {
            '心内科': 'fas fa-heartbeat',
            '急诊科': 'fas fa-ambulance',
            '内科': 'fas fa-stethoscope',
            '内分泌科': 'fas fa-syringe',
            '神经内科': 'fas fa-brain',
            '消化内科': 'fas fa-stomach',
            '外科': 'fas fa-scalpel',
            '骨科': 'fas fa-bone',
            '妇产科': 'fas fa-baby',
            '儿科': 'fas fa-child',
            '眼科': 'fas fa-eye',
            '耳鼻喉科': 'fas fa-ear-listen',
            '皮肤科': 'fas fa-hand-sparkles',
            '泌尿科': 'fas fa-kidneys',
            '肿瘤科': 'fas fa-ribbon',
            '呼吸科': 'fas fa-lungs',
            '肾内科': 'fas fa-kidney'
        };
        return iconMap[deptName] || 'fas fa-hospital';
    }

    /**
     * 获取科室颜色
     */
    getDepartmentColor(deptName) {
        const colorMap = {
            '心内科': 'danger',
            '急诊科': 'warning',
            '内科': 'primary',
            '内分泌科': 'info',
            '神经内科': 'secondary',
            '消化内科': 'success',
            '外科': 'dark',
            '骨科': 'primary',
            '妇产科': 'pink',
            '儿科': 'info',
            '眼科': 'primary',
            '耳鼻喉科': 'warning',
            '皮肤科': 'success',
            '泌尿科': 'info',
            '肿瘤科': 'danger',
            '呼吸科': 'primary',
            '肾内科': 'info'
        };
        return colorMap[deptName] || 'primary';
    }

    /**
     * 将 Date 对象转换为 datetime-local 格式 (YYYY-MM-DDTHH:mm)
     */
    formatDateTimeLocal(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    /**
     * 将 datetime-local 格式 (YYYY-MM-DDTHH:mm) 转换为后端 API 格式 (YYYY-MM-DDTHH:mm:ss)
     * 如果输入已经是完整格式，则直接返回
     */
    formatDateTimeForApi(dateTimeString) {
        if (!dateTimeString) {
            return '';
        }
        // 如果已经是完整格式 (包含秒)，直接返回
        if (dateTimeString.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)) {
            return dateTimeString;
        }
        // 如果是 datetime-local 格式 (YYYY-MM-DDTHH:mm)，添加 :00 秒
        if (dateTimeString.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)) {
            return dateTimeString + ':00';
        }
        // 如果是日期格式 (YYYY-MM-DD)，添加时间部分
        if (dateTimeString.match(/^\d{4}-\d{2}-\d{2}$/)) {
            return dateTimeString + 'T00:00:00';
        }
        return dateTimeString;
    }

    /**
     * 加载右侧表单字段
     * 初始化期望就诊时间和转诊医生的默认值
     */
    async loadReferralFormFields() {
        console.log('🔧 loadReferralFormFields 开始执行');
        console.log('  - window.user:', window.user);

        // 转诊日期：默认为当前时间
        const now = new Date();
        const dateInput = document.getElementById('referral-date');
        console.log('  - dateInput 元素:', dateInput);
        console.log('  - dateInput.value:', dateInput?.value);

        if (dateInput && !dateInput.value) {
            dateInput.value = this.formatDateTimeLocal(now);
            console.log('  ✅ 已设置转诊日期为当前时间:', dateInput.value);
        }

        // 转诊医生：默认为当前登录用户
        const doctorInput = document.getElementById('referral-doctor');
        console.log('  - doctorInput 元素:', doctorInput);
        console.log('  - doctorInput.value:', doctorInput?.value);

        if (doctorInput && !doctorInput.value && window.user) {
            // window.user.name 已经是中文姓名（如"管理员"），直接使用
            // 如果需要使用英文用户名映射，可以使用 window.user.username
            let doctorName = window.user.name;

            // 如果 name 不存在，尝试使用 username 并通过 getDoctorRealName 映射
            if (!doctorName && window.user.username && typeof window.getDoctorRealName === 'function') {
                doctorName = window.getDoctorRealName(window.user.username);
                console.log('  - 使用 getDoctorRealName 映射:', window.user.username, '->', doctorName);
            }

            if (doctorName) {
                doctorInput.value = doctorName;
                console.log('  ✅ 已设置默认转诊医生:', doctorName);
            }
        } else {
            console.log('  ⚠️ 未设置转诊医生，原因:');
            console.log('    - doctorInput 存在?', !!doctorInput);
            console.log('    - doctorInput.value 为空?', !doctorInput?.value);
            console.log('    - window.user 存在?', !!window.user);
            console.log('    - window.user.name:', window.user?.name);
            console.log('    - window.user.username:', window.user?.username);
        }
    }

    /**
     * 填充转诊描述
     */
    fillReferralDescription(aiSuggestion) {
        const descInput = document.getElementById('referral-description');
        if (!descInput || descInput.value) {
            return;
        }

        let description = '';
        if (aiSuggestion.reasons && aiSuggestion.reasons.length > 0) {
            description = aiSuggestion.reasons.map((r, i) => `${i + 1}. ${r.description}`).join('\n');
        }
        if (aiSuggestion.summary) {
            description += '\n\n' + aiSuggestion.summary;
        }

        if (description) {
            descInput.value = description;
        }
    }

    /**
     * HTML转义
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    escapeAttribute(value) {
        if (value == null) {
            return '';
        }
        return value.toString().replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    /**
     * 显示推荐科室信息
     */
    showRecommendedDepartmentInfo(deptName) {
        const infoDiv = document.getElementById('recommended-dept-info');
        if (infoDiv) {
            infoDiv.innerHTML = `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    该订单已设置推荐科室：<strong>${deptName}</strong>
                </div>
            `;
        }
    }

    /**
     * 加载转诊历史
     */
    async loadReferralHistory() {
        console.log('📜 加载转诊历史');
        try {
            if (!this.manager.currentCustomerId) {
                console.warn('未设置客户ID，无法加载转诊历史');
                return;
            }

            // 构建查询参数
            const params = {
                customerId: this.manager.currentCustomerId,
                page: 1,
                pageSize: 1000, // 设置较大的值以获取所有记录
            };

            // 如果有订单ID，则按订单筛选（实现“仅显示当前订单的转诊记录”）
            if (this.manager.currentOrderId) {
                params.orderId = this.manager.currentOrderId;
                console.log(`  - 按订单筛选: ${this.manager.currentOrderId}`);
            } else {
                console.warn('  ⚠️ 未设置订单ID，将显示该客户所有历史转诊');
            }

            const result = await this.manager.getReferralList(params);

            const referrals = result.data || [];
            this.renderReferralHistory(referrals);

            // 更新转诊建议图标状态
            this.referralHistoryCount = referrals.length;
            this.updateReferralSuggestionIcon();

            // 同时加载转诊异常概览
            await this.loadReferralReasonsToAbnormalOverview();
        } catch (error) {
            console.error('❌ 加载转诊历史失败:', error);
        }
    }

    /**
     * 更新转诊建议图标显示状态
     * 逻辑：如果有异常数据且没有转诊历史，显示图标；否则隐藏
     */
    updateReferralSuggestionIcon() {
        const badge = document.getElementById('referral-alert-badge');
        if (!badge) return;

        const hasAbnormal = (this.abnormalCount || 0) > 0;
        const hasHistory = (this.referralHistoryCount || 0) > 0;

        if (hasAbnormal) {
            badge.style.display = 'inline-block';
            const icon = badge; // 统一使用 referral-alert-badge

            // 绑定点击事件（如果还没绑定）
            if (!icon.dataset.clickBound) {
                icon.addEventListener('click', () => {
                    const tab = document.querySelector('a[href="#referral-tab"]');
                    if (tab) {
                        // 尝试触发 Tab 切换
                        // 方法1: Bootstrap API
                        if (typeof bootstrap !== 'undefined' && bootstrap.Tab) {
                            const tabInstance = bootstrap.Tab.getOrCreateInstance(tab);
                            tabInstance.show();
                        } else {
                            // 方法2: click 事件
                            tab.click();
                        }
                    }
                });
                icon.dataset.clickBound = 'true';
            }
        }
        // 有转诊历史时不强制隐藏，避免覆盖 AB 类数据触发的显示
    }

    /**
     * 渲染转诊历史
     */
    renderReferralHistory(referrals) {
        console.log('📋 渲染转诊历史，记录数:', referrals.length);

        // 更新Tab上的计数Badge
        const countBadge = document.getElementById('referral-history-count');
        if (countBadge) {
            countBadge.textContent = referrals.length;
            countBadge.style.display = referrals.length > 0 ? 'inline-block' : 'none';
        }

        // 尝试两个可能的容器ID
        let container = document.getElementById('referral-history-list');
        if (!container) {
            container = document.getElementById('referral-history-brief');
        }

        if (!container) {
            console.warn('找不到转诊历史容器');
            return;
        }

        if (referrals.length === 0) {
            container.innerHTML = `
                <div class="empty-state-mini">
                    <i class="fas fa-clock text-muted"></i>
                    <span>暂无转诊记录</span>
                </div>
            `;
            return;
        }

        // 打印每条记录的详细信息
        referrals.forEach((referral, index) => {
            console.log(`  记录 ${index + 1}:`, {
                id: referral.id,
                idType: typeof referral.id,
                referralNo: referral.referralNo,
                department: referral.departmentName,
                createdAt: referral.createdAt
            });
        });

        const html = referrals.map((referral) => this.buildReferralHistoryCard(referral)).join('');
        container.innerHTML = html;

        console.log('✅ 转诊历史渲染完成');

        // 验证渲染后的HTML
        const buttons = container.querySelectorAll('.referral-history-item button');
        console.log(`📍 验证: 找到 ${buttons.length} 个查看详情按钮`);
        buttons.forEach((btn, index) => {
            const onclick = btn.getAttribute('onclick');
            console.log(`  按钮 ${index + 1}: ${onclick}`);
        });
    }

    buildReferralHistoryCard(referral) {
        const badgeMeta = this.getPriorityMeta(referral?.priority);
        const createdAt = this.manager.formatDateTime(referral?.createdAt);
        const referralDate = this.manager.formatDateTime(referral?.referralDate);
        const expectedVisitDate = this.manager.formatDateTime(referral?.expectedVisitDate);
        const departmentName = this.escapeHtml(referral?.departmentName || '未填写');
        const doctorName = this.escapeHtml(referral?.doctor || '健康管理师');
        const appointmentPhone = this.escapeHtml(referral?.appointmentPhone || '未填写');
        const appointmentStatusMeta = this.getAppointmentStatusMeta(referral?.appointmentStatus);
        const notificationStatusMeta = this.getNotificationStatusMeta(referral?.notificationStatus);
        const manualDescription = referral?.referralDescription || '';
        const aiSuggestion = referral?.aiSuggestion || '';
        const descriptionContent = manualDescription || aiSuggestion || '';
        const notes = referral?.notes ? this.escapeHtml(referral.notes) : '';
        const suggestion = aiSuggestion && aiSuggestion !== manualDescription ? this.escapeHtml(aiSuggestion) : '';
        const createdHtml = createdAt ? createdAt : '创建时间未知';
        const referralDateHtml = referralDate || '未设置';
        const expectedDateHtml = expectedVisitDate || '未设置';

        // 状态徽章
        const statusBadge = this.getStatusBadge(referral?.status);

        // 撤回原因（如果已撤回）
        const revokeSection = referral?.status === 'revoked' && referral?.revokeReason
            ? `
                <div class="history-section">
                    <div class="history-section-title">
                        <i class="fas fa-undo text-warning"></i>
                        <span>撤回详情</span>
                    </div>
                    <div class="history-section-body">
                        <p class="history-paragraph">${this.escapeHtml(referral.revokeReason)}</p>
                        <div class="d-flex justify-content-between mt-2 pt-2 border-top border-light">
                            <small class="text-muted">
                                <i class="fas fa-user me-1"></i>撤回人：${this.escapeHtml(referral?.revokedBy?.name || '未知')}
                            </small>
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>撤回时间：${this.manager.formatDateTime(referral.revokedAt)}
                            </small>
                        </div>
                    </div>
                </div>
            `
            : '';
        const descriptionSection = descriptionContent
            ? `
                <div class="history-section">
                    <div class="history-section-title">
                        <i class="fas fa-file-medical text-info"></i>
                        <span>转诊描述</span>
                    </div>
                    <div class="history-section-body">
                        <p class="history-paragraph">${this.escapeHtml(descriptionContent)}</p>
                    </div>
                </div>
            `
            : '';
        const notesSection = notes
            ? `
                <div class="history-section">
                    <div class="history-section-title">
                        <i class="fas fa-sticky-note text-primary"></i>
                        <span>附加备注</span>
                    </div>
                    <div class="history-section-body">
                        <p class="history-paragraph">${notes}</p>
                    </div>
                </div>
            `
            : '';
        const suggestionSection = suggestion
            ? `
                <div class="history-section">
                    <div class="history-section-title">
                        <i class="fas fa-robot text-success"></i>
                        <span>AI 建议</span>
                    </div>
                    <div class="history-section-body">
                        <p class="history-paragraph">${suggestion}</p>
                    </div>
                </div>
            `
            : '';
        // 根据状态生成操作按钮
        let actionButtons = `
            <button class="btn btn-sm btn-outline-info history-action-btn" onclick="referralUI.previewReferralRecord(${referral?.id})">
                <i class="fas fa-eye"></i> 预览转诊单
            </button>
            <button class="btn btn-sm btn-outline-primary history-action-btn" onclick="referralUI.viewReferralDetail(${referral?.id})">
                <i class="fas fa-eye"></i> 查看详情
            </button>
        `;

        if (referral?.status === 'submitted') {
            // 已提交：显示撤回和删除按钮
            actionButtons += `
                <button class="btn btn-sm btn-outline-warning history-action-btn" onclick="referralUI.revokeReferral(${referral?.id}, '${this.escapeHtml(referral?.referralNo || '未知')}')">
                    <i class="fas fa-undo"></i> 撤回
                </button>
                <button class="btn btn-sm btn-outline-danger history-action-btn" onclick="referralUI.deleteReferral(${referral?.id}, '${this.escapeHtml(referral?.referralNo || '未知')}')">
                    <i class="fas fa-trash"></i> 删除
                </button>
            `;
        } else if (referral?.status === 'revoked') {
            // 已撤回：显示重新提交和删除按钮
            actionButtons += `
                <button class="btn btn-sm btn-outline-success history-action-btn" onclick="referralUI.resubmitReferral(${referral?.id}, '${this.escapeHtml(referral?.referralNo || '未知')}')">
                    <i class="fas fa-paper-plane"></i> 重新提交
                </button>
                <button class="btn btn-sm btn-outline-danger history-action-btn" onclick="referralUI.deleteReferral(${referral?.id}, '${this.escapeHtml(referral?.referralNo || '未知')}')">
                    <i class="fas fa-trash"></i> 删除
                </button>
            `;
        }

        return `
            <div class="referral-history-item">
                <div class="history-item-header">
                    <div class="history-item-header-left">
                        <span class="history-item-no">${this.escapeHtml(referral?.referralNo || '未生成单号')}</span>
                        <span class="badge ${badgeMeta.className}">${badgeMeta.text}</span>
                        ${statusBadge}
                    </div>
                    <div class="history-item-header-right">
                        <i class="fas fa-clock text-muted"></i>
                        <small class="text-muted">${createdHtml}</small>
                    </div>
                </div>
                <div class="history-info-grid">
                    <div class="history-info-block">
                        <span class="info-label">转入科室</span>
                        <span class="info-value">${departmentName}</span>
                    </div>
                    <div class="history-info-block">
                        <span class="info-label">转诊医生</span>
                        <span class="info-value">${doctorName}</span>
                    </div>
                    <div class="history-info-block">
                        <span class="info-label">转诊时间</span>
                        <span class="info-value">${referralDateHtml}</span>
                    </div>
                    <div class="history-info-block">
                        <span class="info-label">期望就诊</span>
                        <span class="info-value">${expectedDateHtml}</span>
                    </div>
                </div>
                ${revokeSection}
                ${descriptionSection}
                ${notesSection}
                ${suggestionSection}
                <div class="history-actions">
                    ${actionButtons}
                </div>
            </div>
        `;
    }

    getPriorityMeta(priority) {
        const map = {
            urgent: { text: '紧急', className: 'badge-priority-urgent' },
            high: { text: '高', className: 'badge-priority-high' },
            normal: { text: '正常', className: 'badge-priority-normal' },
            low: { text: '低', className: 'badge-priority-low' },
        };
        return map[priority] || map.normal;
    }

    getAppointmentStatusMeta(status) {
        const map = {
            pending: { text: '待预约', className: 'badge-status-warning' },
            confirmed: { text: '已预约', className: 'badge-status-success' },
            cancelled: { text: '已取消', className: 'badge-status-danger' },
            none: { text: '未设置', className: 'badge-status-secondary' },
        };
        return map[status] || map.none;
    }

    getNotificationStatusMeta(status) {
        const map = {
            sent: { text: '已通知', className: 'badge-status-success' },
            failed: { text: '通知失败', className: 'badge-status-danger' },
            none: { text: '未通知', className: 'badge-status-secondary' },
        };
        return map[status] || map.none;
    }

    /**
     * 查看转诊详情
     */
    async viewReferralDetail(id) {
        console.log('👁️ 查看转诊详情 - 传入参数:', id, '类型:', typeof id);

        // 防止重复点击：如果正在加载中，直接返回
        if (this.isLoadingDetail) {
            console.log('⏳ 正在加载详情中，忽略重复点击');
            return;
        }

        if (!id || id === 'undefined' || id === 'null') {
            console.error('❌ 无效的转诊记录ID:', id);
            if (typeof showMessage === 'function') {
                showMessage('转诊记录ID无效，无法查看详情', 'error');
            }
            return;
        }

        const numericId = Number(id);
        if (Number.isNaN(numericId)) {
            console.error('❌ 转诊记录ID不是有效的数字:', id);
            if (typeof showMessage === 'function') {
                showMessage('转诊记录ID格式错误', 'error');
            }
            return;
        }

        // 检查模态框是否已经打开，如果已打开则先关闭
        const referralModalEl = document.getElementById('referralModal');
        if (referralModalEl && referralModalEl.classList.contains('show')) {
            console.log('⚠️ 模态框已打开，先关闭再重新打开');
            const existingModal = bootstrap.Modal.getInstance(referralModalEl);
            if (existingModal) {
                existingModal.hide();
                // 等待模态框完全关闭
                await new Promise(resolve => setTimeout(resolve, 350));
            }
        }

        // 设置加载状态
        this.isLoadingDetail = true;

        try {
            console.log('📍 设置 currentReferralId 为:', numericId);
            this.currentReferralId = numericId;
            const referral = await this.manager.getReferral(numericId);
            if (!referral) {
                throw new Error('未找到转诊记录');
            }

            // 先进入编辑模式并填充表单，这样科室和优先级会被正确设置
            this.enterReferralEditMode(referral);
            // 然后初始化表单（加载转诊原因和科室选择）
            await this.initializeReferralForm();
            // 初始化完成后，再次更新科室选中状态（因为科室卡片可能刚被渲染）
            if (this.isEditMode && referral?.departmentName) {
                this.updateDepartmentCardSelectionByValue(referral.departmentName);
            }
            this.showReferralModal();
        } catch (error) {
            console.error('❌ 加载转诊详情失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('加载转诊详情失败: ' + (error.message || error), 'error');
            } else {
                alert('加载转诊详情失败: ' + (error.message || error));
            }
        } finally {
            // 重置加载状态
            this.isLoadingDetail = false;
        }
    }

    /**
     * 采纳AI建议为转诊原因并打开编辑
     */
    async adoptAiSuggestion(suggestionId, encodedText, riskLevel) {
        try {
            const orderId = this.manager.currentOrderId;
            if (!orderId) {
                if (typeof showMessage === 'function') showMessage('缺少订单信息，请刷新页面重试', 'warning');
                else alert('缺少订单信息，请刷新页面重试');
                return;
            }

            const text = decodeURIComponent(encodedText || '');
            const mapRiskToSeverity = (lvl) => {
                if (lvl === 'high' || lvl === 'critical') return 'high';
                if (lvl === 'medium') return 'medium';
                return 'low';
            };

            const created = await this.manager.addOrderReason(orderId, {
                reasonDescription: text || 'AI建议',
                severity: mapRiskToSeverity(riskLevel || 'medium'),
                source: 'ai',
                healthIndicatorType: 'AI建议',
                healthIndicatorValue: ''
            });

            if (typeof showMessage === 'function') showMessage('已采纳AI建议并保存为可编辑的转诊原因', 'success');
            await this.loadReferralAnalysis();
            // 同时更新转诊异常概览
            await this.loadReferralReasonsToAbnormalOverview();

            if (created?.id) setTimeout(() => this.editReason(created.id), 200);
        } catch (error) {
            console.error('❌ 采纳AI建议失败:', error);
            if (typeof showMessage === 'function') showMessage('采纳AI建议失败: ' + error.message, 'error');
            else alert('采纳AI建议失败: ' + error.message);
        }
    }

    /**
     * 新增转诊原因
     */
    async addReason() {
        // 使用 Bootstrap 模态框让用户输入转诊原因信息
        const modalHtml = `
            <div class="modal fade" id="addReasonModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title"><i class="fas fa-plus me-2"></i>新增转诊原因</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">健康指标类型 <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="reason-item" placeholder="例如：血压、血糖、血脂等">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">检查结果 <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="reason-value" placeholder="例如：180/110mmHg">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">参考范围</label>
                                <input type="text" class="form-control" id="reason-reference" placeholder="例如：<140/90mmHg">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">严重程度 <span class="text-danger">*</span></label>
                                <select class="form-select" id="reason-severity">
                                    <option value="moderate">中度异常</option>
                                    <option value="severe">重度异常</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">建议/提示</label>
                                <textarea class="form-control" id="reason-suggestion" rows="2" 
                                          placeholder="例如：血压显著升高，存在心血管事件风险，建议立即专科评估"></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                            <button type="button" class="btn btn-primary" onclick="window.referralUI?.saveNewReason()">
                                <i class="fas fa-save me-1"></i>保存
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 移除旧的模态框（如果存在）
        const existingModal = document.getElementById('addReasonModal');
        if (existingModal) {
            const existingModalInstance = bootstrap.Modal.getInstance(existingModal);
            if (existingModalInstance) {
                existingModalInstance.dispose();
            }
            existingModal.remove();
        }

        // 清理所有残留的 backdrop
        // document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.remove());

        // 插入新的模态框
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const modalElement = document.getElementById('addReasonModal');
        this.addReasonModal = new bootstrap.Modal(modalElement);

        // 监听模态框隐藏事件，确保完全清理
        modalElement.addEventListener('hidden.bs.modal', () => {
            const modalInstance = bootstrap.Modal.getInstance(modalElement);
            if (modalInstance) {
                modalInstance.dispose();
            }
            modalElement.remove();
            // 再次清理 backdrop
            this.cleanupModalBackdrops();
            // 清除引用
            this.addReasonModal = null;
        }, { once: true });

        this.addReasonModal.show();
    }

    /**
     * 保存新的转诊原因
     */
    async saveNewReason() {
        const item = document.getElementById('reason-item').value.trim();
        const value = document.getElementById('reason-value').value.trim();
        const reference = document.getElementById('reason-reference').value.trim();
        const severity = document.getElementById('reason-severity').value;
        const suggestion = document.getElementById('reason-suggestion').value.trim();
        const mapSeverityForApi = (val) => {
            if (val === 'severe' || val === 'critical') return 'high';
            if (val === 'moderate') return 'medium';
            if (val === 'mild') return 'low';
            return val || 'medium';
        };

        if (!item || !value) {
            if (typeof showMessage === 'function') showMessage('请填写健康指标类型和检查结果', 'error');
            else alert('请填写健康指标类型和检查结果');
            return;
        }

        try {
            const orderId = this.manager.currentOrderId;
            if (!orderId) throw new Error('缺少订单信息，请刷新页面重试');

            await this.manager.addOrderReason(orderId, {
                reasonDescription: `${item}：${value}（参考范围：${reference || '未提供'}）`,
                severity: mapSeverityForApi(severity),
                source: 'manual',
                healthIndicatorType: item,
                healthIndicatorValue: value,
                suggestion: suggestion || undefined
            });

            if (typeof showMessage === 'function') showMessage('转诊原因添加成功', 'success');
            await this.loadReferralAnalysis();
            // 同时更新转诊异常概览
            await this.loadReferralReasonsToAbnormalOverview();

            if (this.addReasonModal) this.addReasonModal.hide();
        } catch (error) {
            console.error('❌ 保存转诊原因失败:', error);
            if (typeof showMessage === 'function') showMessage('保存转诊原因失败: ' + error.message, 'error');
            else alert('保存转诊原因失败: ' + error.message);
        }
    }

    /**
     * 编辑转诊原因
     */
    async editReason(reasonId) {
        console.log('编辑转诊原因:', reasonId);

        try {
            // 从后端获取完整的转诊原因数据
            const orderId = this.manager.currentOrderId;
            if (!orderId) {
                throw new Error('缺少订单信息，无法获取转诊原因详情');
            }

            const reasons = await this.manager.getReasonsByOrder(orderId);
            const currentReason = reasons.find(r => r.id === reasonId);

            if (!currentReason) {
                throw new Error('未找到转诊原因，可能已被删除');
            }

            // 提取当前值
            const currentDesc = currentReason.reasonDescription || '';
            const currentSev = currentReason.severity || 'medium';
            const currentHealthType = currentReason.healthIndicatorType || '';
            const currentHealthValue = currentReason.healthIndicatorValue || '';
            const currentSuggestion = currentReason.suggestion || '';

            // 映射严重程度到选择框值
            const currentSevClass = (currentSev === 'high' ? 'high' :
                currentSev === 'medium' ? 'medium' :
                    currentSev === 'low' ? 'low' : 'medium');

            const modalHtml = `
                <div class="modal fade" id="editReasonModal" tabindex="-1">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title"><i class="fas fa-edit me-2"></i>编辑转诊原因</h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="mb-3">
                                    <label class="form-label">健康指标类型 <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" id="edit-reason-health-type" 
                                           placeholder="例如：血压、血糖、血脂等" value="${this.escapeHtml(currentHealthType)}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">检查结果</label>
                                    <input type="text" class="form-control" id="edit-reason-health-value" 
                                           placeholder="例如：180/110mmHg" value="${this.escapeHtml(currentHealthValue)}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">原因描述</label>
                                    <textarea class="form-control" id="edit-reason-desc" rows="3" 
                                              placeholder="请输入原因描述">${this.escapeHtml(currentDesc)}</textarea>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">严重程度 <span class="text-danger">*</span></label>
                                    <select class="form-select" id="edit-reason-severity">
                                        <option value="low" ${currentSevClass === 'low' ? 'selected' : ''}>轻度异常</option>
                                        <option value="medium" ${currentSevClass === 'medium' ? 'selected' : ''}>中度异常</option>
                                        <option value="high" ${currentSevClass === 'high' ? 'selected' : ''}>重度异常</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">建议/提示</label>
                                    <textarea class="form-control" id="edit-reason-suggestion" rows="2" 
                                              placeholder="例如：血压显著升高，存在心血管事件风险，建议立即专科评估">${this.escapeHtml(currentSuggestion)}</textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" id="edit-reason-save-btn">
                                    <i class="fas fa-save me-1"></i>保存
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // 清理旧模态框
            const existing = document.getElementById('editReasonModal');
            if (existing) {
                const inst = bootstrap.Modal.getInstance(existing);
                if (inst) inst.dispose();
                existing.remove();
            }
            // document.querySelectorAll('.modal-backdrop').forEach(b => b.remove());

            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modalElement = document.getElementById('editReasonModal');
            const modalInstance = new bootstrap.Modal(modalElement);

            const saveBtn = document.getElementById('edit-reason-save-btn');
            saveBtn.onclick = async () => {
                try {
                    if (!orderId || !reasonId) throw new Error('缺少必要的ID，无法保存');

                    const newHealthType = document.getElementById('edit-reason-health-type').value.trim();
                    const newHealthValue = document.getElementById('edit-reason-health-value').value.trim();
                    const newDesc = document.getElementById('edit-reason-desc').value.trim();
                    const newSev = document.getElementById('edit-reason-severity').value;
                    const newSuggestion = document.getElementById('edit-reason-suggestion').value.trim();

                    // 验证必填字段
                    if (!newHealthType) {
                        if (typeof showMessage === 'function') {
                            showMessage('请填写健康指标类型', 'warning');
                        } else {
                            alert('请填写健康指标类型');
                        }
                        return;
                    }

                    await this.manager.updateOrderReason(orderId, reasonId, {
                        healthIndicatorType: newHealthType,
                        healthIndicatorValue: newHealthValue,
                        reasonDescription: newDesc || currentDesc,
                        severity: newSev,
                        suggestion: newSuggestion || undefined
                    });

                    if (typeof showMessage === 'function') showMessage('转诊原因已更新', 'success');
                    modalInstance.hide();
                    await this.loadReferralAnalysis();
                    // 同时更新转诊异常概览
                    await this.loadReferralReasonsToAbnormalOverview();
                } catch (err) {
                    console.error('❌ 更新转诊原因失败:', err);
                    if (typeof showMessage === 'function') showMessage('更新失败: ' + err.message, 'error');
                    else alert('更新失败: ' + err.message);
                }
            };

            modalElement.addEventListener('hidden.bs.modal', () => {
                const inst = bootstrap.Modal.getInstance(modalElement);
                if (inst) inst.dispose();
                modalElement.remove();
                this.cleanupModalBackdrops();
            }, { once: true });

            modalInstance.show();
        } catch (error) {
            console.error('❌ 加载转诊原因详情失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('加载转诊原因详情失败: ' + error.message, 'error');
            } else {
                alert('加载转诊原因详情失败: ' + error.message);
            }
        }
    }

    /**
     * 删除转诊原因
     */
    async deleteReason(reasonId) {
        if (!confirm('确定要删除这条转诊原因吗？')) return;
        try {
            const orderId = this.manager.currentOrderId;
            if (!orderId || !reasonId) throw new Error('缺少必要的ID，无法删除');

            await this.manager.deleteOrderReason(orderId, reasonId);
            if (typeof showMessage === 'function') showMessage('转诊原因已删除', 'success');
            await this.loadReferralAnalysis();
            // 同时更新转诊异常概览
            await this.loadReferralReasonsToAbnormalOverview();
        } catch (error) {
            console.error('❌ 删除转诊原因失败:', error);
            if (typeof showMessage === 'function') showMessage('删除转诊原因失败: ' + error.message, 'error');
            else alert('删除转诊原因失败: ' + error.message);
        }
    }

    /**
     * 渲染单个暂存的转诊原因到界面
     */
    renderPendingReason(reason) {
        const container = document.getElementById('referral-analysis');
        if (!container) {
            console.error('❌ 未找到转诊原因容器');
            return;
        }

        // 获取严重程度的标签样式
        const severityConfig = {
            'critical': { label: '危急异常', class: 'danger', icon: 'exclamation-triangle' },
            'severe': { label: '重度异常', class: 'danger', icon: 'exclamation-circle' },
            'moderate': { label: '中度异常', class: 'warning', icon: 'exclamation' },
            'mild': { label: '轻度异常', class: 'info', icon: 'info-circle' },
            'normal': { label: '正常', class: 'success', icon: 'check-circle' }
        };

        const config = severityConfig[reason.severity] || severityConfig['normal'];

        // 创建新的原因卡片，使用与AI分析相同的样式
        const reasonCard = document.createElement('div');
        reasonCard.className = `clinical-finding-item ${reason.severity}`;
        reasonCard.dataset.reasonItem = reason.item; // 用于删除时查找
        reasonCard.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <strong>${reason.item}异常</strong>
                    <div class="small text-muted">检查结果：${reason.value}</div>
                    <div class="small text-muted">参考范围：${reason.reference}</div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="severity-badge severity-${reason.severity}">${config.label}</span>
                    <div class="dropdown">
                        <button class="btn btn-link btn-sm text-secondary p-0" type="button" 
                                data-bs-toggle="dropdown" aria-expanded="false" style="font-size: 16px; line-height: 1;">
                            <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end shadow-sm" style="min-width: 100px;">
                            <li>
                                <a class="dropdown-item py-1 px-2" href="#" style="font-size: 13px;"
                                   onclick="referralUI.deletePendingReason('${reason.item}'); return false;">
                                    <i class="fas fa-trash text-danger me-2"></i>删除
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="mt-2 small">
                <i class="fas fa-tag me-1 text-info"></i>
                来源：手动添加
            </div>
        `;

        // 按严重程度找到正确的插入位置
        const actionBar = container.querySelector('.d-flex.justify-content-between.align-items-center.mb-3');
        const allReasonItems = container.querySelectorAll('.clinical-finding-item');
        const newReasonPriority = this.getSeverityPriority(reason.severity);

        let insertBeforeElement = null;

        // 遍历现有的转诊原因，找到第一个优先级低于新原因的位置
        for (const item of allReasonItems) {
            // 从 class 中提取严重程度
            let itemSeverity = 'normal';
            if (item.classList.contains('critical')) itemSeverity = 'critical';
            else if (item.classList.contains('severe')) itemSeverity = 'severe';
            else if (item.classList.contains('moderate')) itemSeverity = 'moderate';
            else if (item.classList.contains('mild')) itemSeverity = 'mild';

            const itemPriority = this.getSeverityPriority(itemSeverity);

            // 如果找到优先级更低的（数值更大的），就插入到它前面
            if (itemPriority > newReasonPriority) {
                insertBeforeElement = item;
                break;
            }
        }

        if (insertBeforeElement) {
            // 插入到找到的元素之前
            container.insertBefore(reasonCard, insertBeforeElement);
        } else if (actionBar) {
            // 如果没有找到优先级更低的，插入到最后（AI建议之前）
            const aiSuggestion = container.querySelector('.alert.alert-info');
            if (aiSuggestion) {
                container.insertBefore(reasonCard, aiSuggestion);
            } else {
                container.appendChild(reasonCard);
            }
        } else {
            // 如果没有操作栏，直接追加
            container.appendChild(reasonCard);
        }

        // 更新统计信息
        this.updateReasonsCount();
    }

    /**
     * 重新渲染所有暂存的转诊原因
     */
    renderPendingReasons() {
        // 清除所有手动添加的原因
        const container = document.getElementById('referral-analysis');
        if (!container) return;

        const existingReasons = container.querySelectorAll('[data-reason-item]');
        existingReasons.forEach(item => item.remove());

        // 按严重程度排序后重新渲染
        const sortedReasons = this.sortReasonsBySeverity(this.pendingReasons);
        sortedReasons.forEach(reason => {
            this.renderPendingReason(reason);
        });
    }

    /**
     * 删除暂存的转诊原因
     */
    deletePendingReason(item) {
        const index = this.pendingReasons.findIndex(r => r.item === item);
        if (index !== -1) {
            this.pendingReasons.splice(index, 1);

            // 从DOM中移除
            const container = document.getElementById('referral-analysis');
            if (container) {
                const reasonCard = container.querySelector(`[data-reason-item="${item}"]`);
                if (reasonCard) {
                    reasonCard.remove();
                }
            }

            // 更新统计
            this.updateReasonsCount();

            if (typeof showMessage === 'function') {
                showMessage('转诊原因已删除', 'success');
            }
        }
    }

    /**
     * 更新转诊原因统计数量
     */
    updateReasonsCount() {
        const container = document.getElementById('referral-analysis');
        if (!container) return;

        // 只统计已保存的转诊原因数量，避免影响"AI建议（只读）"标题样式
        const countElement = container.querySelector('.reason-count'); // 如果有专用计数节点则更新
        const savedReasons = container.querySelectorAll('.clinical-finding-item.saved-reason');
        if (countElement) {
            countElement.innerHTML = `<i class="fas fa-clipboard-list me-1"></i>已保存 ${savedReasons.length} 条转诊原因`;
        }
    }

    /**
     * 加载转诊原因到转诊异常概览
     * 在转诊管理-转诊异常部分展示转诊原因，样式与一键转诊模态框保持一致
     */
    async loadReferralReasonsToAbnormalOverview() {
        const container = document.getElementById('abnormal-items-overview');
        if (!container) {
            console.warn('找不到转诊异常容器');
            return;
        }

        try {
            const orderId = this.manager.currentOrderId;
            if (!orderId) {
                container.innerHTML = `
                    <div class="empty-state-mini">
                        <i class="fas fa-check-circle text-success"></i>
                        <span>暂无异常项目</span>
                    </div>
                `;
                // 更新异常数量徽章
                const badge = document.getElementById('abnormal-count-badge');
                if (badge) {
                    badge.textContent = '0';
                }
                return;
            }

            // 获取转诊原因
            const savedReasons = await this.manager.getReasonsByOrder(orderId);

            // 记录异常数量并更新图标状态
            this.abnormalCount = savedReasons ? savedReasons.length : 0;
            this.updateReferralSuggestionIcon();

            if (!savedReasons || savedReasons.length === 0) {
                container.innerHTML = `
                    <div class="empty-state-mini">
                        <i class="fas fa-check-circle text-success"></i>
                        <span>暂无异常项目</span>
                    </div>
                `;
                // 更新异常数量徽章
                const badge = document.getElementById('abnormal-count-badge');
                if (badge) {
                    badge.textContent = '0';
                }
                return;
            }

            // 使用与一键转诊模态框相同的样式渲染转诊原因
            const toClass = (sev) => (sev === 'high' ? 'severe' : sev === 'medium' ? 'moderate' : 'mild');
            let html = '';

            savedReasons.forEach((r) => {
                const sevClass = toClass(r.severity || 'medium');
                const isABClass = r.source === 'ab_classification';
                let abType = '';
                if (isABClass && r.reasonDescription) {
                    const m = r.reasonDescription.match(/【([AB])类/);
                    if (m) abType = m[1];
                }

                // 合并徽章：AB 类显示 A类异常/B类异常，其他统一为"其他异常"
                let badge = '';
                if (isABClass && abType === 'A') {
                    badge = '<span class="badge" style="background:#dc3545;">A类异常</span>';
                } else if (isABClass && abType === 'B') {
                    badge = '<span class="badge" style="background:#f59e0b;">B类异常</span>';
                } else if (isABClass) {
                    badge = '<span class="badge" style="background:#dc3545;">AB类异常</span>';
                } else {
                    badge = '<span class="badge bg-secondary">其他异常</span>';
                }

                const suggestionIcon = (r.severity === 'high' || abType === 'A')
                    ? '<i class="fas fa-exclamation-triangle me-1"></i>'
                    : '<i class="fas fa-info-circle me-1"></i>';

                const healthType = r.healthIndicatorType || '转诊原因';
                const healthValue = r.healthIndicatorValue || '';
                const suggestion = r.suggestion || '';
                const desc = r.reasonDescription || '';
                const showDesc = !isABClass && desc && desc !== healthType;

                html += `
                    <div class="clinical-finding-item saved-reason ${sevClass}" data-reason-id="${r.id}">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <div class="flex-grow-1">
                                <strong class="text-dark">${this.escapeHtml(healthType)}</strong>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                ${badge}
                            </div>
                        </div>
                        ${healthValue ? `<div class="text-muted small mb-1">检查结果：${this.escapeHtml(healthValue.length > 120 ? healthValue.slice(0, 120) + '…' : healthValue)}</div>` : ''}
                        ${showDesc ? `<div class="text-muted small mb-1">${this.escapeHtml(desc)}</div>` : ''}
                        ${suggestion ? `
                            <div class="suggestion-text">
                                ${suggestionIcon}
                                <span>${this.escapeHtml(suggestion.length > 120 ? suggestion.slice(0, 120) + '…' : suggestion)}</span>
                            </div>` : ''}
                    </div>
                `;
            });

            container.innerHTML = html;

            // 更新异常数量徽章
            const badge = document.getElementById('abnormal-count-badge');
            if (badge) {
                badge.textContent = savedReasons.length.toString();
            }

            console.log('✅ 转诊异常概览已更新，共', savedReasons.length, '条转诊原因');
        } catch (error) {
            console.error('❌ 加载转诊异常概览失败:', error);
            container.innerHTML = `
                <div class="empty-state-mini">
                    <i class="fas fa-exclamation-circle text-danger"></i>
                    <span>加载失败</span>
                </div>
            `;
            // 更新异常数量徽章
            const badge = document.getElementById('abnormal-count-badge');
            if (badge) {
                badge.textContent = '0';
            }
        }
    }

    /**
     * 获取状态徽章
     */
    getStatusBadge(status) {
        const statusMap = {
            'submitted': { text: '已提交', className: 'bg-success' },
            'revoked': { text: '已撤回', className: 'bg-warning' },
            'deleted': { text: '已删除', className: 'bg-secondary' }
        };
        const meta = statusMap[status] || { text: '未知', className: 'bg-secondary' };
        return `<span class="badge ${meta.className} ms-2">${meta.text}</span>`;
    }

    /**
     * 撤回转诊单
     * @param {number} id - 转诊单ID
     * @param {string} referralNo - 转诊单号（可选，用于显示）
     */
    async revokeReferral(id, referralNo = '') {
        // 存储当前操作的转诊单ID
        this.currentRevokeReferralId = id;

        // 清空表单
        const form = document.getElementById('revokeReferralForm');
        if (form) {
            form.reset();
        }

        // 打开撤回模态框
        const modalElement = document.getElementById('revokeReferralModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        modal.show();
    }

    /**
     * 确认撤回转诊单
     */
    async confirmRevoke() {
        const reasonTextarea = document.getElementById('revokeReason');
        const reason = reasonTextarea ? reasonTextarea.value.trim() : '';

        if (!reason) {
            if (typeof showMessage === 'function') {
                showMessage('撤回原因不能为空', 'warning');
            } else {
                alert('撤回原因不能为空');
            }
            return;
        }

        try {
            await this.manager.revokeReferral(this.currentRevokeReferralId, reason);

            // 关闭模态框
            const modalElement = document.getElementById('revokeReferralModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }

            // 手动清理模态框 DOM 状态
            if (modalElement) {
                modalElement.classList.remove('show');
                modalElement.style.display = 'none';
                modalElement.setAttribute('aria-hidden', 'true');
                modalElement.removeAttribute('aria-modal');
                modalElement.removeAttribute('role');
            }

            // 清理 backdrop
            this.cleanupModalBackdrops();

            if (typeof showMessage === 'function') {
                showMessage('转诊单已撤回', 'success');
            } else {
                alert('转诊单已撤回');
            }
            // 重新加载转诊历史
            await this.loadReferralHistory();
        } catch (error) {
            console.error('❌ 撤回转诊单失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('撤回转诊单失败: ' + error.message, 'error');
            } else {
                alert('撤回转诊单失败: ' + error.message);
            }
        }
    }

    /**
     * 重新提交转诊单
     * @param {number} id - 转诊单ID
     * @param {string} referralNo - 转诊单号（可选，用于显示）
     */
    async resubmitReferral(id, referralNo = '未知') {
        // 存储当前操作的转诊单ID
        this.currentResubmitReferralId = id;

        // 更新模态框中的转诊单号
        const noElement = document.getElementById('resubmitReferralNo');
        if (noElement) {
            noElement.textContent = referralNo;
        }

        // 打开重新提交确认模态框
        const modalElement = document.getElementById('resubmitReferralModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        modal.show();
    }

    /**
     * 确认重新提交转诊单
     */
    async confirmResubmit() {
        try {
            await this.manager.submitReferral(this.currentResubmitReferralId);

            // 关闭模态框
            const modalElement = document.getElementById('resubmitReferralModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }

            // 手动清理模态框 DOM 状态
            if (modalElement) {
                modalElement.classList.remove('show');
                modalElement.style.display = 'none';
                modalElement.setAttribute('aria-hidden', 'true');
                modalElement.removeAttribute('aria-modal');
                modalElement.removeAttribute('role');
            }

            // 清理 backdrop
            this.cleanupModalBackdrops();

            if (typeof showMessage === 'function') {
                showMessage('转诊单已重新提交', 'success');
            } else {
                alert('转诊单已重新提交');
            }
            // 重新加载转诊历史
            await this.loadReferralHistory();
        } catch (error) {
            console.error('❌ 重新提交转诊单失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('重新提交转诊单失败: ' + error.message, 'error');
            } else {
                alert('重新提交转诊单失败: ' + error.message);
            }
        }
    }

    /**
     * 删除转诊单（软删除）
     * @param {number} id - 转诊单ID
     * @param {string} referralNo - 转诊单号（可选，用于显示）
     */
    async deleteReferral(id, referralNo = '未知') {
        // 存储当前操作的转诊单ID
        this.currentDeleteReferralId = id;

        // 更新模态框中的转诊单号
        const noElement = document.getElementById('deleteReferralNo');
        if (noElement) {
            noElement.textContent = referralNo;
        }

        // 打开删除确认模态框
        const modalElement = document.getElementById('deleteReferralModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        modal.show();
    }

    /**
     * 确认删除转诊单
     */
    async confirmDelete() {
        try {
            await this.manager.deleteReferral(this.currentDeleteReferralId);

            // 关闭模态框
            const modalElement = document.getElementById('deleteReferralModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }

            // 手动清理模态框 DOM 状态
            if (modalElement) {
                modalElement.classList.remove('show');
                modalElement.style.display = 'none';
                modalElement.setAttribute('aria-hidden', 'true');
                modalElement.removeAttribute('aria-modal');
                modalElement.removeAttribute('role');
            }

            // 清理 backdrop
            this.cleanupModalBackdrops();

            if (typeof showMessage === 'function') {
                showMessage('转诊单已删除', 'success');
            } else {
                alert('转诊单已删除');
            }
            // 重新加载转诊历史
            await this.loadReferralHistory();
        } catch (error) {
            console.error('❌ 删除转诊单失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('删除转诊单失败: ' + error.message, 'error');
            } else {
                alert('删除转诊单失败: ' + error.message);
            }
        }
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    window.referralUI = new ReferralUI(window.referralManager);
    window.referralUI.attachModalEvents();
    console.log('✅ 转诊UI模块已初始化');
});


