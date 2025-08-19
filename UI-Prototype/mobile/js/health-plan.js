// 健康方案页面脚本

class HealthPlanPage {
    constructor() {
        this.currentUser = null;
        this.healthPlan = null;
        this.init();
    }

    init() {
        this.loadUserData();
        this.addStylesForHealthPlan();
        this.setupEventListeners();
        this.updatePlanDisplay();
    }

    // 加载用户数据
    loadUserData() {
        try {
            // 从原系统数据中获取用户信息
            if (window.sampleData && window.sampleData.customers && window.sampleData.customers.length > 0) {
                this.currentUser = window.sampleData.customers[0];
                this.healthPlan = this.generateHealthPlan();
            } else {
                // 默认数据
                this.currentUser = { name: '刘先生', gender: '男', age: 55 };
                this.healthPlan = this.getDefaultHealthPlan();
            }
        } catch (error) {
            console.error('加载用户数据失败:', error);
            this.healthPlan = this.getDefaultHealthPlan();
        }
    }

    // 生成健康方案数据
    generateHealthPlan() {
        return {
            title: '血脂异常健康管理方案',
            status: 'active',
            createDate: '2024-03-15',
            doctor: '李医生',
            duration: '3个月',
            progress: 65,
            targets: [
                {
                    name: '总胆固醇',
                    current: '6.8 mmol/L',
                    goal: '<5.2 mmol/L',
                    status: 'warning'
                },
                {
                    name: '低密度脂蛋白',
                    current: '4.2 mmol/L',
                    goal: '<3.4 mmol/L',
                    status: 'warning'
                },
                {
                    name: '体重控制',
                    current: '58 kg',
                    goal: '55-58 kg',
                    status: 'good'
                }
            ],
            execution: {
                medication: 85,
                exercise: 60,
                diet: 78
            }
        };
    }

    // 获取默认健康方案
    getDefaultHealthPlan() {
        return this.generateHealthPlan();
    }

    // 更新方案显示
    updatePlanDisplay() {
        if (!this.healthPlan) return;

        // 更新方案标题和状态
        const titleElement = document.querySelector('.plan-title');
        if (titleElement) {
            titleElement.textContent = this.healthPlan.title;
        }

        // 更新进度条
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-header span:last-child');
        if (progressFill && progressText) {
            progressFill.style.width = `${this.healthPlan.progress}%`;
            progressText.textContent = `${this.healthPlan.progress}%`;
        }

        // 更新执行统计
        this.updateExecutionStats();
    }

    // 更新执行统计
    updateExecutionStats() {
        const statNumbers = document.querySelectorAll('.execution-stats .stat-number');
        
        if (statNumbers.length >= 3) {
            statNumbers[0].textContent = `${this.healthPlan.execution.medication}%`;
            statNumbers[1].textContent = `${this.healthPlan.execution.exercise}%`;
            statNumbers[2].textContent = `${this.healthPlan.execution.diet}%`;
        }

        // 更新统计图标颜色
        const statIcons = document.querySelectorAll('.execution-stats .stat-icon');
        statIcons.forEach((icon, index) => {
            const value = Object.values(this.healthPlan.execution)[index];
            icon.className = 'stat-icon';
            
            if (value >= 80) {
                icon.classList.add('good');
            } else if (value >= 60) {
                icon.classList.add('warning');
            } else {
                icon.classList.add('danger');
            }
        });
    }

