/**
 * 模态框层级管理器
 * 确保多层模态框打开时，z-index正确设置
 */

(function () {
    'use strict';

    // 登录模态框可见标记，避免在登录期间反复改动backdrop导致闪烁
    let isLoginModalActive = false;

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
                if (index === 0) {
                    // 第一个backdrop
                    backdrop.style.zIndex = 1050;
                    backdrop.style.setProperty('z-index', '1050', 'important');
                } else if (index === 1) {
                    // 第二个backdrop（确认框）
                    backdrop.style.zIndex = 1060;
                    backdrop.style.setProperty('z-index', '1060', 'important');
                } else if (index === 2) {
                    // 第三个backdrop（辅助框）
                    backdrop.style.zIndex = 1085;
                    backdrop.style.setProperty('z-index', '1085', 'important');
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
                const layer = getModalLayer(modalId);
                setModalZIndex(modal, layer);

                console.log(`模态框 ${modalId} 已设置z-index为 ${layer.zIndex}`);
            }

            if (modalId === 'session-login-modal') {
                isLoginModalActive = true;
            }
        });

        // 监听模态框隐藏事件，清理backdrop
        document.addEventListener('hidden.bs.modal', function (event) {
            if (event.target && event.target.id === 'session-login-modal') {
                isLoginModalActive = false;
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
            }, 100);
        });

        console.log('模态框层级管理器已初始化');
    }

    /**
     * 修复已打开模态框的z-index
     */
    function fixExistingModals() {
        const openModals = document.querySelectorAll('.modal.show');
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
            const loginModal = document.getElementById('session-login-modal');
            const isLoginModalVisible = loginModal && loginModal.classList.contains('show');

            backdrops.forEach((backdrop, index) => {
                let targetZIndex;

                // 如果登录模态框可见，最后一个backdrop应该是登录模态框的
                if (isLoginModalVisible && index === backdrops.length - 1) {
                    targetZIndex = 9999;
                } else if (index === 0) {
                    targetZIndex = 1050;
                } else if (index === 1) {
                    targetZIndex = 1060;
                } else if (index === 2) {
                    targetZIndex = 1085;
                }

                if (targetZIndex) {
                    const currentZIndex = parseInt(window.getComputedStyle(backdrop).zIndex);
                    if (currentZIndex !== targetZIndex) {
                        backdrop.style.setProperty('z-index', targetZIndex, 'important');
                        console.log(`修正backdrop ${index} 的z-index: ${currentZIndex} -> ${targetZIndex}`);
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
