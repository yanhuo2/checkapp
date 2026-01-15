/**
 * 模态框层级管理器
 * 确保多层模态框打开时，z-index正确设置
 */

(function () {
    'use strict';

    // 登录模态框可见标记，避免在登录期间反复改动backdrop导致闪烁
    let isLoginModalActive = false;
    
    // 维护一个按打开顺序排列的模态框ID栈
    let openModalStack = [];

    // 模态框层级配置
    const MODAL_LAYERS = {
        // 第一层：基础模态框
        base: {
            zIndex: 1055,
            backdropZIndex: 1050,
            modals: [
                'taskDetailModal',
                'taskDetailsModal',
                'basicInfoModal',
                'healthInfoModal',
                'lifestyleModal',
                'relationModal',
                'healthItemModal',
                'checkinGoalModal',
                'aiScriptModal',
                'presetScriptModal',
                'customScriptModal',
                'createFollowupTaskModal',
                'assignmentModal',
                'wechatStatusModal',
                'referralModal',
                'referralSuccessModal',
                'customer-transfer-modal',
                'ai-generate-modal',
                'common-seat-selection-modal'  // 座席选择模态框
            ]
        },
        // 第二层：确认对话框
        confirm: {
            zIndex: 1080,
            backdropZIndex: 1075,
            modals: [
                'confirmModal',
                'taskConfirmModal',
                'inputPromptModal',
                'ratingPromptModal',
                'datePromptModal',
                'delayTaskConfirmModal',
                'cancelTaskConfirmModal',
                'common-seat-confirm-modal'  // 座席选择二次确认模态框
            ]
        },
        // 第三层：辅助模态框
        auxiliary: {
            zIndex: 1090,
            backdropZIndex: 1085,
            modals: [
                'operationLogModal',
                'taskGuideModal',
                'addReasonModal',
                'editReasonModal'
            ]
        },
        // 第四层：系统级模态框（最高优先级）
        system: {
            zIndex: 10000,
            backdropZIndex: 9999,
            modals: [
                'session-login-modal'  // 登录模态框必须在最顶层
            ]
        }
    };

    /**
     * 获取模态框的层级
     */
    function getModalLayer(modalId) {
        for (const [layer, config] of Object.entries(MODAL_LAYERS)) {
            if (config.modals.includes(modalId)) {
                return config;
            }
        }
        return MODAL_LAYERS.base; // 默认返回基础层
    }

    /**
     * 设置模态框和backdrop的z-index
     */
    function setModalZIndex(modal, layer) {
        if (!modal) return;

        // 强制设置模态框z-index
        modal.style.zIndex = layer.zIndex;
        modal.style.setProperty('z-index', layer.zIndex, 'important');

        // 立即查找并设置backdrop的z-index
        const setBackdropZIndex = () => {
            const backdrops = document.querySelectorAll('.modal-backdrop');

            // 根据backdrop数量设置不同的z-index
            backdrops.forEach((backdrop, index) => {
                // 登录模态框期间，仅保证最后一个backdrop为9999，其余保持现状，避免抖动
                if (isLoginModalActive) {
                    if (index === backdrops.length - 1) {
                        backdrop.style.setProperty('z-index', '9999', 'important');
                    }
                    return;
                }

                // 根据栈中的模态框ID动态获取对应的backdrop z-index
                // Bootstrap的backdrop通常是按打开顺序追加的，所以index对应openModalStack的index
                const modalId = openModalStack[index];
                if (modalId) {
                    const layerConfig = getModalLayer(modalId);
                    backdrop.style.zIndex = layerConfig.backdropZIndex;
                    backdrop.style.setProperty('z-index', layerConfig.backdropZIndex, 'important');
                } else {
                    // 兜底逻辑：如果栈中找不到对应ID（异常情况），默认给基础层级
                    // 但如果index比较大，可能是残留的backdrop，给个默认值
                    if (index === 0) {
                        backdrop.style.zIndex = 1050;
                        backdrop.style.setProperty('z-index', '1050', 'important');
                    } else {
                        // 如果是第二个及以上，且不在栈中，可能是异常，尝试给个略高的值但不要太高
                        backdrop.style.zIndex = 1050 + (index * 10); 
                        backdrop.style.setProperty('z-index', (1050 + (index * 10)).toString(), 'important');
                    }
                }
            });
        };

        // 仅执行一次，避免多次强制写入引发布局抖动
        setBackdropZIndex();

        // 特殊处理：如果是登录模态框，确保其z-index最高
        if (modal.id === 'session-login-modal') {
            modal.style.setProperty('z-index', '10000', 'important');
            setTimeout(() => {
                const loginBackdrop = Array.from(document.querySelectorAll('.modal-backdrop')).pop();
                if (loginBackdrop) {
                    loginBackdrop.style.setProperty('z-index', '9999', 'important');
                }
            }, 50);
        }
    }

    /**
     * 监听模态框显示事件
     */
    function initModalZIndexManager() {
        // 监听所有模态框的show事件
        document.addEventListener('shown.bs.modal', function (event) {
            const modal = event.target;
            const modalId = modal.id;

            if (modalId) {
                // 入栈
                if (!openModalStack.includes(modalId)) {
                    openModalStack.push(modalId);
                }

                const layer = getModalLayer(modalId);
                setModalZIndex(modal, layer);

                console.log(`模态框 ${modalId} 已设置z-index为 ${layer.zIndex}, 当前栈: ${openModalStack.join(', ')}`);
            }

            if (modalId === 'session-login-modal') {
                isLoginModalActive = true;
            }
        });

        // 监听模态框隐藏事件，清理backdrop
        document.addEventListener('hidden.bs.modal', function (event) {
            const modal = event.target;
            
            if (modal.id === 'session-login-modal') {
                isLoginModalActive = false;
            }
            
            // 出栈
            if (modal.id) {
                openModalStack = openModalStack.filter(id => id !== modal.id);
                console.log(`模态框 ${modal.id} 已隐藏, 当前栈: ${openModalStack.join(', ')}`);
            }

            // 检查是否还有其他模态框打开
            setTimeout(() => {
                const openModals = document.querySelectorAll('.modal.show');
                const backdrops = document.querySelectorAll('.modal-backdrop');

                // 如果backdrop数量多于打开的模态框，移除多余的
                if (backdrops.length > openModals.length) {
                    for (let i = openModals.length; i < backdrops.length; i++) {
                        backdrops[i].remove();
                    }
                }
                
                // 重新计算一次z-index，确保关闭上层模态框后，下层的backdrop恢复正常
                // 比如关闭了Confirm (1080/1075)，剩下的Base (1055/1050) 应该保持正确
                // 这里的关键是：关闭后，backdrops数量减少了，openModalStack也减少了
                // 剩下的backdrop[0] 对应 openModalStack[0]
                const dummyModal = openModals.length > 0 ? openModals[openModals.length - 1] : null;
                if (dummyModal) {
                    const layer = getModalLayer(dummyModal.id);
                    setModalZIndex(dummyModal, layer);
                }
            }, 100);
        });

        console.log('模态框层级管理器已初始化');
    }

    /**
     * 修复已打开模态框的z-index
     */
    function fixExistingModals() {
        const openModals = document.querySelectorAll('.modal.show');
        // 重建栈（注意：querySelectorAll是DOM顺序，可能不等于打开顺序，但在初始化/修复场景下通常只能这样）
        openModalStack = [];
        openModals.forEach(modal => {
            if (modal.id) openModalStack.push(modal.id);
        });

        openModals.forEach(modal => {
            const modalId = modal.id;
            if (modalId) {
                const layer = getModalLayer(modalId);
                setModalZIndex(modal, layer);
            }
        });
    }

    // DOM加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initModalZIndexManager);
    } else {
        initModalZIndexManager();
    }

    /**
     * 持续监控backdrop的z-index
     */
    function startBackdropMonitoring() {
        const fixBackdrops = () => {
            if (isLoginModalActive) {
                // 登录期间避免循环反复写入，最多只保证最后一层正确
                const backs = document.querySelectorAll('.modal-backdrop');
                if (backs.length > 0) {
                    const loginBackdrop = backs[backs.length - 1];
                    loginBackdrop.style.setProperty('z-index', '9999', 'important');
                }
                return;
            }
            
            const backdrops = document.querySelectorAll('.modal-backdrop');

            backdrops.forEach((backdrop, index) => {
                let targetZIndex;
                
                // 根据栈动态获取
                const modalId = openModalStack[index];
                if (modalId) {
                    const layer = getModalLayer(modalId);
                    targetZIndex = layer.backdropZIndex;
                } else {
                    // 兜底
                    if (index === 0) targetZIndex = 1050;
                    else if (index === 1) targetZIndex = 1060; // 这里的兜底保留旧逻辑，或者给个安全值
                    else targetZIndex = 1050 + (index * 10);
                }

                if (targetZIndex) {
                    const currentZIndex = parseInt(window.getComputedStyle(backdrop).zIndex);
                    if (currentZIndex !== targetZIndex) {
                        backdrop.style.setProperty('z-index', targetZIndex, 'important');
                        // console.log(`修正backdrop ${index} 的z-index: ${currentZIndex} -> ${targetZIndex}`);
                    }
                }
            });
        };

        // 降低频率并在页面空闲时再执行，减少重绘抖动
        setInterval(() => {
            if (!isLoginModalActive) {
                fixBackdrops();
            } else {
                // 登录期间每800ms兜底一次，确保最上层正确
                const backs = document.querySelectorAll('.modal-backdrop');
                if (backs.length > 0) backs[backs.length - 1].style.setProperty('z-index', '9999', 'important');
            }
        }, 800);
    }

    // 每秒检查一次是否有遗漏的模态框（前10秒）
    let checkCount = 0;
    const checkInterval = setInterval(() => {
        fixExistingModals();
        checkCount++;
        if (checkCount >= 10) {
            clearInterval(checkInterval);
        }
    }, 1000);

    // 启动backdrop持续监控
    startBackdropMonitoring();

    // 暴露全局修复函数
    window.fixModalZIndex = fixExistingModals;

    // 暴露调试函数
    window.debugModalZIndex = function () {
        console.log('=== 当前模态框状态 ===');
        console.log('Stack:', openModalStack);
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const isVisible = modal.classList.contains('show');
            const zIndex = window.getComputedStyle(modal).zIndex;
            console.log(`${modal.id}: ${isVisible ? '显示' : '隐藏'}, z-index=${zIndex}`);
        });

        console.log('=== 当前backdrop状态 ===');
        const backdrops = document.querySelectorAll('.modal-backdrop');
        backdrops.forEach((backdrop, index) => {
            const zIndex = window.getComputedStyle(backdrop).zIndex;
            console.log(`backdrop ${index}: z-index=${zIndex}`);
        });
    };

})();
