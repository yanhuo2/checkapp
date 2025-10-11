/**
 * 随访任务设置页面导航功能
 * 实现左侧导航栏的动态内容切换
 */

class FollowupTaskDictNavigation {
    constructor() {
        this.currentSection = 'followup-task-dict-settings';
        this.init();
    }

    /**
     * 初始化导航功能
     */
    init() {
        this.setupNavigationButtons();
        this.handleUrlParams();
        this.loadSection('followup-task-dict-settings');
    }

    /**
     * 设置导航按钮事件
     */
    setupNavigationButtons() {
        const navigationButtons = [
            { id: 'checkin-type-link', section: 'checkin-type' },
            { id: 'checkin-unit-link', section: 'checkin-unit' },
            { id: 'checkin-interval-link', section: 'checkin-interval' },
            { id: 'groups-link', section: 'groups' },
            { id: 'campus-link', section: 'campus' },
            { id: 'department-link', section: 'department' },
            { id: 'position-link', section: 'position' },
            { id: 'advice-module-link', section: 'advice-module' },
            { id: 'advice-type-link', section: 'advice-type' },
            { id: 'advice-module-advice-type-link', section: 'advice-module-advice-type' },
            { id: 'followup-task-dict-settings-link', section: 'followup-task-dict-settings' }
        ];

        navigationButtons.forEach(button => {
            const element = document.getElementById(button.id);
            if (element) {
                element.addEventListener('click', () => {
                    this.loadSection(button.section);
                });
            }
        });
    }

    /**
     * 加载指定部分的内容
     * @param {string} section - 部分名称
     */
    async loadSection(section) {
        this.currentSection = section;
        
        // 更新按钮高亮状态
        this.updateActiveButton(section);
        
        // 更新页面标题
        this.updatePageTitle(section);
        
        // 根据部分加载相应内容
        if (section === 'followup-task-dict-settings') {
            this.loadFollowupTaskDictContent();
        } else {
            // 对于其他部分，跳转到Setup页面
            this.redirectToSetup(section);
        }
    }

    /**
     * 更新激活按钮状态
     * @param {string} section - 当前部分
     */
    updateActiveButton(section) {
        const allLinks = [
            document.getElementById('checkin-type-link'),
            document.getElementById('checkin-unit-link'),
            document.getElementById('checkin-interval-link'),
            document.getElementById('groups-link'),
            document.getElementById('campus-link'),
            document.getElementById('department-link'),
            document.getElementById('position-link'),
            document.getElementById('advice-module-link'),
            document.getElementById('advice-type-link'),
            document.getElementById('advice-module-advice-type-link'),
            document.getElementById('followup-task-dict-settings-link')
        ];

        allLinks.forEach(link => {
            if (link) {
                link.classList.remove('active');
            }
        });

        const activeLink = document.getElementById(`${section}-link`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    /**
     * 更新页面标题
     * @param {string} section - 部分名称
     */
    updatePageTitle(section) {
        const titleElement = document.getElementById('followup-task-dict-settings-title');
        if (titleElement) {
            const titles = {
                'checkin-type': '打卡类型',
                'checkin-unit': '对应单位',
                'checkin-interval': '打卡时长',
                'groups': '集团',
                'campus': '院区',
                'department': '部门',
                'position': '职务',
                'advice-module': '管理模块',
                'advice-type': '建议类型',
                'advice-module-advice-type': '建议类型-管理模块关联表',
                'followup-task-dict-settings': '随访任务类别设置'
            };
            
            titleElement.textContent = titles[section] || '随访任务类别设置';
        }
    }

    /**
     * 加载随访任务类别设置内容
     */
    loadFollowupTaskDictContent() {
        // 显示随访任务类别设置内容
        const contentElement = document.getElementById('followup-task-dict-content');
        if (contentElement) {
            contentElement.style.display = 'block';
        }

        // 隐藏其他内容（如果有的话）
        this.hideOtherContent();
    }

    /**
     * 隐藏其他内容
     */
    hideOtherContent() {
        // 这里可以添加隐藏其他内容的逻辑
        // 目前只有随访任务类别设置内容，所以暂时不需要
    }

    /**
     * 跳转到Setup页面
     * @param {string} section - 要跳转的部分
     */
    redirectToSetup(section) {
        // 跳转到Setup页面并传递section参数
        window.location.href = `/Setup?section=${section}`;
    }

    /**
     * 处理URL参数
     */
    handleUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const section = urlParams.get('section');
        
        if (section && section !== 'followup-task-dict-settings') {
            this.loadSection(section);
        }
    }
}

// 页面加载完成后初始化导航
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否在随访任务设置页面
    if (window.location.pathname === '/followup-task-dict-settings') {
        window.followupTaskDictNavigation = new FollowupTaskDictNavigation();
    }
});
