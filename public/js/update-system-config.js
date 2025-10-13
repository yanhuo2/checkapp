/**
 * 系统配置动态更新脚本
 * 
 * 此脚本用于在所有页面自动更新导航组件中的系统配置信息
 * 在页面中引入此脚本后，它会：
 * 1. 调用系统配置公开API获取配置信息
 * 2. 更新导航组件中的系统名称和英文名称
 * 3. 支持本地缓存，减少API调用
 */

(function() {
    // 缓存配置，避免频繁请求
    const CACHE_KEY = 'system_config_cache';
    const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

    document.addEventListener('DOMContentLoaded', function() {
        // 尝试从缓存获取配置
        const cachedConfig = getCachedConfig();
        
        if (cachedConfig) {
            // 使用缓存的配置立即更新
            updateSystemInfo(cachedConfig);
        }
        
        // 无论是否有缓存，都异步获取最新配置
        fetchSystemConfig();
    });
    
    /**
     * 从API获取系统配置
     */
    function fetchSystemConfig() {
        fetch('/system-config/public')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch system config');
                }
                return response.json();
            })
            .then(config => {
                // 更新导航组件中的系统信息
                updateSystemInfo(config);
                
                // 缓存配置
                cacheConfig(config);
            })
            .catch(error => {
                console.error('Error fetching system config:', error);
                // 如果获取失败，使用默认值
                updateSystemInfo({
                    'system.name': '健康管理系统',
                    'system.english_name': 'Health Management System'
                });
            });
    }
    
    /**
     * 更新导航栏中的系统信息
     */
    function updateSystemInfo(config) {
        const systemName = config['system.name'] || '健康管理系统';
        const systemEnglishName = config['system.english_name'] || 'Health Management System';
        
        // 更新系统中文名称（导航栏）
        const brandTitleElements = document.querySelectorAll('.brand-title');
        if (brandTitleElements.length > 0) {
            Array.from(brandTitleElements).forEach(element => {
                element.textContent = systemName;
            });
        }
        
        // 更新系统名称（登录页面等）
        const systemNameElements = document.querySelectorAll('.system-name');
        if (systemNameElements.length > 0) {
            Array.from(systemNameElements).forEach(element => {
                element.textContent = systemName;
            });
        }
        
        // 更新系统英文名称（在brand-title的兄弟元素small标签中）
        const brandElements = document.querySelectorAll('.navbar-brand');
        brandElements.forEach(brandElement => {
            const smallElement = brandElement.querySelector('small.text-muted');
            if (smallElement) {
                smallElement.textContent = systemEnglishName;
            }
        });
        
        // 同时更新页面标题（如果需要）
        updatePageTitle(systemName);
    }
    
    /**
     * 更新页面标题
     */
    function updatePageTitle(systemName) {
        const currentTitle = document.title;
        
        // 如果标题中包含默认的"健康管理系统"，替换为实际配置的系统名称
        if (currentTitle.includes('健康管理系统')) {
            document.title = currentTitle.replace('健康管理系统', systemName);
        }
    }
    
    /**
     * 缓存配置到localStorage
     */
    function cacheConfig(config) {
        try {
            const cacheData = {
                config: config,
                timestamp: Date.now()
            };
            localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
        } catch (error) {
            console.warn('Failed to cache system config:', error);
        }
    }
    
    /**
     * 从localStorage获取缓存的配置
     */
    function getCachedConfig() {
        try {
            const cacheData = localStorage.getItem(CACHE_KEY);
            if (!cacheData) {
                return null;
            }
            
            const { config, timestamp } = JSON.parse(cacheData);
            
            // 检查缓存是否过期
            if (Date.now() - timestamp > CACHE_DURATION) {
                localStorage.removeItem(CACHE_KEY);
                return null;
            }
            
            return config;
        } catch (error) {
            console.warn('Failed to get cached system config:', error);
            return null;
        }
    }
})();