    // 设置事件监听器
    setupEventListeners() {
        // 复查项目点击事件
        document.querySelectorAll('.followup-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('followup-btn')) {
                    this.showFollowupDetail(item);
                }
            });
        });

        // 目标项目点击事件
        document.querySelectorAll('.target-item').forEach(item => {
            item.addEventListener('click', () => {
                this.showTargetDetail(item);
            });
        });

        // 用药卡片点击事件
        document.querySelectorAll('.medication-card').forEach(card => {
            card.addEventListener('click', () => {
                this.showMedicationDetail(card);
            });
        });
    }

    // 显示复查详情
    showFollowupDetail(item) {
        const title = item.querySelector('.followup-title').textContent;
        const description = item.querySelector('.followup-description').textContent;
        const date = item.querySelector('.date-month').textContent + '月' + 
                    item.querySelector('.date-day').textContent + '日';

        const content = `
            <div class="followup-detail">
                <h6>${title}</h6>
                <p class="text-muted mb-3">${date}</p>
                <p>${description}</p>
                
                <div class="detail-items">
                    <h6>检查项目：</h6>
                    <ul>
                        <li>血脂四项（总胆固醇、甘油三酯、LDL-C、HDL-C）</li>
                        <li>肝功能检查（ALT、AST）</li>
                        <li>肌酸激酶（CK）</li>
                        <li>身高体重测量</li>
                    </ul>
                </div>
                
                <div class="detail-preparation">
                    <h6>检查准备：</h6>
                    <ul>
                        <li>检查前12小时禁食</li>
                        <li>检查前3天避免高脂饮食</li>
                        <li>检查前24小时避免剧烈运动</li>
                        <li>携带既往检查报告</li>
                    </ul>
                </div>
            </div>
        `;

        if (window.mobileApp) {
            window.mobileApp.showModal('复查详情', content);
        }
    }

    // 显示目标详情
    showTargetDetail(item) {
        const name = item.querySelector('.target-name').textContent;
        const current = item.querySelector('.target-current').textContent;
        const goal = item.querySelector('.target-goal').textContent;

        const content = `
            <div class="target-detail">
                <h6>${name}</h6>
                <div class="target-comparison">
                    <div class="comparison-item">
                        <span class="label">当前值：</span>
                        <span class="value">${current.replace('当前: ', '')}</span>
                    </div>
                    <div class="comparison-item">
                        <span class="label">目标值：</span>
                        <span class="value">${goal.replace('目标: ', '')}</span>
                    </div>
                </div>
                
                <div class="target-tips">
                    <h6>改善建议：</h6>
                    <ul>
                        <li>严格控制饮食中的饱和脂肪酸摄入</li>
                        <li>增加可溶性纤维的摄入</li>
                        <li>规律进行有氧运动</li>
                        <li>按时服用降脂药物</li>
                        <li>定期监测血脂水平</li>
                    </ul>
                </div>
            </div>
        `;

        if (window.mobileApp) {
            window.mobileApp.showModal('目标详情', content);
        }
    }

    // 显示用药详情
    showMedicationDetail(card) {
        const name = card.querySelector('.med-name').textContent;
        const dosage = card.querySelector('.med-dosage').textContent;

        const content = `
            <div class="medication-detail">
                <h6>${name} ${dosage}</h6>
                
                <div class="med-info">
                    <h6>药物作用：</h6>
                    <p>通过抑制HMG-CoA还原酶，减少胆固醇的合成，有效降低血清总胆固醇和低密度脂蛋白胆固醇水平。</p>
                    
                    <h6>服用方法：</h6>
                    <ul>
                        <li>每晚睡前服用，整片吞服</li>
                        <li>可与食物同服，减少胃肠不适</li>
                        <li>避免与柚子汁同时服用</li>
                    </ul>
                    
                    <h6>常见副作用：</h6>
                    <ul>
                        <li>轻微的肌肉疼痛（约2-5%患者）</li>
                        <li>消化不良、恶心（约1-3%患者）</li>
                        <li>头痛、头晕（约1-2%患者）</li>
                    </ul>
                    
                    <h6>注意事项：</h6>
                    <ul>
                        <li>如出现严重肌肉疼痛或无力，立即就医</li>
                        <li>定期检查肝功能</li>
                        <li>妊娠期禁用</li>
                    </ul>
                </div>
            </div>
        `;

        if (window.mobileApp) {
            window.mobileApp.showModal('用药详情', content);
        }
    }

    // 添加健康方案页面特定样式
    addStylesForHealthPlan() {
        const style = document.createElement('style');
        style.textContent = `
            /* 方案概览样式 */
            .plan-overview {
                padding: 0;
            }
            
            .plan-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
            }
            
            .plan-title {
                font-size: 16px;
                font-weight: 600;
                color: var(--gray-900);
            }
            
            .plan-status {
                font-size: 11px;
                font-weight: 500;
                padding: 4px 12px;
                border-radius: 20px;
            }
            
            .plan-status.active {
                background: rgba(16, 185, 129, 0.1);
                color: var(--secondary-color);
            }
            
            .plan-meta {
                display: flex;
                flex-direction: column;
                gap: 8px;
                margin-bottom: 16px;
            }
            
            .meta-item {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 12px;
                color: var(--gray-600);
            }
            
            .meta-item i {
                color: var(--primary-color);
                width: 14px;
            }
            
            .plan-progress {
                margin-top: 16px;
            }
            
            .progress-header {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
                font-size: 13px;
                font-weight: 500;
                color: var(--gray-700);
            }
            
            .progress-bar {
                height: 8px;
                background: var(--gray-200);
                border-radius: 4px;
                overflow: hidden;
            }
            
            .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, var(--primary-color) 0%, var(--primary-light) 100%);
                border-radius: 4px;
                transition: width 0.3s ease;
            }
            
            /* 目标网格样式 */
            .target-grid {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            
            .target-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 14px;
                background: var(--gray-50);
                border-radius: var(--radius-lg);
                border: 1px solid var(--gray-200);
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .target-item:hover {
                background: var(--white);
                box-shadow: var(--shadow-sm);
            }
            
            .target-icon {
                width: 40px;
                height: 40px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 16px;
                flex-shrink: 0;
            }
            
            .target-icon.cholesterol {
                background: linear-gradient(135deg, var(--danger-color) 0%, #F87171 100%);
            }
            
            .target-icon.ldl {
                background: linear-gradient(135deg, var(--warning-color) 0%, #FBBF24 100%);
            }
            
            .target-icon.weight {
                background: linear-gradient(135deg, var(--secondary-color) 0%, #34D399 100%);
            }
            
            .target-info {
                flex: 1;
            }
            
            .target-name {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 2px;
            }
            
            .target-current, .target-goal {
                font-size: 12px;
                color: var(--gray-600);
                margin-bottom: 2px;
            }
            
            .target-status {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                color: var(--white);
                flex-shrink: 0;
            }
            
            .target-status.good {
                background: var(--secondary-color);
            }
            
            .target-status.warning {
                background: var(--warning-color);
            }
            
            .target-status.danger {
                background: var(--danger-color);
            }
            
            /* 食物网格样式 */
            .food-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 12px;
                margin-bottom: 20px;
            }
            
            .food-item {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 8px;
                padding: 12px 8px;
                border-radius: var(--radius-md);
                border: 1px solid;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .food-item.recommended {
                background: rgba(16, 185, 129, 0.05);
                border-color: rgba(16, 185, 129, 0.2);
                color: var(--secondary-color);
            }
            
            .food-item.restricted {
                background: rgba(239, 68, 68, 0.05);
                border-color: rgba(239, 68, 68, 0.2);
                color: var(--danger-color);
            }
            
            .food-item:hover {
                transform: translateY(-1px);
                box-shadow: var(--shadow-sm);
            }
            
            .food-item i {
                font-size: 20px;
            }
            
            .food-item span {
                font-size: 12px;
                font-weight: 500;
                text-align: center;
            }
            
            /* 餐食安排样式 */
            .meal-schedule {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            
            .meal-item {
                background: var(--gray-50);
                border-radius: var(--radius-md);
                padding: 12px;
                border: 1px solid var(--gray-200);
            }
            
            .meal-time {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 6px;
                font-size: 13px;
                font-weight: 600;
                color: var(--gray-900);
            }
            
            .meal-time i {
                color: var(--primary-color);
                font-size: 14px;
            }
            
            .meal-content {
                font-size: 12px;
                color: var(--gray-600);
                line-height: 1.4;
            }
            
            /* 运动计划样式 */
            .plan-summary {
                display: flex;
                justify-content: space-between;
                margin-bottom: 20px;
            }
            
            .plan-summary .summary-item {
                text-align: center;
                flex: 1;
            }
            
            .summary-label {
                font-size: 11px;
                color: var(--gray-500);
                margin-bottom: 4px;
            }
            
            .summary-value {
                font-size: 14px;
                font-weight: 600;
                color: var(--primary-color);
            }
            
            .schedule-grid {
                display: grid;
                grid-template-columns: repeat(7, 1fr);
                gap: 8px;
                margin-bottom: 20px;
            }
            
            .schedule-day {
                text-align: center;
                padding: 8px 4px;
                border-radius: var(--radius-md);
                border: 1px solid var(--gray-200);
                background: var(--gray-50);
            }
            
            .schedule-day.active {
                background: rgba(79, 70, 229, 0.05);
                border-color: rgba(79, 70, 229, 0.2);
            }
            
            .day-name {
                font-size: 11px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 4px;
            }
            
            .day-exercise {
                font-size: 10px;
                color: var(--gray-600);
                line-height: 1.2;
            }
            
            .exercise-tips ul {
                padding-left: 16px;
                margin: 0;
            }
            
            .exercise-tips li {
                font-size: 12px;
                color: var(--gray-600);
                margin-bottom: 4px;
                line-height: 1.4;
            }
            
            /* 用药卡片样式 */
            .medication-card {
                background: var(--white);
                border: 1px solid var(--gray-200);
                border-radius: var(--radius-lg);
                padding: 16px;
                margin-bottom: 16px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .medication-card:hover {
                box-shadow: var(--shadow-md);
                transform: translateY(-1px);
            }
            
            .medication-card.supplement {
                background: rgba(79, 70, 229, 0.02);
                border-color: rgba(79, 70, 229, 0.1);
            }
            
            .med-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
            }
            
            .med-name {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
            }
            
            .med-dosage {
                font-size: 12px;
                font-weight: 500;
                color: var(--primary-color);
                background: rgba(79, 70, 229, 0.1);
                padding: 2px 8px;
                border-radius: 12px;
            }
            
            .med-details {
                margin-bottom: 12px;
            }
            
            .detail-row {
                display: flex;
                margin-bottom: 6px;
                font-size: 12px;
            }
            
            .detail-label {
                color: var(--gray-500);
                width: 70px;
                flex-shrink: 0;
            }
            
            .detail-value {
                color: var(--gray-700);
                flex: 1;
            }
            
            .med-reminder {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px;
                background: var(--gray-50);
                border-radius: var(--radius-md);
                font-size: 11px;
                color: var(--gray-600);
            }
            
            .med-reminder i {
                color: var(--warning-color);
            }
            
            /* 警告列表样式 */
            .warning-list {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .warning-item {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px;
                background: rgba(245, 158, 11, 0.05);
                border-radius: var(--radius-md);
                border-left: 3px solid var(--warning-color);
                font-size: 12px;
                color: var(--gray-700);
            }
            
            .warning-item i {
                color: var(--warning-color);
                font-size: 14px;
            }
            
            /* 复查时间线样式 */
            .followup-timeline {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }
            
            .followup-item {
                display: flex;
                gap: 16px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .followup-item:hover {
                transform: translateX(2px);
            }
            
            .followup-date {
                text-align: center;
                min-width: 50px;
                flex-shrink: 0;
            }
            
            .date-month {
                font-size: 11px;
                color: var(--gray-500);
                margin-bottom: 2px;
            }
            
            .date-day {
                font-size: 20px;
                font-weight: 700;
                color: var(--gray-900);
            }
            
            .followup-content {
                flex: 1;
                padding: 12px;
                background: var(--gray-50);
                border-radius: var(--radius-lg);
                border: 1px solid var(--gray-200);
            }
            
            .followup-item.completed .followup-content {
                background: rgba(16, 185, 129, 0.05);
                border-color: rgba(16, 185, 129, 0.2);
            }
            
            .followup-item.upcoming .followup-content {
                background: rgba(79, 70, 229, 0.05);
                border-color: rgba(79, 70, 229, 0.2);
            }
            
            .followup-title {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 4px;
            }
            
            .followup-description {
                font-size: 12px;
                color: var(--gray-600);
                margin-bottom: 8px;
            }
            
            .followup-status {
                font-size: 11px;
                font-weight: 500;
                color: var(--gray-500);
                margin-bottom: 8px;
            }
            
            .followup-btn {
                background: var(--primary-color);
                color: var(--white);
                border: none;
                border-radius: var(--radius-md);
                padding: 6px 12px;
                font-size: 11px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .followup-btn:hover {
                background: var(--primary-dark);
            }
            
            /* 执行统计样式 */
            .execution-stats {
                display: flex;
                justify-content: space-between;
                gap: 12px;
            }
            
            .execution-stats .stat-item {
                flex: 1;
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 16px 8px;
                background: var(--gray-50);
                border-radius: var(--radius-lg);
                border: 1px solid var(--gray-200);
            }
            
            .execution-stats .stat-icon {
                width: 36px;
                height: 36px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 16px;
                margin-bottom: 8px;
            }
            
            .execution-stats .stat-icon.good {
                background: linear-gradient(135deg, var(--secondary-color) 0%, #34D399 100%);
            }
            
            .execution-stats .stat-icon.warning {
                background: linear-gradient(135deg, var(--warning-color) 0%, #FBBF24 100%);
            }
            
            .execution-stats .stat-icon.danger {
                background: linear-gradient(135deg, var(--danger-color) 0%, #F87171 100%);
            }
            
            .execution-stats .stat-number {
                font-size: 18px;
                font-weight: 700;
                color: var(--gray-900);
                margin-bottom: 2px;
            }
            
            .execution-stats .stat-label {
                font-size: 11px;
                color: var(--gray-500);
                text-align: center;
            }
            
            /* 快速操作样式 */
            .quick-actions {
                display: flex;
                gap: 12px;
                margin-top: 24px;
            }
            
            .quick-btn {
                flex: 1;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 8px;
                padding: 16px 12px;
                border: none;
                border-radius: var(--radius-lg);
                cursor: pointer;
                transition: all 0.2s ease;
                text-decoration: none;
            }
            
            .quick-btn.primary {
                background: var(--primary-color);
                color: var(--white);
            }
            
            .quick-btn.primary:hover {
                background: var(--primary-dark);
                transform: translateY(-1px);
            }
            
            .quick-btn.secondary {
                background: var(--gray-100);
                color: var(--gray-700);
                border: 1px solid var(--gray-300);
            }
            
            .quick-btn.secondary:hover {
                background: var(--gray-200);
                transform: translateY(-1px);
            }
            
            .quick-btn i {
                font-size: 20px;
            }
            
            .quick-btn span {
                font-size: 12px;
                font-weight: 500;
            }
            
            /* 推荐组样式 */
            .recommendation-group {
                margin-bottom: 24px;
            }
            
            .recommendation-group h6 {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 12px;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            
            .daily-plan {
                margin-top: 24px;
            }
            
            .daily-plan h6 {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 12px;
            }
        `;
        document.head.appendChild(style);
    }
}

