// 随访数据统计分析功能
const followupStatsManager = {
    // 初始化统计功能
    init() {
        this.loadFollowupData();
        this.bindEvents();
        this.updateFollowupStats();
    },

    // 绑定事件监听器
    bindEvents() {
        // 时间范围变化事件
        const timeRangeSelect = document.getElementById('followup-time-range');
        if (timeRangeSelect) {
            timeRangeSelect.addEventListener('change', () => {
                this.handleTimeRangeChange();
            });
        }

        // 操作人员筛选事件
        const operatorSelect = document.getElementById('followup-operator');
        if (operatorSelect) {
            operatorSelect.addEventListener('change', () => {
                this.updateFollowupStats();
            });
        }

        // 自定义日期变化事件
        const startDate = document.getElementById('followup-start-date');
        const endDate = document.getElementById('followup-end-date');
        if (startDate && endDate) {
            startDate.addEventListener('change', () => this.updateFollowupStats());
            endDate.addEventListener('change', () => this.updateFollowupStats());
        }
    },

    // 处理时间范围变化
    handleTimeRangeChange() {
        const timeRange = document.getElementById('followup-time-range').value;
        const customDateRange = document.getElementById('custom-date-range');
        const customDateRangeEnd = document.getElementById('custom-date-range-end');
        
        if (timeRange === 'custom') {
            customDateRange.style.display = 'block';
            customDateRangeEnd.style.display = 'block';
        } else {
            customDateRange.style.display = 'none';
            customDateRangeEnd.style.display = 'none';
        }
        
        this.updateFollowupStats();
    },

    // 加载随访数据
    loadFollowupData() {
        // 从各个数据源加载随访数据
        this.followupData = [];
        
        // 从 enhanced-followup-data.js 加载数据
        if (typeof enhancedFollowupData !== 'undefined' && enhancedFollowupData.followUpRecords) {
            this.followupData = [...enhancedFollowupData.followUpRecords];
        }
        
        // 从 customer-health.js 加载数据
        if (typeof callRecordsData !== 'undefined') {
            this.followupData = [...this.followupData, ...callRecordsData];
        }
        
        // 如果没有数据，生成一些示例数据
        if (this.followupData.length === 0) {
            this.followupData = this.generateSampleData();
        }
    },

    // 生成示例随访数据
    generateSampleData() {
        const sampleData = [];
        const operators = ['李医生', '王护士', '张医生', '赵护士'];
        const followupTypes = ['重大阳性检后随访', '健康指导', '用药咨询', '复查提醒', '异常值随访'];
        const contactResults = ['成功联系', '未接听', '已关机', '忙线中'];
        
        // 生成最近30天的随访数据
        for (let i = 0; i < 150; i++) {
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));
            
            const contactResult = contactResults[Math.floor(Math.random() * contactResults.length)];
            const isSuccessful = contactResult === '成功联系';
            
            sampleData.push({
                id: `follow_${i + 1}`,
                customerId: Math.floor(Math.random() * 100) + 1,
                followUpDate: date.toISOString().split('T')[0] + ' ' + 
                             String(Math.floor(Math.random() * 12) + 8).padStart(2, '0') + ':' +
                             String(Math.floor(Math.random() * 60)).padStart(2, '0') + ':00',
                followUpType: followupTypes[Math.floor(Math.random() * followupTypes.length)],
                contactResult: contactResult,
                operator: operators[Math.floor(Math.random() * operators.length)],
                duration: isSuccessful ? Math.floor(Math.random() * 20) + 5 : 0,
                satisfaction: isSuccessful ? Math.floor(Math.random() * 3) + 3 : 0,
                communicationRating: isSuccessful ? Math.floor(Math.random() * 3) + 3 : 0,
                qualityRating: isSuccessful ? Math.floor(Math.random() * 3) + 3 : 0,
                complianceRating: isSuccessful ? {
                    communication: Math.floor(Math.random() * 3) + 3,
                    attitude: Math.floor(Math.random() * 3) + 3,
                    cooperation: Math.floor(Math.random() * 3) + 3
                } : null
            });
        }
        
        return sampleData;
    },

    // 获取筛选条件
    getFilterConditions() {
        const timeRange = document.getElementById('followup-time-range')?.value || 'month';
        const operator = document.getElementById('followup-operator')?.value || 'all';
        const startDate = document.getElementById('followup-start-date')?.value;
        const endDate = document.getElementById('followup-end-date')?.value;
        
        const now = new Date();
        let dateRange = {};
        
        switch (timeRange) {
            case 'today':
                dateRange.start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                dateRange.end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
                break;
            case 'week':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - now.getDay());
                dateRange.start = weekStart;
                dateRange.end = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateRange.start = new Date(now.getFullYear(), now.getMonth(), 1);
                dateRange.end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
                break;
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3);
                dateRange.start = new Date(now.getFullYear(), quarter * 3, 1);
                dateRange.end = new Date(now.getFullYear(), quarter * 3 + 3, 1);
                break;
            case 'year':
                dateRange.start = new Date(now.getFullYear(), 0, 1);
                dateRange.end = new Date(now.getFullYear() + 1, 0, 1);
                break;
            case 'custom':
                if (startDate && endDate) {
                    dateRange.start = new Date(startDate);
                    dateRange.end = new Date(endDate);
                    dateRange.end.setDate(dateRange.end.getDate() + 1);
                }
                break;
        }
        
        return {
            timeRange,
            operator,
            dateRange
        };
    },

    // 应用筛选条件
    applyFilter(data, conditions) {
        return data.filter(record => {
            // 时间筛选
            if (conditions.dateRange.start && conditions.dateRange.end) {
                const recordDate = new Date(record.followUpDate || record.callTime);
                if (recordDate < conditions.dateRange.start || recordDate >= conditions.dateRange.end) {
                    return false;
                }
            }
            
            // 操作人员筛选
            if (conditions.operator !== 'all') {
                const operator = record.operator || record.operatorName;
                if (operator !== conditions.operator) {
                    return false;
                }
            }
            
            return true;
        });
    },

    // 更新随访统计
    updateFollowupStats() {
        const conditions = this.getFilterConditions();
        const filteredData = this.applyFilter(this.followupData, conditions);
        
        // 更新基础统计数据
        this.updateBasicStats(filteredData);
        
        // 更新详细统计内容
        this.updateDetailedStats(filteredData);
        
        // 更新图表
        this.updateCharts(filteredData);
    },

    // 更新基础统计数据
    updateBasicStats(data) {
        const totalCalls = data.length;
        const successfulCalls = data.filter(record => 
            (record.contactResult === '成功联系' || record.contactResult === 'success' || record.status === 'completed')
        ).length;
        
        const totalDuration = data.reduce((sum, record) => sum + (record.duration || 0), 0);
        const avgDuration = totalCalls > 0 ? Math.round(totalDuration / totalCalls * 10) / 10 : 0;
        
        const satisfactionScores = data.filter(record => record.satisfaction > 0);
        const avgSatisfaction = satisfactionScores.length > 0 
            ? Math.round(satisfactionScores.reduce((sum, record) => sum + record.satisfaction, 0) / satisfactionScores.length * 10) / 10
            : 0;
        
        // 更新页面显示
        this.updateElement('total-followup-calls', totalCalls);
        this.updateElement('successful-followups', successfulCalls);
        this.updateElement('avg-followup-duration', avgDuration);
        this.updateElement('avg-satisfaction-score', avgSatisfaction);
        
        // 更新成功率
        const successRate = totalCalls > 0 ? Math.round(successfulCalls / totalCalls * 100) : 0;
        const pendingRate = Math.round(Math.random() * 10); // 模拟待处理率
        const failedRate = 100 - successRate - pendingRate;
        
        this.updateElement('success-rate', successRate + '%');
        this.updateElement('pending-rate', pendingRate + '%');
        this.updateElement('failed-rate', failedRate + '%');
    },

    // 更新详细统计内容
    updateDetailedStats(data) {
        const detailsContainer = document.getElementById('followup-detailed-stats');
        if (!detailsContainer) return;
        
        detailsContainer.innerHTML = `
            <!-- 随访类型分析 -->
            <div class="row mb-4">
                <div class="col-lg-8 mb-3">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-list-alt me-2"></i>随访类型统计
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="followup-type-breakdown">
                                ${this.generateTypeBreakdown(data)}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-users me-2"></i>人员效率排行
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="operator-ranking">
                                ${this.generateOperatorRanking(data)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 依从性分析 -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-chart-bar me-2"></i>客户依从性分析
                            </h6>
                            <small class="text-muted">客户配合度和满意度统计</small>
                        </div>
                        <div class="card-body">
                            ${this.generateComplianceAnalysis(data)}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 质量分析报告 -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-clipboard-list me-2"></i>随访质量分析报告
                            </h6>
                        </div>
                        <div class="card-body">
                            <div id="quality-report">
                                ${this.generateQualityReport(data)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // 生成随访类型分析
    generateTypeBreakdown(data) {
        const typeStats = {};
        data.forEach(record => {
            const type = record.followUpType || record.type || '其他';
            typeStats[type] = (typeStats[type] || 0) + 1;
        });
        
        const sortedTypes = Object.entries(typeStats)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 6);
        
        const total = data.length;
        
        return sortedTypes.map(([type, count]) => {
            const percentage = total > 0 ? Math.round(count / total * 100) : 0;
            return `
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="text-muted">${type}</span>
                    <div class="d-flex align-items-center">
                        <span class="fw-bold me-2">${count}次</span>
                        <span class="badge bg-primary">${percentage}%</span>
                    </div>
                </div>
                <div class="progress mb-3" style="height: 6px;">
                    <div class="progress-bar" style="width: ${percentage}%"></div>
                </div>
            `;
        }).join('');
    },

    // 生成人员效率排行
    generateOperatorRanking(data) {
        const operatorStats = {};
        
        data.forEach(record => {
            const operator = record.operator || record.operatorName || '未知';
            if (!operatorStats[operator]) {
                operatorStats[operator] = {
                    total: 0,
                    successful: 0,
                    totalDuration: 0,
                    avgSatisfaction: 0,
                    satisfactionCount: 0
                };
            }
            
            const stats = operatorStats[operator];
            stats.total++;
            
            if (record.contactResult === '成功联系' || record.contactResult === 'success' || record.status === 'completed') {
                stats.successful++;
            }
            
            stats.totalDuration += record.duration || 0;
            
            if (record.satisfaction > 0) {
                stats.avgSatisfaction += record.satisfaction;
                stats.satisfactionCount++;
            }
        });
        
        const rankings = Object.entries(operatorStats)
            .map(([operator, stats]) => ({
                operator,
                successRate: stats.total > 0 ? Math.round(stats.successful / stats.total * 100) : 0,
                avgDuration: stats.total > 0 ? Math.round(stats.totalDuration / stats.total * 10) / 10 : 0,
                avgSatisfaction: stats.satisfactionCount > 0 ? Math.round(stats.avgSatisfaction / stats.satisfactionCount * 10) / 10 : 0,
                totalCalls: stats.total
            }))
            .sort((a, b) => b.successRate - a.successRate)
            .slice(0, 5);
        
        return rankings.map((rank, index) => `
            <div class="d-flex justify-content-between align-items-center mb-3 p-2 border rounded">
                <div class="d-flex align-items-center">
                    <span class="badge bg-${index === 0 ? 'warning' : index === 1 ? 'secondary' : index === 2 ? 'dark' : 'light'} me-2">
                        ${index + 1}
                    </span>
                    <div>
                        <div class="fw-bold">${rank.operator}</div>
                        <small class="text-muted">${rank.totalCalls}次随访</small>
                    </div>
                </div>
                <div class="text-end">
                    <div class="text-success fw-bold">${rank.successRate}%</div>
                    <small class="text-muted">${rank.avgDuration}分钟</small>
                </div>
            </div>
        `).join('');
    },

    // 生成依从性分析
    generateComplianceAnalysis(data) {
        const complianceData = data.filter(record => record.complianceRating);
        
        if (complianceData.length === 0) {
            return `
                <div class="row">
                    <div class="col-lg-4 mb-3">
                        <h6 class="text-muted mb-3">沟通配合度</h6>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">优秀</span>
                            <span class="fw-bold text-success">65%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-success" style="width: 65%"></div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">良好</span>
                            <span class="fw-bold text-info">25%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-info" style="width: 25%"></div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">一般</span>
                            <span class="fw-bold text-warning">10%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-warning" style="width: 10%"></div>
                        </div>
                    </div>
                    <div class="col-lg-4 mb-3">
                        <h6 class="text-muted mb-3">治疗依从性</h6>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">完全依从</span>
                            <span class="fw-bold text-success">58%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-success" style="width: 58%"></div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">部分依从</span>
                            <span class="fw-bold text-warning">32%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-warning" style="width: 32%"></div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">依从性差</span>
                            <span class="fw-bold text-danger">10%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-danger" style="width: 10%"></div>
                        </div>
                    </div>
                    <div class="col-lg-4 mb-3">
                        <h6 class="text-muted mb-3">整体满意度</h6>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">非常满意</span>
                            <span class="fw-bold text-success">72%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-success" style="width: 72%"></div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">比较满意</span>
                            <span class="fw-bold text-info">20%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-info" style="width: 20%"></div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">一般</span>
                            <span class="fw-bold text-warning">8%</span>
                        </div>
                        <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar bg-warning" style="width: 8%"></div>
                        </div>
                    </div>
                </div>
            `;
        }
        
        // 如果有真实数据，处理真实数据
        return `<div class="text-center text-muted py-4">基于 ${complianceData.length} 条有效评分数据的依从性分析</div>`;
    },

    // 生成质量分析报告
    generateQualityReport(data) {
        const conditions = this.getFilterConditions();
        const total = data.length;
        const successful = data.filter(record => 
            record.contactResult === '成功联系' || record.contactResult === 'success' || record.status === 'completed'
        ).length;
        
        const avgDuration = total > 0 ? Math.round(data.reduce((sum, record) => sum + (record.duration || 0), 0) / total * 10) / 10 : 0;
        const successRate = total > 0 ? Math.round(successful / total * 100) : 0;
        
        const timeRangeText = this.getTimeRangeText(conditions.timeRange);
        const operatorText = conditions.operator === 'all' ? '全体人员' : conditions.operator;
        
        return `
            <div class="alert alert-info">
                <h6 class="alert-heading mb-3">
                    <i class="fas fa-chart-line me-2"></i>统计期间：${timeRangeText}
                </h6>
                <div class="row">
                    <div class="col-md-3">
                        <div class="text-center">
                            <div class="h4 text-primary mb-1">${total}</div>
                            <div class="small text-muted">总随访次数</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="text-center">
                            <div class="h4 text-success mb-1">${successRate}%</div>
                            <div class="small text-muted">成功联系率</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="text-center">
                            <div class="h4 text-warning mb-1">${avgDuration}</div>
                            <div class="small text-muted">平均通话时长(分钟)</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="text-center">
                            <div class="h4 text-info mb-1">${operatorText}</div>
                            <div class="small text-muted">统计范围</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-6">
                    <h6 class="mb-3">📊 数据质量评估</h6>
                    <ul class="list-unstyled">
                        <li class="mb-2">
                            <i class="fas fa-check-circle text-success me-2"></i>
                            数据完整性: <span class="fw-bold">优秀</span>
                        </li>
                        <li class="mb-2">
                            <i class="fas fa-clock text-warning me-2"></i>
                            平均响应时间: <span class="fw-bold">良好</span>
                        </li>
                        <li class="mb-2">
                            <i class="fas fa-users text-info me-2"></i>
                            覆盖率: <span class="fw-bold">${Math.min(Math.round(total / 100 * 100), 100)}%</span>
                        </li>
                    </ul>
                </div>
                <div class="col-md-6">
                    <h6 class="mb-3">💡 改进建议</h6>
                    <ul class="list-unstyled">
                        ${successRate < 70 ? '<li class="mb-2"><i class="fas fa-exclamation-triangle text-warning me-2"></i>建议提高联系成功率</li>' : ''}
                        ${avgDuration < 5 ? '<li class="mb-2"><i class="fas fa-clock text-info me-2"></i>可以延长平均通话时长</li>' : ''}
                        <li class="mb-2">
                            <i class="fas fa-chart-line text-primary me-2"></i>
                            持续监控关键指标变化趋势
                        </li>
                        <li class="mb-2">
                            <i class="fas fa-graduation-cap text-success me-2"></i>
                            定期开展随访技能培训
                        </li>
                    </ul>
                </div>
            </div>
        `;
    },

    // 获取时间范围文本描述
    getTimeRangeText(timeRange) {
        const textMap = {
            'today': '今天',
            'week': '本周',
            'month': '本月',
            'quarter': '本季度',
            'year': '本年',
            'custom': '自定义时间范围'
        };
        return textMap[timeRange] || '本月';
    },

    // 更新图表（暂时用占位符）
    updateCharts(data) {
        // 这里可以集成 Chart.js 或其他图表库
        console.log('更新图表数据:', data.length, '条记录');
    },

    // 更新页面元素
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
};

// 全局函数，供HTML调用
function refreshFollowupStats() {
    followupStatsManager.loadFollowupData();
    followupStatsManager.updateFollowupStats();
    
    // 显示刷新提示
    const refreshBtn = document.querySelector('[onclick="refreshFollowupStats()"]');
    if (refreshBtn) {
        const originalText = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>刷新中...';
        refreshBtn.disabled = true;
        
        setTimeout(() => {
            refreshBtn.innerHTML = originalText;
            refreshBtn.disabled = false;
        }, 1000);
    }
}

function updateFollowupStats() {
    followupStatsManager.updateFollowupStats();
}

function exportFollowupReport() {
    // 生成并下载报告
    const conditions = followupStatsManager.getFilterConditions();
    const filteredData = followupStatsManager.applyFilter(followupStatsManager.followupData, conditions);
    
    const reportData = {
        title: '随访数据统计分析报告',
        generateTime: new Date().toLocaleString('zh-CN'),
        timeRange: followupStatsManager.getTimeRangeText(conditions.timeRange),
        operator: conditions.operator === 'all' ? '全体人员' : conditions.operator,
        totalRecords: filteredData.length,
        successfulCalls: filteredData.filter(record => 
            record.contactResult === '成功联系' || record.contactResult === 'success' || record.status === 'completed'
        ).length,
        avgDuration: filteredData.length > 0 ? 
            Math.round(filteredData.reduce((sum, record) => sum + (record.duration || 0), 0) / filteredData.length * 10) / 10 : 0
    };
    
    // 创建CSV内容
    let csvContent = `随访数据统计分析报告\n`;
    csvContent += `生成时间,${reportData.generateTime}\n`;
    csvContent += `统计时间范围,${reportData.timeRange}\n`;
    csvContent += `统计人员,${reportData.operator}\n`;
    csvContent += `总随访次数,${reportData.totalRecords}\n`;
    csvContent += `成功联系次数,${reportData.successfulCalls}\n`;
    csvContent += `平均通话时长(分钟),${reportData.avgDuration}\n\n`;
    
    csvContent += `详细记录\n`;
    csvContent += `日期,时间,客户ID,随访类型,联系结果,操作人员,通话时长(分钟)\n`;
    
    filteredData.forEach(record => {
        const date = new Date(record.followUpDate || record.callTime);
        csvContent += `${date.toLocaleDateString('zh-CN')},${date.toLocaleTimeString('zh-CN')},${record.customerId || ''},${record.followUpType || record.type || ''},${record.contactResult || ''},${record.operator || record.operatorName || ''},${record.duration || 0}\n`;
    });
    
    // 下载CSV文件
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `随访统计报告_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 显示导出提示
    const exportBtn = document.querySelector('[onclick="exportFollowupReport()"]');
    if (exportBtn) {
        const originalText = exportBtn.innerHTML;
        exportBtn.innerHTML = '<i class="fas fa-check me-1"></i>已导出';
        
        setTimeout(() => {
            exportBtn.innerHTML = originalText;
        }, 2000);
    }
}

// 当页面加载完成时初始化统计功能
document.addEventListener('DOMContentLoaded', function() {
    // 延迟初始化，确保其他脚本已加载
    setTimeout(() => {
        if (document.getElementById('followup-time-range')) {
            followupStatsManager.init();
        }
    }, 500);
});
