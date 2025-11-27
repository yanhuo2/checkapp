/**
 * 导航用户信息更新脚本
 * 
 * 此脚本用于在所有页面自动更新导航组件中的用户信息
 * 在页面中引入此脚本后，它会：
 * 1. 从session-data元素获取用户ID
 * 2. 调用用户API获取用户详细信息
 * 3. 更新导航组件中的用户名和角色
 */

(function () {
    document.addEventListener('DOMContentLoaded', function () {
        // 从session-data元素获取用户ID
        const sessionData = document.getElementById('session-data');
        if (!sessionData) return;

        const userId = sessionData.getAttribute('data-user-id');
        const positionId = sessionData.getAttribute('data-position-id');

        if (!userId) {
            // 如果没有用户ID，设置为"未知用户"
            setDefaultUserInfo('未知用户', '');
            return;
        }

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
                    // 将用户信息存储到全局变量，供其他脚本使用
                    window.user = {
                        id: currentUser.ID,
                        name: currentUser.name,
                        username: currentUser.username,
                        position: currentUser.position,
                        positionId: currentUser.positionId
                    };
                    console.log('✅ 已设置全局用户信息 window.user:', window.user);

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
                setDefaultUserInfo('未知用户', '');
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

        // 等待CSS过渡完成后再处理导航高亮，确保平滑过渡
        setTimeout(() => {
            // 根据当前路径高亮菜单
            highlightCurrentMenu();
        }, 100);
    });

    // 根据当前路径高亮对应的导航菜单
    function highlightCurrentMenu() {
        const pathname = window.location.pathname;
        console.log('当前路径:', pathname);

        // 清除所有活动状态
        const allNavItems = document.querySelectorAll('.nav-pill');
        allNavItems.forEach(item => item.classList.remove('active'));

        // 根据路径设置活动菜单
        if (pathname.includes('/followup-tasks')) {
            setActive('followup-tasks');
        } else if (pathname.includes('/CustomerList') || pathname.includes('/customer-health')) {
            setActive('customer-management');
        } else if (pathname.includes('/Prompt')) {
            setActive('prompt');
        } else if (pathname.includes('/excel-import-v2') || pathname.includes('/bmi-calculator')) {
            setActive('tools');
        } else if (pathname.includes('/statistics') || pathname.includes('/Statistics')) {
            setActive('statistics');
        } else if (pathname.includes('/Setup') || pathname.includes('/Users') || pathname.includes('/api/batch-sync')) {
            setActive('admin');
        } else if (pathname.includes('/profile')) {
            setActive('profile');
        }

        // 确保图标颜色正确
        fixIconColors();
    }

    // 设置活动菜单的辅助函数
    function setActive(currentPage) {
        if (currentPage === 'followup-tasks') {
            const navItems = document.querySelectorAll('.nav-pill[href="/followup-tasks"]');
            navItems.forEach(item => item.classList.add('active'));
        } else if (currentPage === 'customer-management') {
            const navItems = document.querySelectorAll('.nav-pill[href="/CustomerList"]');
            navItems.forEach(item => item.classList.add('active'));
        } else if (currentPage === 'prompt') {
            const navItems = document.querySelectorAll('.nav-pill[href="/Prompt"]');
            navItems.forEach(item => item.classList.add('active'));
        } else if (currentPage === 'tools') {
            // 查找工具下拉菜单并激活
            const toolsNav = document.querySelector('.nav-pill.dropdown-toggle:has(i.fa-tools)') ||
                document.querySelector('.nav-pill.dropdown-toggle i.fa-tools')?.closest('.nav-pill');
            if (toolsNav) toolsNav.classList.add('active');
        } else if (currentPage === 'statistics') {
            // 查找统计数据下拉菜单并激活
            const statsNav = document.querySelector('.nav-pill.dropdown-toggle:has(i.fa-chart-bar)') ||
                document.querySelector('.nav-pill.dropdown-toggle i.fa-chart-bar')?.closest('.nav-pill');
            if (statsNav) statsNav.classList.add('active');
        } else if (currentPage === 'admin') {
            // 查找管理后台下拉菜单并激活
            const adminNav = document.querySelector('.nav-pill.dropdown-toggle:has(i.fa-cogs)') ||
                document.querySelector('.nav-pill.dropdown-toggle i.fa-cogs')?.closest('.nav-pill');
            if (adminNav) adminNav.classList.add('active');
        } else if (currentPage === 'profile') {
            // 个人资料页面不需要高亮导航项
        }
    }

    // 修复图标颜色
    function fixIconColors() {
        // 重置所有图标颜色
        document.querySelectorAll('.nav-pill i').forEach(icon => {
            icon.style.color = '#64748b';
        });

        // 设置活动项的图标颜色为白色
        document.querySelectorAll('.nav-pill.active i').forEach(icon => {
            icon.style.color = 'white';
        });
    }
})(); 