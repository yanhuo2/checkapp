/**
 * 客户健康管理模块索引文件
 * 统一管理所有子模块的加载和依赖关系
 */

(function() {
    'use strict';

    // 模块加载状态
    const moduleStatus = {
        'customer-info': false,
        'followup-tasks': false,
        'modal-manager': false,
        'navigation': false,
        'health-plan-manager': false,
        'main': false
    };

    // 模块依赖关系
    const dependencies = {
        'main': ['customer-info', 'followup-tasks', 'modal-manager', 'navigation', 'health-plan-manager']
    };

    /**
     * 动态加载JavaScript模块
     */
    function loadModule(moduleName, callback) {
        if (moduleStatus[moduleName]) {
            if (callback) callback();
            return;
        }

        const script = document.createElement('script');
        script.src = `/static/js/customer-health/${moduleName}.js`;
        script.async = false; // 保持加载顺序
        
        script.onload = function() {
            moduleStatus[moduleName] = true;
            console.log(`✓ 模块 ${moduleName} 加载完成`);
            
            // 特别检查 followup-tasks 模块
            if (moduleName === 'followup-tasks') {
                console.log('🔍 检查 followup-tasks 模块函数:', {
                    loadFollowupTasks: typeof window.loadFollowupTasks,
                    renderTaskList: typeof window.renderTaskList,
                    viewTaskDetails: typeof window.viewTaskDetails
                });
            }
            
            if (callback) callback();
            checkDependencies();
        };
        
        script.onerror = function() {
            console.error(`✗ 模块 ${moduleName} 加载失败`);
        };
        
        document.head.appendChild(script);
    }

    /**
     * 检查依赖关系并自动加载
     */
    function checkDependencies() {
        for (const [module, deps] of Object.entries(dependencies)) {
            if (!moduleStatus[module] && deps.every(dep => moduleStatus[dep])) {
                loadModule(module);
            }
        }
    }

    /**
     * 初始化模块加载
     */
    function initializeModules() {
        // 按顺序加载基础模块
        const baseModules = ['customer-info', 'followup-tasks', 'modal-manager', 'navigation', 'health-plan-manager'];
        
        let loadIndex = 0;
        function loadNext() {
            if (loadIndex < baseModules.length) {
                loadModule(baseModules[loadIndex], loadNext);
                loadIndex++;
            }
        }
        
        loadNext();
    }

    /**
     * 等待DOM加载完成后初始化
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeModules);
    } else {
        initializeModules();
    }

    // 公开API
    window.CustomerHealthModules = {
        loadModule: loadModule,
        getStatus: () => ({ ...moduleStatus }),
        reload: initializeModules
    };

})();