// 预约复查
function scheduleAppointment(date) {
    if (window.mobileApp) {
        window.mobileApp.showModal('预约复查', `
            <div class="appointment-detail">
                <h6>3个月复查预约</h6>
                <p class="text-muted mb-3">建议日期：${date}</p>
                
                <div class="form-group mb-3">
                    <label class="form-label">选择科室：</label>
                    <select class="form-select">
                        <option>内分泌科</option>
                        <option>心血管内科</option>
                        <option>体检中心</option>
                    </select>
                </div>
                
                <div class="form-group mb-3">
                    <label class="form-label">预约时间：</label>
                    <select class="form-select">
                        <option>上午 8:00-12:00</option>
                        <option>下午 14:00-18:00</option>
                    </select>
                </div>
                
                <button class="btn btn-primary w-100" onclick="confirmAppointment()">
                    确认预约
                </button>
            </div>
        `);
    }
}

// 确认预约
function confirmAppointment() {
    if (window.mobileApp) {
        window.mobileApp.showToast('预约成功！医院将在24小时内与您联系确认。', 'success');
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('mobileModal'));
        if (modal) {
            modal.hide();
        }
    }
}

// 查看进度
function viewProgress() {
    if (window.mobileApp) {
        window.mobileApp.showToast('查看详细进度', 'info');
    }
}

// 调整方案
function updatePlan() {
    if (window.mobileApp) {
        window.mobileApp.showToast('请联系健康管理师调整方案', 'info');
    }
}

// 咨询医生
function consultDoctor() {
    if (window.mobileApp) {
        // 调用主应用的咨询功能
        window.mobileApp.handleConsultation();
    }
}

// 全局变量
let healthPlanPage;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    healthPlanPage = new HealthPlanPage();
});

// 导出供其他模块使用
window.healthPlanPage = healthPlanPage;
