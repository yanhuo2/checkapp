// 移动端主要功能脚本

class MobileApp {
    constructor() {
        this.currentUser = null;
        this.isLoading = false;
        this.init();
    }

    // 初始化应用
    init() {
        this.setupEventListeners();
        this.loadUserData();
        this.setupNavigationHandler();
        this.setupPageRouting();
        
        // 隐藏加载动画
        setTimeout(() => {
            this.hideLoading();
        }, 1000);
    }

    // 设置事件监听器
    setupEventListeners() {
        // 菜单项点击事件
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                const action = e.currentTarget.dataset.action;
                
                if (page) {
                    this.navigateToPage(page);
                } else if (action) {
                    this.handleAction(action);
                }
            });
        });

        // 底部导航点击事件 - 现在通过onclick直接跳转，只需要处理视觉反馈
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                // 添加点击效果
                item.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    item.style.transform = 'scale(1)';
                }, 150);
            });
        });

        // 通知铃铛点击事件
        document.getElementById('notificationBell')?.addEventListener('click', () => {
            this.showNotifications();
        });

        // 二维码点击事件
        document.querySelector('.user-qr')?.addEventListener('click', () => {
            this.showUserQR();
        });

        // 防止页面缩放
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        });

        // 防止双击缩放
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }

    // 加载用户数据
    loadUserData() {
        try {
            // 从原系统数据中获取第一个用户作为示例
            if (window.sampleData && window.sampleData.customers && window.sampleData.customers.length > 0) {
                this.currentUser = window.sampleData.customers[0];
                this.updateUserDisplay();
            } else {
                // 如果没有数据，使用默认用户
                this.currentUser = this.getDefaultUser();
                this.updateUserDisplay();
            }
        } catch (error) {
            console.error('加载用户数据失败:', error);
            this.currentUser = this.getDefaultUser();
            this.updateUserDisplay();
        }
    }

    // 获取默认用户数据
    getDefaultUser() {
        return {
            id: 1,
            name: '刘先生',
            phone: '138****8001',
            gender: '男',
            age: 55,
            diagnosisResult: ['高血压1级', '高胆固醇血症', '糖耐量异常', '动脉粥样硬化', '脂肪肝'],
            managementModule: ['心脑血管健康管理', '代谢健康管理'],
            medicalExaminations: [
                { id: 'exam001', date: '2024-01-15', type: '全身体检' },
                { id: 'exam002', date: '2023-09-20', type: '全身健康体检' },
                { id: 'exam003', date: '2023-03-10', type: '心血管专项检查' }
            ],
            healthStatus: 'warning'
        };
    }

    // 更新用户显示
    updateUserDisplay() {
        if (!this.currentUser) return;

        // 更新用户姓名
        const userName = document.getElementById('userName');
        if (userName) {
            userName.textContent = this.currentUser.name || '刘先生';
        }

        // 更新档案编号
        const userCode = document.getElementById('userCode');
        if (userCode) {
            userCode.textContent = `HM2024${String(this.currentUser.id || 1).padStart(3, '0')}`;
        }

        // 更新健康状态
        this.updateHealthStatus();

        // 更新统计数据
        this.updateStats();
    }

    // 更新健康状态
    updateHealthStatus() {
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');
        
        if (!statusIndicator || !statusText) return;

        let status = 'good';
        let text = '健康正常';

        if (this.currentUser.diagnosisResult && this.currentUser.diagnosisResult.length > 0) {
            const abnormalCount = this.currentUser.diagnosisResult.length;
            if (abnormalCount >= 3) {
                status = 'danger';
                text = '重点关注';
            } else if (abnormalCount >= 1) {
                status = 'warning';
                text = '需要关注';
            }
        }

        // 清除所有状态类
        statusIndicator.className = 'status-indicator';
        statusIndicator.classList.add(`status-${status}`);
        statusText.textContent = text;
    }

    // 更新统计数据
    updateStats() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        if (statNumbers.length >= 3) {
            // 异常项目数 - 从diagnosisResult获取
            const abnormalCount = this.currentUser.diagnosisResult?.length || 0;
            statNumbers[0].textContent = abnormalCount;
            
            // 体检次数 - 从medicalExaminations获取
            const examCount = this.currentUser.medicalExaminations?.length || 0;
            statNumbers[1].textContent = examCount;
            
            // 管理方案数 - 从managementModule获取
            const planCount = this.currentUser.managementModule?.length || 0;
            statNumbers[2].textContent = planCount;
        }
    }

    // 页面导航
    navigateToPage(page) {
        this.showLoading();
        
        // 模拟加载时间
        setTimeout(() => {
            const pageUrls = {
                'basic-info': 'basic-info.html',
                'health-info': 'health-info.html',
                'checkup-records': 'checkup-records.html',
                'health-plan': 'health-plan.html'
            };
            
            if (pageUrls[page]) {
                window.location.href = pageUrls[page];
            }
        }, 500);
    }

    // 设置导航处理器
    setupNavigationHandler() {
        // 监听浏览器前进后退按钮
        window.addEventListener('popstate', (event) => {
            if (event.state && event.state.page) {
                this.handleNavigation(event.state.page);
            }
        });
    }

    // 处理导航
    handleNavigation(page) {
        // 更新底部导航状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const navItem = document.querySelector(`[data-page="${page}"]`);
        if (navItem) {
            navItem.classList.add('active');
        }
    }

    // 处理动作
    handleAction(action) {
        switch (action) {
            case 'emergency':
                this.handleEmergencyCall();
                break;
            case 'appointment':
                this.handleAppointment();
                break;
            case 'consultation':
                this.handleConsultation();
                break;
            case 'help':
                this.handleHelp();
                break;
            default:
                this.showToast('更多功能即将推出');
        }
    }

    // 紧急联系
    handleEmergencyCall() {
        const hospitalPhone = '0713-8888888'; // 黄冈中医院电话
        
        if (confirm('是否拨打黄冈中医院紧急联系电话？')) {
            // 在移动端会直接拨打电话
            window.location.href = `tel:${hospitalPhone}`;
        }
    }

    // 预约复查
    handleAppointment() {
        this.showModal('预约复查', `
            <div class="appointment-form">
                <div class="form-group">
                    <label>选择科室：</label>
                    <select class="form-control">
                        <option>内科</option>
                        <option>外科</option>
                        <option>妇科</option>
                        <option>体检中心</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>预约日期：</label>
                    <input type="date" class="form-control" min="${new Date().toISOString().split('T')[0]}">
                </div>
                <div class="form-group">
                    <label>预约时间：</label>
                    <select class="form-control">
                        <option>上午 8:00-12:00</option>
                        <option>下午 14:00-18:00</option>
                    </select>
                </div>
                <button class="btn btn-primary w-100 mt-3" onclick="mobileApp.submitAppointment()">
                    确认预约
                </button>
            </div>
        `);
    }

    // 在线咨询
    handleConsultation() {
        this.showModal('在线咨询', `
            <div class="consultation-options">
                <div class="option-item" onclick="mobileApp.startTextConsultation()">
                    <i class="fas fa-comment-dots"></i>
                    <span>文字咨询</span>
                    <small>与医生在线文字交流</small>
                </div>
                <div class="option-item" onclick="mobileApp.startVideoConsultation()">
                    <i class="fas fa-video"></i>
                    <span>视频咨询</span>
                    <small>与医生视频通话</small>
                </div>
                <div class="option-item" onclick="mobileApp.startPhoneConsultation()">
                    <i class="fas fa-phone"></i>
                    <span>电话咨询</span>
                    <small>直接电话联系医生</small>
                </div>
            </div>
        `);
    }

    // 帮助中心
    handleHelp() {
        this.showModal('帮助中心', `
            <div class="help-content">
                <div class="help-section">
                    <h6><i class="fas fa-question-circle"></i> 常见问题</h6>
                    <ul>
                        <li>如何查看体检报告？</li>
                        <li>如何预约复查？</li>
                        <li>健康方案如何执行？</li>
                        <li>忘记密码怎么办？</li>
                    </ul>
                </div>
                <div class="help-section">
                    <h6><i class="fas fa-phone"></i> 联系我们</h6>
                    <p>客服热线：0713-8888888</p>
                    <p>工作时间：周一至周日 8:00-18:00</p>
                </div>
                <div class="help-section">
                    <h6><i class="fas fa-info-circle"></i> 关于应用</h6>
                    <p>版本：v1.0.0</p>
                    <p>更新时间：2024年3月</p>
                </div>
            </div>
        `);
    }

    // 底部导航处理
    handleBottomNavigation(page) {
        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

        // 根据页面显示不同内容
        switch (page) {
            case 'home':
                // 已经在首页，刷新数据
                this.renderHomePage();
                break;
            case 'health':
                this.showHealthOverview();
                break;
            case 'reports':
                this.showReportsPage();
                break;
            case 'profile':
                this.showProfilePage();
                break;
        }
    }

    // 显示健康概览页面
    showHealthOverview() {
        window.location.href = 'health-info.html';
    }

    // 显示报告页面
    showReportsPage() {
        window.location.href = 'checkup-records.html';
    }

    // 显示个人资料页面
    showProfilePage() {
        window.location.href = 'basic-info.html';
    }

    // 设置页面路由
    setupPageRouting() {
        // 暂时禁用popstate重定向以避免URL跳转问题
        // 如果需要恢复此功能，请参考 URL_REDIRECT_FIX.md 文档
        /*
        window.addEventListener('popstate', () => {
            // 如果是在子页面，返回首页
            const pathname = window.location.pathname;
            const isHomePage = pathname.endsWith('/') || pathname.endsWith('/index.html') || pathname.endsWith('mobile');
            if (!isHomePage) {
                window.location.href = 'index.html';
            }
        });
        */
        console.log('popstate重定向已禁用，URL端口应该保持稳定');
    }

    // 显示通知
    showNotifications() {
        this.showModal('消息通知', `
            <div class="notification-list">
                <div class="notification-item unread">
                    <div class="notification-icon">
                        <i class="fas fa-bell text-warning"></i>
                    </div>
                    <div class="notification-content">
                        <h6>复查提醒</h6>
                        <p>您的血脂复查时间即将到期，请及时预约。</p>
                        <small>2小时前</small>
                    </div>
                </div>
                <div class="notification-item unread">
                    <div class="notification-icon">
                        <i class="fas fa-file-medical text-primary"></i>
                    </div>
                    <div class="notification-content">
                        <h6>体检报告</h6>
                        <p>您的体检报告已生成，点击查看详情。</p>
                        <small>1天前</small>
                    </div>
                </div>
                <div class="notification-item">
                    <div class="notification-icon">
                        <i class="fas fa-heart text-danger"></i>
                    </div>
                    <div class="notification-content">
                        <h6>健康提醒</h6>
                        <p>记得按时服用降脂药物，保持良好的生活习惯。</p>
                        <small>3天前</small>
                    </div>
                </div>
            </div>
        `);
        
        // 清除通知角标
        const badge = document.getElementById('notificationBadge');
        if (badge) {
            badge.style.display = 'none';
        }
    }

    // 显示用户二维码
    showUserQR() {
        this.showModal('我的二维码', `
            <div class="qr-container text-center">
                <div class="qr-code-placeholder">
                    <i class="fas fa-qrcode" style="font-size: 120px; color: #666;"></i>
                </div>
                <p class="mt-3">扫描二维码查看个人健康档案</p>
                <small class="text-muted">档案编号: HM2024${String(this.currentUser?.id || 1).padStart(3, '0')}</small>
            </div>
        `);
    }

    // 显示模态框
    showModal(title, content) {
        // 创建模态框HTML
        const modalHtml = `
            <div class="modal fade" id="mobileModal" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${title}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            ${content}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 移除现有模态框
        const existingModal = document.getElementById('mobileModal');
        if (existingModal) {
            existingModal.remove();
        }

        // 添加新模态框
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('mobileModal'));
        modal.show();

        // 模态框关闭后移除DOM
        document.getElementById('mobileModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    // 显示Toast消息
    showToast(message, type = 'info') {
        // 创建Toast容器（如果不存在）
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.style.zIndex = '9999';
            document.body.appendChild(toastContainer);
        }

        // 创建Toast HTML
        const toastId = 'toast_' + Date.now();
        const toastHtml = `
            <div id="${toastId}" class="toast align-items-center text-white bg-${type} border-0" role="alert">
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>
        `;

        toastContainer.insertAdjacentHTML('beforeend', toastHtml);
        
        // 显示Toast
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
        toast.show();

        // Toast隐藏后移除DOM
        toastElement.addEventListener('hidden.bs.toast', function() {
            this.remove();
        });
    }

    // 显示加载动画
    showLoading() {
        this.isLoading = true;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('show');
        }
    }

    // 隐藏加载动画
    hideLoading() {
        this.isLoading = false;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
    }

    // 提交预约
    submitAppointment() {
        // 简单表单验证
        const date = document.querySelector('input[type="date"]').value;
        if (!date) {
            this.showToast('请选择预约日期', 'warning');
            return;
        }

        // 模拟提交
        this.showLoading();
        setTimeout(() => {
            this.hideLoading();
            this.showToast('预约成功！医院将在24小时内与您联系确认。', 'success');
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('mobileModal'));
            if (modal) {
                modal.hide();
            }
        }, 1500);
    }

    // 开始文字咨询
    startTextConsultation() {
        this.showToast('正在连接医生...', 'info');
        // 这里可以跳转到聊天页面或集成IM功能
    }

    // 开始视频咨询
    startVideoConsultation() {
        this.showToast('视频咨询服务暂时不可用', 'info');
    }

    // 开始电话咨询
    startPhoneConsultation() {
        const doctorPhone = '0713-8888999'; // 医生咨询电话
        if (confirm('是否拨打医生咨询热线？')) {
            window.location.href = `tel:${doctorPhone}`;
        }
    }
}

// 全局变量
let mobileApp;

// DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', function() {
    mobileApp = new MobileApp();
});

// 导出供其他模块使用
window.mobileApp = mobileApp;
