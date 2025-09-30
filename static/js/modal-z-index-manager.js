/**
 * 模态框层级管理器
 * 确保多层模态框打开时，z-index正确设置
 */

(function() {
    'use strict';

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
                'successModal'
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
                'cancelTaskConfirmModal'
            ]
        },
        // 第三层：辅助模态框
        auxiliary: {
            zIndex: 1090,
            backdropZIndex: 1085,
            modals: [
                'operationLogModal',
                'taskGuideModal'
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

        // 立即执行一次
        setBackdropZIndex();
        
        // 延迟再执行一次，确保backdrop已完全创建
        setTimeout(setBackdropZIndex, 50);
        setTimeout(setBackdropZIndex, 100);
        setTimeout(setBackdropZIndex, 200);
    }

    /**
     * 监听模态框显示事件
     */
    function initModalZIndexManager() {
        // 监听所有模态框的show事件
        document.addEventListener('shown.bs.modal', function(event) {
            const modal = event.target;
            const modalId = modal.id;
            
            if (modalId) {
                const layer = getModalLayer(modalId);
                setModalZIndex(modal, layer);
                
                console.log(`模态框 ${modalId} 已设置z-index为 ${layer.zIndex}`);
            }
        });

        // 监听模态框隐藏事件，清理backdrop
        document.addEventListener('hidden.bs.modal', function(event) {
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
            const backdrops = document.querySelectorAll('.modal-backdrop');
            backdrops.forEach((backdrop, index) => {
                let targetZIndex;
                if (index === 0) {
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

        // 每200ms检查一次
        setInterval(fixBackdrops, 200);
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
    window.debugModalZIndex = function() {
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
