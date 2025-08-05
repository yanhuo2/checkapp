/**
 * 导航用户信息更新脚本
 * 
 * 此脚本用于在所有页面自动更新导航组件中的用户信息
 * 在页面中引入此脚本后，它会：
 * 1. 从session-data元素获取用户ID
 * 2. 调用用户API获取用户详细信息
 * 3. 更新导航组件中的用户名和角色
 */

(function() {
    document.addEventListener('DOMContentLoaded', function() {
        // 从session-data元素获取用户ID
        const sessionData = document.getElementById('session-data');
        if (!sessionData) return;
        
        const userId = sessionData.getAttribute('data-user-id');
        const positionId = sessionData.getAttribute('data-position-id');
        
        if (!userId) return;
        
        // 调用用户API获取用户详细信息
        fetch('/api/users')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(users => {
                // 将 userId 转换为数字类型进行比较
                const currentUser = users.find(user => user.ID === Number(userId));
                if (currentUser) {
                    // 更新导航组件中的用户信息
                    const userNameElements = document.querySelectorAll('.user-name');
                    const userRoleElements = document.querySelectorAll('.user-role');
                    
                    // 更新用户名
                    if (userNameElements.length > 0) {
                        Array.from(userNameElements).forEach(element => {
                            element.textContent = currentUser.name || '未知用户';
                        });
                    }
                    
                    // 更新角色
                    if (userRoleElements.length > 0 && currentUser.position && currentUser.position.name) {
                        Array.from(userRoleElements).forEach(element => {
                            element.textContent = currentUser.position.name || '未知职位';
                        });
                    }
                    
                    // 如果存在全局加载状态控制器，隐藏它
                    if (window.globalLoading) window.globalLoading.hide();
                } else {
                    console.error('User not found:', userId);
                    setDefaultUserInfo('未知用户', '未知职位');
                }
            })
            .catch(error => {
                console.error('Error fetching user info:', error);
                setDefaultUserInfo('', '');
            });
        
        // 设置默认用户信息的辅助函数
        function setDefaultUserInfo(name, role) {
            const userNameElements = document.querySelectorAll('.user-name');
            const userRoleElements = document.querySelectorAll('.user-role');
            
            if (userNameElements.length > 0) {
                Array.from(userNameElements).forEach(element => {
                    element.textContent = name;
                });
            }
            
            if (userRoleElements.length > 0) {
                Array.from(userRoleElements).forEach(element => {
                    element.textContent = role;
                });
            }
            
            if (window.globalLoading) window.globalLoading.hide();
        }
        
        // 根据当前路径高亮菜单
        highlightCurrentMenu();
    });
    
    // 根据当前路径高亮对应的导航菜单
    function highlightCurrentMenu() {
        const pathname = window.location.pathname;
        
        // 清除所有活动状态
        const allNavItems = document.querySelectorAll('.nav-btn');
        allNavItems.forEach(item => item.classList.remove('active'));
        
        // 根据路径设置活动菜单
        if (pathname.includes('/followup-tasks')) {
            setActive('followup-tasks');
        } else if (pathname.includes('/CustomerList')) {
            setActive('customer-management');
        } else if (pathname.includes('/Prompt')) {
            setActive('prompt');
        } else if (pathname.includes('/excel-import-v2') || pathname.includes('/bmi-calculator')) {
            setActive('tools');
        } else if (pathname.includes('/statistics') || pathname.includes('/Statistics')) {
            setActive('statistics');
        } else if (pathname.includes('/Setup') || pathname.includes('/Users') || pathname.includes('/api/batch-sync')) {
            setActive('admin');
        }
    }
    
    // 设置活动菜单的辅助函数
    function setActive(currentPage) {
        const hrefMap = {
            'followup-tasks': '/followup-tasks',
            'customer-management': '/CustomerList',
            'prompt': '/Prompt',
            'tools': '/excel-import-v2',
            'statistics': '/statistics/daily-checkin',
            'admin': '/Setup'
        };
        
        const navItems = document.querySelectorAll(`.nav-btn[href="${hrefMap[currentPage]}"]`);
        if (navItems.length > 0) {
            navItems.forEach(item => item.classList.add('active'));
        }
    }
})(); 