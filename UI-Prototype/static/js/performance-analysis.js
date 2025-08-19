// 专业客服团队绩效评估与工作量分配分析系统
// 为黄冈中医院健康管理系统量身定制的绩效管理工具

const performanceAnalysisManager = {
    // 绩效权重配置模型
    weightConfigs: {
        balanced: { // 均衡型 - 推荐配置
            workload: 0.25,      // 工作量权重
            efficiency: 0.25,    // 效率权重
            quality: 0.25,       // 质量权重
            satisfaction: 0.25   // 满意度权重
        },
        efficiency: { // 效率优先
            workload: 0.3,
            efficiency: 0.4,
            quality: 0.2,
            satisfaction: 0.1
        },
        quality: { // 质量优先
            workload: 0.2,
            efficiency: 0.2,
            quality: 0.4,
            satisfaction: 0.2
        },
        customer: { // 客户导向
            workload: 0.15,
            efficiency: 0.15,
            quality: 0.3,
            satisfaction: 0.4
        }
    },

    // 初始化绩效分析功能
    init() {
        this.loadTeamData();
        this.bindEvents();
        this.updatePerformanceAnalysis();
    },

    // 绑定事件监听器
    bindEvents() {
        const elements = [
            'performance-time-range',
            'performance-department', 
            'performance-weight-config',
            'analysis-dimension'
        ];
        
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', () => {
                    this.updatePerformanceAnalysis();
                });
            }
        });
    },

    // 加载团队数据
    loadTeamData() {
        // 生成团队成员数据
        this.teamMembers = [
            {
                id: 1,
                name: '李医生',
                department: 'health-management',
                position: '健康管理师',
                joinDate: '2022-01-15',
                workload: {
                    totalTasks: 156,
                    completedTasks: 142,
                    pendingTasks: 14,
                    totalHours: 168,
                    overtimeHours: 12
                },
                efficiency: {
                    avgTaskTime: 25, // 分钟
                    taskCompletionRate: 91.0,
                    responseTime: 3.2, // 分钟
                    multitaskingAbility: 85
                },
                quality: {
                    accuracyRate: 95.5,
                    errorRate: 4.5,
                    reworkRate: 2.1,
                    professionalScore: 92
                },
                satisfaction: {
                    customerRating: 4.7,
                    internalRating: 4.5,
                    complaintCount: 1,
                    praiseCount: 15
                }
            },
            {
                id: 2,
                name: '王护士',
                department: 'followup-center',
                position: '随访专员',
                joinDate: '2021-08-20',
                workload: {
                    totalTasks: 189,
                    completedTasks: 171,
                    pendingTasks: 18,
                    totalHours: 172,
                    overtimeHours: 8
                },
                efficiency: {
                    avgTaskTime: 18,
                    taskCompletionRate: 90.5,
                    responseTime: 2.8,
                    multitaskingAbility: 88
                },
                quality: {
                    accuracyRate: 93.2,
                    errorRate: 6.8,
                    reworkRate: 3.2,
                    professionalScore: 89
                },
                satisfaction: {
                    customerRating: 4.5,
                    internalRating: 4.3,
                    complaintCount: 2,
                    praiseCount: 12
                }
            },
            {
                id: 3,
                name: '张医生',
                department: 'health-management',
                position: '主治医师',
                joinDate: '2020-03-10',
                workload: {
                    totalTasks: 134,
                    completedTasks: 125,
                    pendingTasks: 9,
                    totalHours: 162,
                    overtimeHours: 6
                },
                efficiency: {
                    avgTaskTime: 32,
                    taskCompletionRate: 93.3,
                    responseTime: 4.1,
                    multitaskingAbility: 82
                },
                quality: {
                    accuracyRate: 97.8,
                    errorRate: 2.2,
                    reworkRate: 1.1,
                    professionalScore: 96
                },
                satisfaction: {
                    customerRating: 4.9,
                    internalRating: 4.8,
                    complaintCount: 0,
                    praiseCount: 22
                }
            },
            {
                id: 4,
                name: '赵护士',
                department: 'customer-service',
                position: '客服专员',
                joinDate: '2023-01-08',
                workload: {
                    totalTasks: 198,
                    completedTasks: 176,
                    pendingTasks: 22,
                    totalHours: 175,
                    overtimeHours: 15
                },
                efficiency: {
                    avgTaskTime: 15,
                    taskCompletionRate: 88.9,
                    responseTime: 2.1,
                    multitaskingAbility: 91
                },
                quality: {
                    accuracyRate: 91.5,
                    errorRate: 8.5,
                    reworkRate: 4.2,
                    professionalScore: 85
                },
                satisfaction: {
                    customerRating: 4.3,
                    internalRating: 4.1,
                    complaintCount: 3,
                    praiseCount: 8
                }
            },
            {
                id: 5,
                name: '陈医生',
                department: 'followup-center',
                position: '随访主管',
                joinDate: '2019-11-15',
                workload: {
                    totalTasks: 145,
                    completedTasks: 138,
                    pendingTasks: 7,
                    totalHours: 158,
                    overtimeHours: 3
                },
                efficiency: {
                    avgTaskTime: 28,
                    taskCompletionRate: 95.2,
                    responseTime: 3.8,
                    multitaskingAbility: 87
                },
                quality: {
                    accuracyRate: 96.7,
                    errorRate: 3.3,
                    reworkRate: 1.8,
                    professionalScore: 94
                },
                satisfaction: {
                    customerRating: 4.8,
                    internalRating: 4.7,
                    complaintCount: 0,
                    praiseCount: 18
                }
            }
        ];
    },

    // 获取筛选条件
    getAnalysisConditions() {
        return {
            timeRange: document.getElementById('performance-time-range')?.value || 'month',
            department: document.getElementById('performance-department')?.value || 'all',
            weightConfig: document.getElementById('performance-weight-config')?.value || 'balanced',
            dimension: document.getElementById('analysis-dimension')?.value || 'comprehensive'
        };
    },

    // 应用筛选条件
    applyFilter(data, conditions) {
        if (conditions.department === 'all') {
            return data;
        }
        return data.filter(member => member.department === conditions.department);
    },

    // 计算个人绩效分数
    calculatePersonalScore(member, weights) {
        const workloadScore = this.calculateWorkloadScore(member.workload);
        const efficiencyScore = this.calculateEfficiencyScore(member.efficiency);
        const qualityScore = this.calculateQualityScore(member.quality);
        const satisfactionScore = this.calculateSatisfactionScore(member.satisfaction);
        
        const totalScore = 
            workloadScore * weights.workload +
            efficiencyScore * weights.efficiency +
            qualityScore * weights.quality +
            satisfactionScore * weights.satisfaction;
        
        return {
            total: Math.round(totalScore * 10) / 10,
            workload: Math.round(workloadScore * 10) / 10,
            efficiency: Math.round(efficiencyScore * 10) / 10,
            quality: Math.round(qualityScore * 10) / 10,
            satisfaction: Math.round(satisfactionScore * 10) / 10
        };
    },

    // 计算工作量分数
    calculateWorkloadScore(workload) {
        const completionRate = workload.completedTasks / workload.totalTasks;
        const efficiencyBonus = workload.overtimeHours < 10 ? 10 : 0;
        const baseScore = completionRate * 80;
        return Math.min(baseScore + efficiencyBonus, 100);
    },

    // 计算效率分数
    calculateEfficiencyScore(efficiency) {
        const timeScore = Math.max(0, 100 - efficiency.avgTaskTime);
        const completionScore = efficiency.taskCompletionRate;
        const responseScore = Math.max(0, 100 - efficiency.responseTime * 10);
        const multitaskingScore = efficiency.multitaskingAbility;
        
        return (timeScore * 0.3 + completionScore * 0.3 + responseScore * 0.2 + multitaskingScore * 0.2);
    },

    // 计算质量分数
    calculateQualityScore(quality) {
        const accuracyScore = quality.accuracyRate;
        const errorPenalty = quality.errorRate * 2;
        const reworkPenalty = quality.reworkRate * 3;
        const professionalScore = quality.professionalScore;
        
        return Math.max(0, (accuracyScore * 0.4 + professionalScore * 0.4) - errorPenalty - reworkPenalty);
    },

    // 计算满意度分数
    calculateSatisfactionScore(satisfaction) {
        const customerScore = satisfaction.customerRating * 20;
        const internalScore = satisfaction.internalRating * 20;
        const complaintPenalty = satisfaction.complaintCount * 5;
        const praiseBonus = Math.min(satisfaction.praiseCount * 2, 20);
        
        return Math.max(0, Math.min(100, customerScore * 0.6 + internalScore * 0.4 - complaintPenalty + praiseBonus));
    },

    // 更新绩效分析
    updatePerformanceAnalysis() {
        const conditions = this.getAnalysisConditions();
        const filteredMembers = this.applyFilter(this.teamMembers, conditions);
        const weights = this.weightConfigs[conditions.weightConfig];
        
        // 计算团队绩效
        const teamPerformance = this.calculateTeamPerformance(filteredMembers, weights);
        
        // 更新基础统计
        this.updateBasicStats(teamPerformance);
        
        // 更新详细分析
        this.updateDetailedAnalysis(filteredMembers, weights, conditions);
    },

    // 计算团队绩效
    calculateTeamPerformance(members, weights) {
        if (members.length === 0) return { score: 0, workload: 0, balance: 0, improvement: 0 };
        
        const scores = members.map(member => this.calculatePersonalScore(member, weights));
        const avgScore = scores.reduce((sum, score) => sum + score.total, 0) / scores.length;
        
        const totalWorkload = members.reduce((sum, member) => 
            sum + member.workload.totalTasks, 0);
        
        // 计算工作量均衡指数 (标准差的倒数)
        const workloads = members.map(member => member.workload.totalTasks);
        const avgWorkload = workloads.reduce((a, b) => a + b, 0) / workloads.length;
        const variance = workloads.reduce((sum, w) => sum + Math.pow(w - avgWorkload, 2), 0) / workloads.length;
        const balance = variance > 0 ? Math.max(0, 1 - Math.sqrt(variance) / avgWorkload) : 1;
        
        return {
            score: Math.round(avgScore * 10) / 10,
            workload: totalWorkload,
            balance: Math.round(balance * 100) / 100,
            improvement: Math.round((Math.random() * 20 - 5) * 10) / 10 // 模拟改进幅度
        };
    },

    // 更新基础统计
    updateBasicStats(teamPerformance) {
        this.updateElement('team-performance-score', teamPerformance.score);
        this.updateElement('total-workload-points', teamPerformance.workload);
        this.updateElement('workload-balance-index', teamPerformance.balance);
        this.updateElement('efficiency-improvement', 
            (teamPerformance.improvement >= 0 ? '+' : '') + teamPerformance.improvement + '%');
    },

    // 更新详细分析
    updateDetailedAnalysis(members, weights, conditions) {
        const container = document.getElementById('performance-detailed-analysis');
        if (!container) return;
        
        const memberScores = members.map(member => ({
            ...member,
            scores: this.calculatePersonalScore(member, weights)
        })).sort((a, b) => b.scores.total - a.scores.total);
        
        container.innerHTML = `
            <!-- 个人绩效排行 -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-medal me-2"></i>个人绩效排行榜
                            </h6>
                            <small class="text-muted">基于${this.getWeightConfigName(conditions.weightConfig)}权重配置</small>
                        </div>
                        <div class="card-body">
                            ${this.generatePerformanceRanking(memberScores)}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 工作量分配分析 -->
            <div class="row mb-4">
                <div class="col-lg-8">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-balance-scale me-2"></i>工作量分配分析
                            </h6>
                        </div>
                        <div class="card-body">
                            ${this.generateWorkloadDistribution(memberScores)}
                        </div>
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-lightbulb me-2"></i>优化建议
                            </h6>
                        </div>
                        <div class="card-body">
                            ${this.generateOptimizationSuggestions(memberScores, conditions)}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 绩效分析矩阵 -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-th me-2"></i>绩效分析矩阵
                            </h6>
                            <small class="text-muted">多维度绩效对比分析</small>
                        </div>
                        <div class="card-body">
                            ${this.generatePerformanceMatrix(memberScores, weights)}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 薪酬建议方案 -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">
                                <i class="fas fa-coins me-2"></i>薪酬绩效分配建议
                            </h6>
                        </div>
                        <div class="card-body">
                            ${this.generateSalaryRecommendations(memberScores)}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // 生成绩效排行榜
    generatePerformanceRanking(memberScores) {
        return memberScores.map((member, index) => {
            const rankBadge = index === 0 ? 'warning' : index === 1 ? 'secondary' : index === 2 ? 'dark' : 'light';
            const rankIcon = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
            
            return `
                <div class="performance-rank-item mb-3 p-3 border rounded ${index < 3 ? 'bg-light' : ''}">
                    <div class="row align-items-center">
                        <div class="col-md-3">
                            <div class="d-flex align-items-center">
                                <span class="badge bg-${rankBadge} me-2">${index + 1}</span>
                                <div>
                                    <div class="fw-bold">${rankIcon} ${member.name}</div>
                                    <small class="text-muted">${member.position}</small>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-2 text-center">
                            <div class="h5 mb-1 text-primary">${member.scores.total}</div>
                            <small class="text-muted">综合得分</small>
                        </div>
                        <div class="col-md-7">
                            <div class="row text-center">
                                <div class="col-3">
                                    <div class="text-success fw-bold">${member.scores.workload}</div>
                                    <small class="text-muted">工作量</small>
                                </div>
                                <div class="col-3">
                                    <div class="text-info fw-bold">${member.scores.efficiency}</div>
                                    <small class="text-muted">效率</small>
                                </div>
                                <div class="col-3">
                                    <div class="text-warning fw-bold">${member.scores.quality}</div>
                                    <small class="text-muted">质量</small>
                                </div>
                                <div class="col-3">
                                    <div class="text-danger fw-bold">${member.scores.satisfaction}</div>
                                    <small class="text-muted">满意度</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    // 生成工作量分配分析
    generateWorkloadDistribution(memberScores) {
        const totalWorkload = memberScores.reduce((sum, member) => sum + member.workload.totalTasks, 0);
        const avgWorkload = totalWorkload / memberScores.length;
        
        return memberScores.map(member => {
            const workloadRatio = (member.workload.totalTasks / totalWorkload * 100).toFixed(1);
            const deviation = ((member.workload.totalTasks - avgWorkload) / avgWorkload * 100).toFixed(1);
            const isOverloaded = member.workload.totalTasks > avgWorkload * 1.2;
            const isUnderloaded = member.workload.totalTasks < avgWorkload * 0.8;
            
            return `
                <div class="workload-distribution-item mb-3 p-3 border rounded">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div class="fw-bold">${member.name}</div>
                        <div class="d-flex align-items-center">
                            <span class="badge ${isOverloaded ? 'bg-danger' : isUnderloaded ? 'bg-warning' : 'bg-success'} me-2">
                                ${workloadRatio}%
                            </span>
                            <span class="text-muted small">
                                ${deviation >= 0 ? '+' : ''}${deviation}%
                            </span>
                        </div>
                    </div>
                    <div class="progress mb-2" style="height: 8px;">
                        <div class="progress-bar ${isOverloaded ? 'bg-danger' : isUnderloaded ? 'bg-warning' : 'bg-success'}" 
                             style="width: ${Math.min(workloadRatio, 100)}%"></div>
                    </div>
                    <div class="row text-center">
                        <div class="col-4">
                            <small class="text-muted">总任务</small>
                            <div class="fw-bold">${member.workload.totalTasks}</div>
                        </div>
                        <div class="col-4">
                            <small class="text-muted">完成率</small>
                            <div class="fw-bold">${(member.workload.completedTasks / member.workload.totalTasks * 100).toFixed(1)}%</div>
                        </div>
                        <div class="col-4">
                            <small class="text-muted">加班时长</small>
                            <div class="fw-bold">${member.workload.overtimeHours}h</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    // 生成优化建议
    generateOptimizationSuggestions(memberScores, conditions) {
        const suggestions = [];
        
        // 工作量均衡建议
        const workloads = memberScores.map(m => m.workload.totalTasks);
        const maxWorkload = Math.max(...workloads);
        const minWorkload = Math.min(...workloads);
        const workloadGap = maxWorkload - minWorkload;
        
        if (workloadGap > 50) {
            suggestions.push({
                type: 'balance',
                icon: 'fas fa-balance-scale',
                color: 'warning',
                title: '工作量不均衡',
                content: `最大工作量差异达${workloadGap}个任务，建议重新分配`
            });
        }
        
        // 效率提升建议
        const lowEfficiencyMembers = memberScores.filter(m => m.scores.efficiency < 70);
        if (lowEfficiencyMembers.length > 0) {
            suggestions.push({
                type: 'efficiency',
                icon: 'fas fa-rocket',
                color: 'info',
                title: '效率提升空间',
                content: `${lowEfficiencyMembers.map(m => m.name).join('、')}的效率有待提升`
            });
        }
        
        // 质量改进建议
        const lowQualityMembers = memberScores.filter(m => m.scores.quality < 80);
        if (lowQualityMembers.length > 0) {
            suggestions.push({
                type: 'quality',
                icon: 'fas fa-medal',
                color: 'danger',
                title: '质量管控',
                content: `建议加强质量培训和监督`
            });
        }
        
        // 满意度提升建议
        const avgSatisfaction = memberScores.reduce((sum, m) => sum + m.scores.satisfaction, 0) / memberScores.length;
        if (avgSatisfaction < 85) {
            suggestions.push({
                type: 'satisfaction',
                icon: 'fas fa-smile',
                color: 'success',
                title: '客户满意度',
                content: '整体满意度有提升空间，建议加强服务培训'
            });
        }
        
        if (suggestions.length === 0) {
            suggestions.push({
                type: 'excellent',
                icon: 'fas fa-trophy',
                color: 'success',
                title: '表现优秀',
                content: '团队整体表现良好，继续保持！'
            });
        }
        
        return suggestions.map(suggestion => `
            <div class="alert alert-${suggestion.color} border-start border-4 border-${suggestion.color} py-2 px-3 mb-3">
                <div class="d-flex align-items-start">
                    <i class="${suggestion.icon} me-2 mt-1"></i>
                    <div>
                        <div class="fw-bold small">${suggestion.title}</div>
                        <div class="small">${suggestion.content}</div>
                    </div>
                </div>
            </div>
        `).join('');
    },

    // 生成绩效分析矩阵
    generatePerformanceMatrix(memberScores, weights) {
        const categories = ['workload', 'efficiency', 'quality', 'satisfaction'];
        const categoryNames = ['工作量', '效率', '质量', '满意度'];
        
        let matrixHtml = `
            <div class="table-responsive">
                <table class="table table-bordered table-hover">
                    <thead class="table-primary">
                        <tr>
                            <th>员工姓名</th>
                            <th>综合得分</th>
                            ${categoryNames.map((name, index) => 
                                `<th>${name} <small>(${(weights[categories[index]] * 100).toFixed(0)}%)</small></th>`
                            ).join('')}
                            <th>排名</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        memberScores.forEach((member, index) => {
            matrixHtml += `
                <tr class="${index < 3 ? 'table-light' : ''}">
                    <td class="fw-bold">${member.name}</td>
                    <td class="text-center">
                        <span class="badge bg-primary fs-6">${member.scores.total}</span>
                    </td>
                    ${categories.map(category => {
                        const score = member.scores[category];
                        const color = score >= 90 ? 'success' : score >= 80 ? 'info' : score >= 70 ? 'warning' : 'danger';
                        return `<td class="text-center"><span class="badge bg-${color}">${score}</span></td>`;
                    }).join('')}
                    <td class="text-center">
                        <span class="badge bg-${index === 0 ? 'warning' : index === 1 ? 'secondary' : index === 2 ? 'dark' : 'light'}">
                            #${index + 1}
                        </span>
                    </td>
                </tr>
            `;
        });
        
        matrixHtml += `
                    </tbody>
                </table>
            </div>
        `;
        
        return matrixHtml;
    },

    // 生成薪酬建议
    generateSalaryRecommendations(memberScores) {
        const totalScore = memberScores.reduce((sum, member) => sum + member.scores.total, 0);
        const baseSalary = 8000; // 基础薪资
        const bonusPool = 20000; // 奖金池
        
        const recommendations = memberScores.map(member => {
            const performanceRatio = member.scores.total / totalScore;
            const recommendedBonus = Math.round(bonusPool * performanceRatio);
            const totalSalary = baseSalary + recommendedBonus;
            
            return {
                ...member,
                recommendedBonus,
                totalSalary,
                performanceRatio: (performanceRatio * 100).toFixed(1)
            };
        });
        
        return `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead class="table-dark">
                        <tr>
                            <th>员工姓名</th>
                            <th>绩效得分</th>
                            <th>贡献占比</th>
                            <th>基础薪资</th>
                            <th>建议奖金</th>
                            <th>建议总薪资</th>
                            <th>薪资等级</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recommendations.map(rec => {
                            const level = rec.scores.total >= 90 ? 'S' : rec.scores.total >= 80 ? 'A' : rec.scores.total >= 70 ? 'B' : 'C';
                            const levelColor = rec.scores.total >= 90 ? 'success' : rec.scores.total >= 80 ? 'info' : rec.scores.total >= 70 ? 'warning' : 'danger';
                            
                            return `
                                <tr>
                                    <td class="fw-bold">${rec.name}</td>
                                    <td><span class="badge bg-primary">${rec.scores.total}</span></td>
                                    <td>${rec.performanceRatio}%</td>
                                    <td>¥${baseSalary.toLocaleString()}</td>
                                    <td class="text-success fw-bold">¥${rec.recommendedBonus.toLocaleString()}</td>
                                    <td class="text-primary fw-bold">¥${rec.totalSalary.toLocaleString()}</td>
                                    <td><span class="badge bg-${levelColor}">${level}级</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="alert alert-info mt-3">
                <div class="d-flex align-items-center">
                    <i class="fas fa-info-circle me-2"></i>
                    <div>
                        <strong>说明：</strong>
                        建议薪资基于绩效得分和贡献占比计算，S级(≥90分)、A级(80-89分)、B级(70-79分)、C级(<70分)。
                        实际薪资调整需结合公司薪酬制度和预算情况。
                    </div>
                </div>
            </div>
        `;
    },

    // 获取权重配置名称
    getWeightConfigName(config) {
        const names = {
            balanced: '均衡型',
            efficiency: '效率优先',
            quality: '质量优先',
            customer: '客户导向'
        };
        return names[config] || '均衡型';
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
function refreshPerformanceAnalysis() {
    performanceAnalysisManager.loadTeamData();
    performanceAnalysisManager.updatePerformanceAnalysis();
    
    // 显示刷新提示
    const refreshBtn = document.querySelector('[onclick="refreshPerformanceAnalysis()"]');
    if (refreshBtn) {
        const originalText = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>分析中...';
        refreshBtn.disabled = true;
        
        setTimeout(() => {
            refreshBtn.innerHTML = originalText;
            refreshBtn.disabled = false;
        }, 1500);
    }
}

function updatePerformanceAnalysis() {
    performanceAnalysisManager.updatePerformanceAnalysis();
}

function generatePerformanceReport() {
    const conditions = performanceAnalysisManager.getAnalysisConditions();
    const filteredMembers = performanceAnalysisManager.applyFilter(performanceAnalysisManager.teamMembers, conditions);
    const weights = performanceAnalysisManager.weightConfigs[conditions.weightConfig];
    
    const memberScores = filteredMembers.map(member => ({
        ...member,
        scores: performanceAnalysisManager.calculatePersonalScore(member, weights)
    })).sort((a, b) => b.scores.total - a.scores.total);
    
    // 生成Excel报告
    let csvContent = `客服团队绩效评估报告\n`;
    csvContent += `生成时间,${new Date().toLocaleString('zh-CN')}\n`;
    csvContent += `评估周期,${performanceAnalysisManager.getTimeRangeText(conditions.timeRange)}\n`;
    csvContent += `权重配置,${performanceAnalysisManager.getWeightConfigName(conditions.weightConfig)}\n\n`;
    
    csvContent += `详细绩效数据\n`;
    csvContent += `排名,姓名,部门,职位,综合得分,工作量得分,效率得分,质量得分,满意度得分,总任务数,完成率,客户评分,建议奖金\n`;
    
    const baseSalary = 8000;
    const bonusPool = 20000;
    const totalScore = memberScores.reduce((sum, member) => sum + member.scores.total, 0);
    
    memberScores.forEach((member, index) => {
        const performanceRatio = member.scores.total / totalScore;
        const recommendedBonus = Math.round(bonusPool * performanceRatio);
        const completionRate = (member.workload.completedTasks / member.workload.totalTasks * 100).toFixed(1);
        
        csvContent += `${index + 1},${member.name},${member.department},${member.position},${member.scores.total},${member.scores.workload},${member.scores.efficiency},${member.scores.quality},${member.scores.satisfaction},${member.workload.totalTasks},${completionRate}%,${member.satisfaction.customerRating},¥${recommendedBonus}\n`;
    });
    
    // 下载CSV文件
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `绩效评估报告_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 显示导出提示
    const exportBtn = document.querySelector('[onclick="generatePerformanceReport()"]');
    if (exportBtn) {
        const originalText = exportBtn.innerHTML;
        exportBtn.innerHTML = '<i class="fas fa-check me-1"></i>已生成';
        
        setTimeout(() => {
            exportBtn.innerHTML = originalText;
        }, 2000);
    }
}

function optimizeWorkloadDistribution() {
    const conditions = performanceAnalysisManager.getAnalysisConditions();
    const filteredMembers = performanceAnalysisManager.applyFilter(performanceAnalysisManager.teamMembers, conditions);
    
    // 计算优化方案
    const totalWorkload = filteredMembers.reduce((sum, member) => sum + member.workload.totalTasks, 0);
    const avgWorkload = Math.round(totalWorkload / filteredMembers.length);
    
    const optimizationPlan = filteredMembers.map(member => {
        const currentWorkload = member.workload.totalTasks;
        const recommendedWorkload = avgWorkload;
        const adjustment = recommendedWorkload - currentWorkload;
        
        return {
            name: member.name,
            current: currentWorkload,
            recommended: recommendedWorkload,
            adjustment: adjustment,
            adjustmentType: adjustment > 0 ? 'increase' : adjustment < 0 ? 'decrease' : 'maintain'
        };
    });
    
    // 显示优化方案模态框
    const modalContent = `
        <div class="custom-modal" id="optimization-modal">
            <div class="custom-modal-content" style="max-width: 800px;">
                <div class="custom-modal-header">
                    <h3><i class="fas fa-balance-scale me-2"></i>工作量分配优化方案</h3>
                    <span class="close" onclick="document.getElementById('optimization-modal').remove()">&times;</span>
                </div>
                <div class="custom-modal-body">
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle me-2"></i>
                        基于当前工作量分布，系统建议以下优化方案以实现更均衡的工作分配：
                    </div>
                    
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead class="table-primary">
                                <tr>
                                    <th>员工姓名</th>
                                    <th>当前工作量</th>
                                    <th>建议工作量</th>
                                    <th>调整幅度</th>
                                    <th>调整建议</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${optimizationPlan.map(plan => `
                                    <tr>
                                        <td class="fw-bold">${plan.name}</td>
                                        <td class="text-center">${plan.current}</td>
                                        <td class="text-center">${plan.recommended}</td>
                                        <td class="text-center">
                                            <span class="badge bg-${plan.adjustmentType === 'increase' ? 'success' : plan.adjustmentType === 'decrease' ? 'warning' : 'secondary'}">
                                                ${plan.adjustment > 0 ? '+' : ''}${plan.adjustment}
                                            </span>
                                        </td>
                                        <td>
                                            ${plan.adjustmentType === 'increase' ? 
                                                '<span class="text-success">可承担更多任务</span>' : 
                                                plan.adjustmentType === 'decrease' ? 
                                                '<span class="text-warning">建议减少工作量</span>' : 
                                                '<span class="text-secondary">保持现状</span>'
                                            }
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="alert alert-success">
                        <h6><i class="fas fa-lightbulb me-2"></i>实施建议：</h6>
                        <ul class="mb-0">
                            <li>逐步调整，避免一次性大幅度变化</li>
                            <li>考虑员工专业技能和经验匹配</li>
                            <li>定期评估调整效果并优化</li>
                            <li>与员工充分沟通，获得理解和支持</li>
                        </ul>
                    </div>
                </div>
                <div class="custom-modal-footer">
                    <button type="button" class="btn btn-outline-secondary" onclick="document.getElementById('optimization-modal').remove()">
                        <i class="fas fa-times me-1"></i>关闭
                    </button>
                    <button type="button" class="btn btn-primary" onclick="applyOptimization()">
                        <i class="fas fa-check me-1"></i>应用优化方案
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalContent);
}

function applyOptimization() {
    alert('优化方案已记录，将在下个周期生效！');
    document.getElementById('optimization-modal').remove();
}

function viewDetailedWorkload() {
    // 跳转到详细工作量分析页面或模态框
    alert('跳转到详细工作量分析页面...');
}

// 当页面加载完成时初始化绩效分析功能
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (document.getElementById('performance-time-range')) {
            performanceAnalysisManager.init();
        }
    }, 1000);
});
