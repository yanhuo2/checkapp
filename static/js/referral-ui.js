/**
 * 转诊UI交互模块
 * 负责转诊功能的UI交互和用户体验
 */

class ReferralUI {
    constructor(manager) {
        this.manager = manager;
        this.currentReferralId = null;
        this.pendingReasons = []; // 暂存的转诊原因（新建转诊时使用）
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
     * 提交转诊
     */
    async submitReferral() {
        console.log('📤 提交转诊');
        const submitBtn = document.querySelector('button[onclick="submitReferral()"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        }
        try {
            const selectedDeptInput = document.getElementById('selected-department');
            const descriptionInput = document.getElementById('referral-description');
            const referralDateInput = document.getElementById('referral-date');
            const notesInput = document.getElementById('referral-notes');

            if (!selectedDeptInput || !selectedDeptInput.value) {
                throw new Error('请选择转入科室');
            }
            if (!descriptionInput || !descriptionInput.value.trim()) {
                throw new Error('请填写转诊描述');
            }

            const deptId = selectedDeptInput.dataset.deptId;
            if (!deptId) {
                throw new Error('请从推荐科室中选择，或手动输入科室名称');
            }

            if (!this.manager.currentOrderId) {
                throw new Error('缺少订单信息，请刷新页面重试');
            }
            if (!this.manager.currentCustomerId) {
                throw new Error('缺少客户信息，请刷新页面重试');
            }

            const userId = window.currentUserId || window.user?.userId || 1;

            const reasons = [];

            // 优先使用暂存的转诊原因
            if (this.pendingReasons && this.pendingReasons.length > 0) {
                this.pendingReasons.forEach((reason, index) => {
                    reasons.push({
                        reasonDescription: reason.description,
                        severity: reason.severity || 'medium',
                        sortOrder: index + 1
                    });
                });
            } else {
                // 如果没有暂存的原因，从DOM中提取（兼容旧逻辑）
                const aiAnalysisContainer = document.getElementById('referral-analysis');
                if (aiAnalysisContainer) {
                    const reasonItems = aiAnalysisContainer.querySelectorAll('.list-group-item p');
                    reasonItems.forEach((item, index) => {
                        if (item.textContent.trim()) {
                            reasons.push({
                                reasonDescription: item.textContent.trim(),
                                severity: 'medium',
                                sortOrder: index + 1
                            });
                        }
                    });
                }
            }

            // 如果还是没有原因，使用转诊描述
            if (reasons.length === 0) {
                reasons.push({
                    reasonDescription: descriptionInput.value.trim(),
                    severity: 'medium',
                    sortOrder: 1
                });
            }

            const referralData = {
                orderId: this.manager.currentOrderId,
                customerId: this.manager.currentCustomerId,
                departmentId: parseInt(deptId),
                doctorId: userId,
                referralDate: referralDateInput ? referralDateInput.value : null,
                notes: notesInput ? notesInput.value : null,
                reasons: reasons,
            };

            console.log('📤 提交转诊数据:', referralData);

            const result = await this.manager.createReferral(referralData);
            console.log('✅ 转诊创建成功:', result);

            this.currentReferralId = result.id;

            // 更新成功模态框内容
            const successReferralIdEl = document.getElementById('success-referral-id');
            const successReferralDeptEl = document.getElementById('success-referral-dept');

            if (successReferralIdEl) {
                successReferralIdEl.textContent = result.referralNo;
            }
            if (successReferralDeptEl) {
                successReferralDeptEl.textContent = result.department?.deptName || '未知科室';
            }

            // 关闭转诊模态框并显示成功模态框
            const referralModalEl = document.getElementById('referralModal');
            const successModalEl = document.getElementById('referralSuccessModal');

            // 定义显示成功模态框的函数
            const showSuccessModal = () => {
                // 先清理一次
                this.cleanupModalBackdrops();

                // 延迟显示成功模态框，确保转诊模态框完全关闭
                setTimeout(() => {
                    // 再次清理，确保旧的backdrop完全移除
                    this.cleanupModalBackdrops();

                    if (successModalEl) {
                        const successModal = new bootstrap.Modal(successModalEl);

                        // 监听成功模态框显示后事件
                        successModalEl.addEventListener('shown.bs.modal', () => {
                            // 模态框显示后再次清理，确保只有一个backdrop
                            setTimeout(() => {
                                this.cleanupModalBackdrops();
                            }, 100);
                        }, { once: true });

                        // 监听成功模态框关闭事件，确保清理
                        successModalEl.addEventListener('hidden.bs.modal', () => {
                            this.cleanupModalBackdrops();
                        }, { once: true });

                        successModal.show();
                    }
                }, 300);
            };

            // 关闭转诊模态框
            console.log('🔍 开始关闭转诊模态框...');
            if (referralModalEl) {
                console.log('✅ 找到 referralModalEl 元素');

                // 尝试获取现有实例
                let referralModal = bootstrap.Modal.getInstance(referralModalEl);
                console.log('🔍 Modal 实例（getInstance）:', referralModal);

                // 如果没有实例，尝试创建
                if (!referralModal) {
                    console.warn('⚠️ 没有获取到 Modal 实例，尝试 getOrCreateInstance');
                    referralModal = bootstrap.Modal.getOrCreateInstance(referralModalEl);
                    console.log('🔍 Modal 实例（getOrCreateInstance）:', referralModal);
                }

                if (referralModal) {
                    console.log('✅ 获取到 Modal 实例，准备强制关闭...');

                    // 设置超时机制：如果 1 秒后还没关闭，强制关闭
                    const forceCloseTimer = setTimeout(() => {
                        console.warn('⏰ 模态框关闭超时，强制关闭');
                        forceCloseModal();
                    }, 1000);

                    // 监听转诊模态框关闭完成事件
                    referralModalEl.addEventListener('hidden.bs.modal', () => {
                        console.log('🎉 转诊模态框已完全关闭（hidden.bs.modal 事件触发）');
                        clearTimeout(forceCloseTimer);
                        showSuccessModal();
                    }, { once: true });

                    // 强制关闭函数
                    const forceCloseModal = () => {
                        console.log('💪 强制关闭模态框（手动操作 DOM）');

                        // 销毁 Modal 实例
                        try {
                            if (referralModal && referralModal.dispose) {
                                referralModal.dispose();
                                console.log('✅ Modal 实例已销毁');
                            }
                        } catch (e) {
                            console.error('销毁 Modal 实例失败:', e);
                        }

                        // 手动移除显示类和属性
                        referralModalEl.classList.remove('show');
                        referralModalEl.style.display = 'none';
                        referralModalEl.setAttribute('aria-hidden', 'true');
                        referralModalEl.removeAttribute('aria-modal');
                        referralModalEl.removeAttribute('role');

                        // 移除 body 的 modal 相关类
                        document.body.classList.remove('modal-open');
                        document.body.style.overflow = '';
                        document.body.style.paddingRight = '';

                        // 移除所有 backdrop
                        const backdrops = document.querySelectorAll('.modal-backdrop');
                        backdrops.forEach(backdrop => {
                            backdrop.remove();
                            console.log('✅ 已移除 backdrop');
                        });

                        // 显示成功模态框
                        setTimeout(showSuccessModal, 300);
                    };

                    console.log('📤 调用 referralModal.hide()...');
                    try {
                        referralModal.hide();
                        console.log('✅ hide() 调用成功');
                    } catch (error) {
                        console.error('❌ hide() 调用失败:', error);
                        clearTimeout(forceCloseTimer);
                        forceCloseModal();
                    }
                } else {
                    console.error('❌ 无法获取 Modal 实例，直接强制关闭');
                    forceCloseModalDirect();
                }
            } else {
                console.error('❌ 找不到 referralModalEl 元素');
                showSuccessModal();
            }

            // 直接强制关闭函数（当没有实例时使用）
            function forceCloseModalDirect() {
                console.log('💪 直接强制关闭模态框');

                if (referralModalEl) {
                    referralModalEl.classList.remove('show');
                    referralModalEl.style.display = 'none';
                    referralModalEl.setAttribute('aria-hidden', 'true');
                    referralModalEl.removeAttribute('aria-modal');
                    referralModalEl.removeAttribute('role');
                }

                document.body.classList.remove('modal-open');
                document.body.style.overflow = '';
                document.body.style.paddingRight = '';

                const backdrops = document.querySelectorAll('.modal-backdrop');
                backdrops.forEach(backdrop => backdrop.remove());

                setTimeout(showSuccessModal, 300);
            }

            if (typeof showMessage === 'function') {
                showMessage('转诊单已成功创建', 'success');
            }

            // 清空暂存的转诊原因
            this.pendingReasons = [];

            // 刷新转诊历史
            await this.loadReferralHistory();
        } catch (error) {
            console.error('❌ 提交转诊失败:', error);
            if (typeof showMessage === 'function') {
                showMessage(`提交失败: ${error.message}`, 'error');
            } else {
                alert(`提交失败: ${error.message}`);
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> 提交转诊';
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
            const valueElement = item.querySelector('.small.text-muted:nth-of-type(1)');
            const referenceElement = item.querySelector('.small.text-muted:nth-of-type(2)');

            if (strongElement) {
                const itemName = strongElement.textContent?.replace('异常', '').trim() || '';
                const value = valueElement ? valueElement.textContent?.replace('检查结果：', '').trim() : '';
                const reference = referenceElement ? referenceElement.textContent?.replace('参考范围：', '').trim() : '';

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

                console.log(`  - 原因 ${index + 1}: ${description}`);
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
     * 2. 如果没有，则从模态框表单数据生成预览
     */
    async previewReferral() {
        console.log('🔍 预览转诊单');

        // 模式1: 预览已保存的转诊记录
        if (this.currentReferralId) {
            console.log('📋 预览已保存的转诊记录，ID:', this.currentReferralId);
            const referralUrl = `/referral-print?id=${this.currentReferralId}`;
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
            return;
        }

        // 模式2: 从模态框表单数据生成预览
        console.log('📋 从模态框表单数据生成预览');
        try {
            const formData = await this.collectFormData();
            console.log('📋 收集到的表单数据:', formData);

            // 生成预览HTML
            const previewHTML = this.generatePreviewHTML(formData);

            // 打开新窗口并显示预览
            const printWindow = window.open('', 'referral-preview', 'width=1200,height=800,scrollbars=yes,resizable=yes');
            if (printWindow) {
                printWindow.document.write(previewHTML);
                printWindow.document.close();
                printWindow.focus();
            } else {
                if (typeof showMessage === 'function') {
                    showMessage('无法打开预览窗口，请检查浏览器弹窗设置', 'warning');
                } else {
                    alert('无法打开预览窗口，请检查浏览器弹窗设置');
                }
            }
        } catch (error) {
            console.error('❌ 生成预览失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('生成预览失败: ' + error.message, 'error');
            } else {
                alert('生成预览失败: ' + error.message);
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
        const referralDateInput = document.getElementById('referral-date');
        const expectedVisitDateInput = document.getElementById('expected-visit-date');
        const priorityInput = document.getElementById('referral-priority');
        const referralNotesInput = document.getElementById('referral-notes');
        const customerNameElement = document.getElementById('customer-name');

        console.log('  - 客户ID:', customerId);
        console.log('  - 客户姓名元素:', customerNameElement);
        console.log('  - 客户姓名值:', customerNameElement?.textContent?.trim());
        console.log('  - 转诊科室:', selectedDeptInput?.value);
        console.log('  - 转诊日期:', referralDateInput?.value);
        console.log('  - 期望就诊时间:', expectedVisitDateInput?.value);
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
            } else {
                // 从页面DOM元素获取
                const genderElement = document.querySelector('[data-customer-gender]');
                const ageElement = document.querySelector('[data-customer-age]');
                const phoneElement = document.querySelector('[data-customer-phone]');
                const idCardElement = document.querySelector('[data-customer-idcard]');
                const addressElement = document.querySelector('[data-customer-address]');

                customerInfo = {
                    gender: genderElement?.textContent?.trim() || genderElement?.dataset?.customerGender || '',
                    age: ageElement?.textContent?.trim() || ageElement?.dataset?.customerAge || '',
                    phone: phoneElement?.textContent?.trim() || phoneElement?.dataset?.customerPhone || '',
                    idCard: idCardElement?.textContent?.trim() || idCardElement?.dataset?.customerIdcard || '',
                    address: addressElement?.textContent?.trim() || addressElement?.dataset?.customerAddress || ''
                };
            }
        } catch (e) {
            console.warn('获取客户详细信息失败:', e);
        }

        // 获取转诊原因（直接从DOM收集，使用新的类名）
        const reasons = [];
        const reasonElements = document.querySelectorAll('.clinical-finding-item');
        console.log(`🔍 预览：找到 ${reasonElements.length} 条转诊原因`);

        reasonElements.forEach((item, index) => {
            // 提取原因信息
            const strongElement = item.querySelector('strong');
            const valueElement = item.querySelector('.small.text-muted:nth-of-type(1)');
            const referenceElement = item.querySelector('.small.text-muted:nth-of-type(2)');

            if (strongElement) {
                const itemName = strongElement.textContent?.replace('异常', '').trim() || '';
                const value = valueElement ? valueElement.textContent?.replace('检查结果：', '').trim() : '';
                const reference = referenceElement ? referenceElement.textContent?.replace('参考范围：', '').trim() : '';

                const description = `${itemName}：${value}（参考范围：${reference || '未提供'}）`;

                // 从 class 中提取严重程度
                let severity = 'medium';
                if (item.classList.contains('severe') || item.classList.contains('critical')) {
                    severity = 'high';
                } else if (item.classList.contains('moderate')) {
                    severity = 'medium';
                } else if (item.classList.contains('mild')) {
                    severity = 'low';
                }

                console.log(`  - 预览原因 ${index + 1}: ${description} (严重程度: ${severity})`);
                reasons.push({
                    description: description,
                    category: '其他',
                    symptom: '',
                    severity: severity,
                    itemName: itemName,
                    value: value,
                    reference: reference
                });
            }
        });

        if (reasons.length === 0) {
            throw new Error('请添加至少一条转诊原因');
        }

        const formData = {
            customerId,
            customerName: customerNameElement?.textContent?.trim() || '未知',
            customerInfo: customerInfo,
            department: selectedDeptInput.value,
            departmentId: selectedDeptInput.dataset.deptId,
            referralDate: referralDateInput?.value || new Date().toISOString().split('T')[0],
            expectedVisitDate: expectedVisitDateInput?.value || '',
            priority: priorityInput?.value || 'normal',
            doctorName: window.user?.name || '健康管理师',
            notes: referralNotesInput?.value || '',
            reasons: reasons,
            referralNo: 'PREVIEW-' + Date.now() // 临时预览单号
        };

        console.log('✅ 表单数据收集完成:', formData);
        return formData;
    }

    /**
     * 生成预览HTML（使用旧版样式）
     */
    generatePreviewHTML(formData) {
        console.log('🎨 生成预览HTML，表单数据：', formData);

        // 辅助函数：获取医疗历史文本
        const getMedicalHistoryText = (typeCode) => {
            try {
                // 从 window.customerData 或全局变量获取健康档案数据
                const healthData = window.customerData || window.currentCustomer;
                if (!healthData || !healthData.medicalHistory) {
                    return '';
                }

                // medicalHistory 是一个数组，过滤出指定类型的记录
                const records = healthData.medicalHistory.filter(item => item.typeCode === typeCode);
                if (records.length === 0) {
                    return '';
                }

                // 将所有记录的内容合并，用中文分号分隔
                return records.map(r => r.content).join('；');
            } catch (e) {
                console.warn('获取医疗历史失败:', e);
                return '';
            }
        };

        // 辅助函数：获取用药信息文本
        const getMedicationText = (typeCode) => {
            try {
                // 从 window.customerData 或全局变量获取健康档案数据
                const healthData = window.customerData || window.currentCustomer;
                if (!healthData || !healthData.medication) {
                    return '';
                }

                // medication 是一个数组，过滤出指定类型的记录
                const records = healthData.medication.filter(item => item.typeCode === typeCode);
                if (records.length === 0) {
                    return '';
                }

                // 将所有记录的内容合并，用中文分号分隔
                return records.map(r => r.content).join('；');
            } catch (e) {
                console.warn('获取用药信息失败:', e);
                return '';
            }
        };

        // 生成体检异常发现HTML（旧版格式）
        const findingsHTML = formData.reasons.map((reason, index) => {
            console.log(`  - 处理异常发现 ${index + 1}:`, reason);

            // 映射严重程度（从high/medium/low转换为severe/moderate/mild）
            let severityClass = '';
            let severityBadge = '';

            if (reason.severity === 'high' || reason.severity === 'severe') {
                severityClass = 'severe';
                severityBadge = '<span class="severity-badge severity-severe">重度异常</span>';
            } else if (reason.severity === 'medium' || reason.severity === 'moderate') {
                severityClass = 'moderate';
                severityBadge = '<span class="severity-badge severity-moderate">中度异常</span>';
            }

            // 使用详细的格式显示
            const itemName = reason.itemName || '异常发现';
            const value = reason.value || '';
            const reference = reason.reference || '';

            console.log(`    项目名: ${itemName}, 检查结果: ${value}, 参考范围: ${reference}, 严重程度: ${severityClass || '无'}`);

            return `
                <div class="finding-item ${severityClass}">
                    <strong>${itemName}异常</strong>
                    ${severityBadge}
                    <div style="margin-top: 5px;">
                        <strong>检查结果：</strong>${value}<br>
                        <strong>参考范围：</strong>${reference || '未提供'}
                    </div>
                </div>
            `;
        }).join('');

        // 获取当前日期
        const currentDate = new Date().toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // 格式化日期（YYYY-MM-DD 转为 中文格式）
        const formatDate = (dateStr) => {
            if (!dateStr) return '';
            try {
                const date = new Date(dateStr);
                return date.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
            } catch (e) {
                return dateStr;
            }
        };

        // 优先级映射
        const priorityMap = {
            'urgent': '紧急',
            'high': '高',
            'normal': '普通',
            'low': '低'
        };
        const priorityText = priorityMap[formData.priority] || '普通';
        const priorityColor = formData.priority === 'urgent' || formData.priority === 'high' ? '#dc3545' : '#333';

        return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>转诊单预览 - ${formData.referralNo}</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    
    <style>
        /* 打印专用样式 */
        body {
            font-family: 'Microsoft YaHei', 'SimHei', sans-serif;
            margin: 0;
            padding: 20px;
            background: white;
            color: #333;
            line-height: 1.6;
        }

        .referral-document {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
            border: 2px solid #333;
            background: white;
        }

        .header {
            text-align: center;
            border-bottom: 3px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }

        .hospital-name {
            font-size: 32px;
            font-weight: bold;
            color: #2c5aa0;
            margin-bottom: 10px;
        }

        .document-title {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            margin-bottom: 15px;
        }

        .document-info {
            font-size: 14px;
            color: #666;
        }
        
        .preview-badge {
            background: #ff9800;
            color: white;
            padding: 5px 15px;
            border-radius: 5px;
            display: inline-block;
            margin-top: 10px;
            font-size: 14px;
        }

        .section {
            margin-bottom: 25px;
        }

        .section-title {
            font-size: 16px;
            font-weight: bold;
            color: #333;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 15px;
        }

        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        .info-table td {
            padding: 8px 12px;
            border: 1px solid #ddd;
            vertical-align: top;
        }

        .info-table .label {
            background-color: #f8f9fa;
            font-weight: bold;
            width: 120px;
        }

        .clinical-findings {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 5px;
            padding: 15px;
            margin-bottom: 15px;
        }

        .finding-item {
            margin-bottom: 10px;
            padding: 8px;
            border-left: 3px solid #fd7e14;
            background-color: #fff;
        }

        .finding-item.severe {
            border-left-color: #dc3545;
            background-color: #f8d7da;
        }

        .finding-item.moderate {
            border-left-color: #fd7e14;
            background-color: #fff3cd;
        }

        .severity-badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
            margin-left: 8px;
        }

        .severity-severe {
            background-color: #dc3545;
            color: white;
        }

        .severity-moderate {
            background-color: #fd7e14;
            color: white;
        }

        .recommendations {
            background-color: #d1ecf1;
            border: 1px solid #bee5eb;
            border-radius: 5px;
            padding: 15px;
        }

        .recommendations ul {
            margin: 0;
            padding-left: 20px;
        }

        .recommendations li {
            margin-bottom: 5px;
        }

        .footer {
            margin-top: 40px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
        }

        .signature-area {
            display: flex;
            justify-content: space-between;
            margin-top: 30px;
        }

        .signature-box {
            text-align: center;
            width: 200px;
        }

        .signature-line {
            border-bottom: 1px solid #333;
            height: 40px;
            margin-bottom: 5px;
        }

        /* 打印样式 */
        @media print {
            body {
                margin: 0;
                padding: 10px;
            }
            
            .referral-document {
                border: none;
                box-shadow: none;
                padding: 20px;
            }
            
            .no-print {
                display: none !important;
            }
            
            .preview-badge {
                display: none !important;
            }
        }

        .print-controls {
            text-align: center;
            margin: 20px 0;
            padding: 10px;
            background-color: #f8f9fa;
            border-radius: 5px;
        }

        .btn {
            padding: 8px 16px;
            margin: 0 5px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }

        .btn-primary {
            background-color: #007bff;
            color: white;
        }

        .btn-secondary {
            background-color: #6c757d;
            color: white;
        }

        .btn-success {
            background-color: #28a745;
            color: white;
        }

        .btn:hover {
            opacity: 0.8;
        }

        .qr-code {
            float: right;
            width: 80px;
            height: 80px;
            border: 1px solid #ddd;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: #666;
        }
    </style>
</head>
<body>
    <!-- 打印控制按钮 -->
    <div class="print-controls no-print">
        <button class="btn btn-primary" onclick="window.print()">
            <i class="fas fa-print"></i> 打印转诊单
        </button>
        <button class="btn btn-success" onclick="downloadPDF()">
            <i class="fas fa-download"></i> 下载PDF
        </button>
        <button class="btn btn-secondary" onclick="window.close()">
            <i class="fas fa-times"></i> 关闭
        </button>
    </div>

    <!-- 转诊单主体 -->
    <div class="referral-document" id="referral-document">
        <!-- 头部信息 -->
        <div class="header">
            <div class="hospital-name">黄冈中医院</div>
            <div class="document-title">转 诊 单</div>
            <div class="preview-badge no-print">
                <i class="fas fa-eye"></i> 预览模式
            </div>
            <div class="document-info">
                转诊单号：<strong>${formData.referralNo}</strong> | 
                预览日期：<strong>${currentDate}</strong>
            </div>
        </div>

        <!-- 患者基本信息 -->
        <div class="section">
            <div class="section-title">患者基本信息</div>
            <table class="info-table">
                <tr>
                    <td class="label">姓名</td>
                    <td>${formData.customerName}</td>
                    <td class="label">性别</td>
                    <td>${formData.customerInfo?.gender || '未知'}</td>
                    <td class="label">年龄</td>
                    <td>${formData.customerInfo?.age || '未知'}</td>
                </tr>
                <tr>
                    <td class="label">身份证号</td>
                    <td>${formData.customerInfo?.idCard || '未提供'}</td>
                    <td class="label">联系电话</td>
                    <td>${formData.customerInfo?.phone || '未提供'}</td>
                </tr>
                <tr>
                    <td class="label">联系地址</td>
                    <td colspan="5">${formData.customerInfo?.address || '未提供'}</td>
                </tr>
            </table>
        </div>

        <!-- 转诊信息 -->
        <div class="section">
            <div class="section-title">转诊信息</div>
            <table class="info-table">
                <tr>
                    <td class="label">转出科室</td>
                    <td>健康管理中心</td>
                    <td class="label">转入科室</td>
                    <td><strong style="color: #dc3545;">${formData.department}</strong></td>
                </tr>
                <tr>
                    <td class="label">转诊日期</td>
                    <td>${formatDate(formData.referralDate)}</td>
                    <td class="label">期望就诊时间</td>
                    <td><strong>${formData.expectedVisitDate ? formatDate(formData.expectedVisitDate) : '未指定'}</strong></td>
                </tr>
                <tr>
                    <td class="label">优先级</td>
                    <td><strong style="color: ${priorityColor};">${priorityText}</strong></td>
                    <td class="label">经治医师</td>
                    <td>${formData.doctorName}</td>
                </tr>
            </table>
        </div>

        <!-- 体检异常发现 -->
        <div class="section">
            <div class="section-title">体检异常发现</div>
            <div class="clinical-findings">
                ${findingsHTML}
            </div>
        </div>

        <!-- 转诊原因及建议 -->
        <div class="section">
            <div class="section-title">转诊原因及建议</div>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 15px;">
                <p><strong>转诊原因：</strong></p>
                <p>患者${formData.customerName}，健康体检发现${formData.reasons.length}项异常指标，需要进一步专科诊疗。主要异常包括：${formData.reasons.map(r => r.itemName).join('、')}等，建议转诊至${formData.department}进行专业评估和治疗。</p>
                
                ${formData.notes ? `
                <p><strong>备注说明：</strong></p>
                <p>${formData.notes}</p>
                ` : ''}
            </div>
            
            <div class="recommendations">
                <p><strong>临床建议：</strong></p>
                <ul>
                    <li><strong>专科评估：</strong>建议尽快完成专科评估，明确诊断</li>
                    <li><strong>完善检查：</strong>根据病情需要完善相关辅助检查</li>
                    <li><strong>治疗方案：</strong>制定个体化治疗方案</li>
                    <li><strong>健康管理：</strong>建立规范的随访管理计划</li>
                    <li><strong>生活方式：</strong>指导健康生活方式，配合治疗</li>
                </ul>
            </div>
        </div>

        <!-- 既往病史及用药情况 -->
        <div class="section">
            <div class="section-title">既往病史及用药情况</div>
            <table class="info-table">
                <tr>
                    <td class="label">手术史</td>
                    <td>${getMedicalHistoryText('SURGERY')}</td>
                </tr>
                <tr>
                    <td class="label">慢性病史</td>
                    <td>${getMedicalHistoryText('CHRONIC')}</td>
                </tr>
                <tr>
                    <td class="label">家族史</td>
                    <td>${getMedicalHistoryText('GENETIC')}</td>
                </tr>
                <tr>
                    <td class="label">过敏史</td>
                    <td>${getMedicalHistoryText('ALLERGY')}</td>
                </tr>
                <tr>
                    <td class="label">目前用药</td>
                    <td>${getMedicationText('LONG_TERM')}</td>
                </tr>
            </table>
        </div>

        <!-- 附加信息 -->
        <div class="section">
            <div class="section-title">附加信息</div>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px;">
                <p><strong>健康档案：</strong>患者完整健康档案及体检报告请查阅健康管理系统。</p>
                <p><strong>联系方式：</strong>如需了解更多信息，请联系健康管理中心。</p>
                <p><strong>随访计划：</strong>转诊后请及时反馈诊疗结果，以便制定后续健康管理方案。</p>
            </div>
        </div>

        <!-- 页脚信息 -->
        <div class="footer">
            <table class="info-table">
                <tr>
                    <td class="label">转诊医师签名</td>
                    <td width="150px" style="text-align: center;">
                        <div class="signature-line"></div>
                        ${formData.doctorName}
                    </td>
                    <td class="label">科室主任签名</td>
                    <td width="150px" style="text-align: center;">
                        <div class="signature-line"></div>
                    </td>
                </tr>
                <tr>
                    <td class="label">接诊医师签名</td>
                    <td style="text-align: center;">
                        <div class="signature-line"></div>
                    </td>
                    <td class="label">接诊日期</td>
                    <td style="text-align: center;">
                        <div class="signature-line"></div>
                    </td>
                </tr>
            </table>

            <div style="margin-top: 20px; text-align: center; font-size: 12px; color: #666;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="text-align: left; flex: 1;">
                        <strong>黄冈中医院健康管理中心</strong><br>
                        地址：湖北省黄冈市黄州区考棚街11号 | 咨询电话：0713-8888888<br>
                        本转诊单仅供医疗参考，具体诊疗方案请遵循接诊医师医嘱
                    </div>
                    <div class="qr-code">
                        转诊单<br>
                        验证码
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        // PDF下载功能
        function downloadPDF() {
            const element = document.getElementById('referral-document');
            const options = {
                margin: 0.5,
                filename: '转诊单_${formData.referralNo}.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { 
                    scale: 2,
                    useCORS: true,
                    letterRendering: true
                },
                jsPDF: { 
                    unit: 'in', 
                    format: 'a4', 
                    orientation: 'portrait'
                }
            };

            const printControls = document.querySelector('.print-controls');
            if (printControls) {
                printControls.style.display = 'none';
            }

            html2pdf().set(options).from(element).save().then(() => {
                if (printControls) {
                    printControls.style.display = 'block';
                }
            });
        }
    </script>
</body>
</html>
        `;
    }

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
     */
    getSeverityPriority(severity) {
        const priorities = {
            'critical': 0,
            'severe': 1,
            'moderate': 2,
            'mild': 3,
            'normal': 4
        };
        return priorities[severity] ?? 99;
    }

    /**
     * 按严重程度排序转诊原因
     */
    sortReasonsBySeverity(reasons) {
        return [...reasons].sort((a, b) => {
            return this.getSeverityPriority(a.severity) - this.getSeverityPriority(b.severity);
        });
    }

    /**
     * 加载转诊原因分析（使用模拟数据）
     */
    async loadReferralAnalysis() {
        const container = document.getElementById('referral-analysis');
        if (!container) {
            console.warn('找不到转诊原因分析容器');
            return;
        }

        container.innerHTML = '<div class="text-center text-muted"><i class="fas fa-spinner fa-spin me-2"></i>分析中...</div>';

        // 模拟异步加载延迟
        await new Promise(resolve => setTimeout(resolve, 500));

        // 使用模拟数据，与原型保持一致的结构
        const mockReasons = [
            {
                item: '血压',
                value: '180/110mmHg',
                reference: '<140/90mmHg',
                severity: 'severe'
            },
            {
                item: '总胆固醇',
                value: '6.8mmol/L',
                reference: '<5.2mmol/L',
                severity: 'moderate'
            },
            {
                item: '血糖',
                value: '8.2mmol/L',
                reference: '3.9-6.1mmol/L',
                severity: 'moderate'
            }
        ];

        // 按严重程度排序（重度异常在上面）
        const sortedReasons = this.sortReasonsBySeverity(mockReasons);

        // 添加顶部操作栏（新增按钮）
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <span class="text-muted small">
                    <i class="fas fa-clipboard-list me-1"></i>已识别 ${sortedReasons.length} 项异常指标
                </span>
                <button type="button" class="btn btn-sm btn-success" onclick="window.referralUI?.addReason()" style="font-size: 12px;">
                    <i class="fas fa-plus me-1"></i>添加原因
                </button>
            </div>
        `;

        sortedReasons.forEach((reason, index) => {
            const severityClass = reason.severity === 'severe' ? 'severe' : 'moderate';
            const severityText = reason.severity === 'severe' ? '重度异常' : '中度异常';
            const iconClass = reason.severity === 'severe' ? 'fa-exclamation-triangle text-danger' : 'fa-info-circle text-warning';

            html += `
                <div class="clinical-finding-item ${severityClass}" data-reason-id="${reason.id || index}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <strong>${reason.item}异常</strong>
                            <div class="small text-muted">检查结果：${reason.value}</div>
                            <div class="small text-muted">参考范围：${reason.reference}</div>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <span class="severity-badge severity-${reason.severity}">${severityText}</span>
                            <div class="dropdown">
                                <button class="btn btn-link btn-sm text-secondary p-0" type="button" data-bs-toggle="dropdown" aria-expanded="false" style="font-size: 16px; line-height: 1;">
                                    <i class="fas fa-ellipsis-v"></i>
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end shadow-sm" style="min-width: 100px;">
                                    <li>
                                        <a class="dropdown-item py-1 px-2" href="javascript:void(0)" onclick="window.referralUI?.editReason(${reason.id || index})" style="font-size: 13px;">
                                            <i class="fas fa-edit text-primary me-2"></i>编辑
                                        </a>
                                    </li>
                                    <li><hr class="dropdown-divider my-1"></li>
                                    <li>
                                        <a class="dropdown-item text-danger py-1 px-2" href="javascript:void(0)" onclick="window.referralUI?.deleteReason(${reason.id || index})" style="font-size: 13px;">
                                            <i class="fas fa-trash me-2"></i>删除
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div class="mt-2 small">
                        <i class="fas ${iconClass} me-1"></i>
                        ${this.getRecommendationText(reason.item, reason.severity)}
                    </div>
                </div>
            `;
        });

        // 添加AI建议部分
        html += `
            <div class="alert alert-info small mb-0 mt-3">
                <i class="fas fa-robot me-2"></i>
                <strong>AI建议：</strong>根据检查结果分析，建议优先转诊心内科进行专业评估和治疗
            </div>
        `;

        container.innerHTML = html;

        // 自动填充转诊描述
        const descTextarea = document.getElementById('referral-description');
        if (descTextarea) {
            descTextarea.value = '根据客户血压显著升高、血脂异常等检查结果，结合高血压、糖尿病等危险因素，建议转诊至心内科进行进一步检查和治疗。';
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
            // 从数据库获取所有科室
            const response = await fetch('/api/referral/departments/all');
            if (!response.ok) {
                throw new Error('获取科室列表失败');
            }

            const allDepartments = await response.json();
            console.log('📋 从数据库加载到的科室:', allDepartments);

            // 定义推荐科室（根据当前病情智能推荐）
            const recommendedDepts = ['心内科', '急诊科'];
            const urgentDepts = ['心内科', '急诊科'];

            // 为每个科室添加UI相关属性
            const departments = allDepartments.map((dept, index) => {
                const isRecommended = recommendedDepts.includes(dept.deptName);
                const isUrgent = urgentDepts.includes(dept.deptName);
                const recommendIndex = recommendedDepts.indexOf(dept.deptName);

                return {
                    id: dept.id,
                    name: dept.deptName,
                    icon: this.getDepartmentIcon(dept.deptName),
                    color: this.getDepartmentColor(dept.deptName),
                    description: dept.description || '专业医疗服务',
                    isRecommended: isRecommended,
                    badge: isRecommended ? (recommendIndex === 0 ? '首选' : '备选') : '可选',
                    supportUrgent: isUrgent,
                    sortOrder: isRecommended ? recommendIndex : 999 + index
                };
            });

            // 排序：推荐的在前面
            departments.sort((a, b) => a.sortOrder - b.sortOrder);

            let html = '';
            departments.forEach((dept, index) => {
                const badgeClass = dept.isRecommended && dept.sortOrder === 0 ? 'bg-danger' :
                    dept.isRecommended && dept.sortOrder === 1 ? 'bg-info' : 'bg-secondary';
                const isFirstRecommended = dept.isRecommended && dept.sortOrder === 0;

                html += `
                    <div class="col-md-6 mb-2">
                        <div class="dept-card card ${isFirstRecommended ? 'selected' : ''}" 
                             onclick="window.selectDepartment(${dept.id}, '${dept.name}')" 
                             data-department="${dept.name}">
                            <div class="card-body text-center py-3">
                                <i class="${dept.icon} text-${dept.color} fa-2x mb-2"></i>
                                <h6 class="mb-1">${dept.name}</h6>
                                <small class="text-muted">${dept.description}</small>
                                <div class="mt-2">
                                    <span class="badge ${badgeClass}">${dept.badge}</span>
                                    ${dept.supportUrgent ? '<span class="badge bg-warning">紧急</span>' : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;

            // 设置默认选中第一个推荐科室
            const selectedDeptInput = document.getElementById('selected-department');
            if (selectedDeptInput && departments.length > 0) {
                selectedDeptInput.value = departments[0].name;
                selectedDeptInput.dataset.deptId = departments[0].id; // 同时设置科室ID
            }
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
     * 加载右侧表单字段
     */
    async loadReferralFormFields() {
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('referral-date');
        if (dateInput && !dateInput.value) {
            dateInput.value = today;
        }

        const doctorInput = document.getElementById('referral-doctor');
        if (doctorInput && window.user && window.user.name) {
            doctorInput.value = window.user.name;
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
            const result = await this.manager.getReferralList({
                customerId: this.manager.currentCustomerId,
                page: 1,
                pageSize: 10,
            });
            this.renderReferralHistory(result.data || []);
        } catch (error) {
            console.error('❌ 加载转诊历史失败:', error);
        }
    }

    /**
     * 渲染转诊历史
     */
    renderReferralHistory(referrals) {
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

        // 只显示最近3条
        const recentReferrals = referrals.slice(0, 3);

        const html = recentReferrals
            .map((referral) => {
                const statusColor = this.manager.getStatusColor(referral.status);
                const statusText = this.manager.getStatusText(referral.status);
                const createdDate = this.manager.formatDate(referral.createdAt);
                return `
                <div class="referral-history-item">
                    <div class="history-item-header">
                        <span class="history-item-no">${referral.referralNo}</span>
                        <span class="badge bg-${statusColor}">${statusText}</span>
                    </div>
                    <div class="history-item-info">
                        <div class="info-row">
                            <i class="fas fa-hospital text-primary"></i>
                            <span>${referral.department?.deptName || '未知'}</span>
                        </div>
                        <div class="info-row text-muted">
                            <i class="fas fa-clock"></i>
                            <small>${createdDate}</small>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline-primary w-100 mt-2" onclick="referralUI.viewReferralDetail(${referral.id})">
                        <i class="fas fa-eye"></i> 查看详情
                    </button>
                </div>
            `;
            })
            .join('');
        container.innerHTML = html;
    }

    /**
     * 查看转诊详情
     */
    viewReferralDetail(id) {
        console.log('👁️ 查看转诊详情:', id);
        console.log('📍 设置 currentReferralId 为:', id);
        // 设置当前转诊ID，以便预览和打印使用
        this.currentReferralId = id;
        console.log('📍 当前 currentReferralId 值:', this.currentReferralId);
        // 直接调用预览功能
        this.previewReferral();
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
        document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.remove());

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
            document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.remove());
            // 恢复 body 滚动
            document.body.classList.remove('modal-open');
            document.body.style.removeProperty('overflow');
            document.body.style.removeProperty('padding-right');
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

        // 验证必填字段
        if (!item || !value) {
            if (typeof showMessage === 'function') {
                showMessage('请填写健康指标类型和检查结果', 'error');
            } else {
                alert('请填写健康指标类型和检查结果');
            }
            return;
        }

        try {
            // 如果有 referralId，调用后端API保存
            if (this.currentReferralId) {
                const response = await fetch(`/api/referral/${this.currentReferralId}/reasons`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        reasonDescription: `${item}：${value}（参考范围：${reference || '未提供'}）`,
                        severity: severity,
                        source: 'manual',
                        healthIndicatorType: item,
                        healthIndicatorValue: value
                    })
                });

                if (!response.ok) {
                    throw new Error('保存失败');
                }

                if (typeof showMessage === 'function') {
                    showMessage('转诊原因添加成功', 'success');
                }
                // 重新加载转诊原因列表
                await this.loadReferralAnalysis();
            } else {
                // 如果还没有 referralId（新建转诊），暂存到本地
                const newReason = {
                    item: item,
                    value: value,
                    reference: reference || '未提供',
                    severity: severity,
                    description: `${item}：${value}（参考范围：${reference || '未提供'}）`,
                    source: 'manual'
                };

                // 添加到暂存数组
                this.pendingReasons.push(newReason);

                // 立即在界面上显示
                this.renderPendingReason(newReason);

                if (typeof showMessage === 'function') {
                    showMessage('转诊原因已添加，将在保存转诊记录时一起提交', 'success');
                }
            }

            // 关闭模态框
            if (this.addReasonModal) {
                this.addReasonModal.hide();
            }

        } catch (error) {
            console.error('❌ 保存转诊原因失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('保存转诊原因失败: ' + error.message, 'error');
            } else {
                alert('保存转诊原因失败: ' + error.message);
            }
        }
    }

    /**
     * 编辑转诊原因
     */
    async editReason(reasonId) {
        console.log('编辑转诊原因:', reasonId);

        // TODO: 从后端获取转诊原因详情
        // 目前使用模拟数据
        if (typeof showMessage === 'function') {
            showMessage('编辑功能开发中，将在后续版本支持', 'info');
        } else {
            alert('编辑功能开发中');
        }
    }

    /**
     * 删除转诊原因
     */
    async deleteReason(reasonId) {
        // 确认删除
        if (!confirm('确定要删除这条转诊原因吗？')) {
            return;
        }

        try {
            // 如果有 referralId，调用后端API删除
            if (this.currentReferralId && reasonId) {
                const response = await fetch(`/api/referral/${this.currentReferralId}/reasons/${reasonId}`, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    throw new Error('删除失败');
                }

                if (typeof showMessage === 'function') {
                    showMessage('转诊原因已删除', 'success');
                }

                // 重新加载转诊原因列表
                await this.loadReferralAnalysis();
            } else {
                // 删除暂存的原因
                const index = this.pendingReasons.findIndex(r => r.item === reasonId);
                if (index !== -1) {
                    this.pendingReasons.splice(index, 1);
                    // 重新渲染列表
                    this.renderPendingReasons();
                    if (typeof showMessage === 'function') {
                        showMessage('转诊原因已删除', 'success');
                    }
                } else {
                    if (typeof showMessage === 'function') {
                        showMessage('未找到要删除的转诊原因', 'warning');
                    }
                }
            }

        } catch (error) {
            console.error('❌ 删除转诊原因失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('删除转诊原因失败: ' + error.message, 'error');
            } else {
                alert('删除转诊原因失败: ' + error.message);
            }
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

        const countElement = container.querySelector('.d-flex.justify-content-between .text-muted');
        if (countElement) {
            const count = this.pendingReasons.length;
            countElement.innerHTML = `<i class="fas fa-clipboard-list me-1"></i>已识别 ${count} 项异常指标`;
        }
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', function () {
    window.referralUI = new ReferralUI(window.referralManager);
    console.log('✅ 转诊UI模块已初始化');
});

