// 客服团队绩效评估系统
const performanceEvaluationSystem = {
    // 评估指标权重配置
    metricsWeights: {
        // 工作量指标 (40%)
        workload: {
            totalCalls: 0.15,           // 总通话次数
            successRate: 0.15,          // 成功联系率
            avgCallDuration: 0.10       // 平均通话时长
        },
        
        // 质量指标 (35%)
        quality: {
            customerSatisfaction: 0.15,  // 客户满意度
            problemResolution: 0.10,     // 问题解决率
            complianceScore: 0.10        // 规范执行分
        },
        
        // 效率指标 (25%)
        efficiency: {
            taskCompletionRate: 0.10,    // 任务完成率
            responseTime: 0.08,          // 响应时间
            followupEffectiveness: 0.07  // 随访有效性
        }
    },

    // 绩效等级划分
    performanceLevels: {
        excellent: { min: 90, label: '优秀', bonus: 1.2 },
        good: { min: 80, label: '良好', bonus: 1.1 },
        average: { min: 70, label: '一般', bonus: 1.0 },
        needsImprovement: { min: 60, label: '待改进', bonus: 0.9 },
        poor: { min: 0, label: '不合格', bonus: 0.8 }
    },

    // 团队成员数据
    teamMembers: [
        {
            id: 'staff_001',
            name: '李医生',
            role: '主管医师',
            department: '健康管理部',
            hireDate: '2020-03-15',
            level: 'senior',
            baseSalary: 8000,
            // 本月统计数据
            monthlyStats: {
                totalCalls: 156,
                successfulCalls: 142,
                totalDuration: 2340, // 分钟
                avgSatisfaction: 4.6,
                problemsResolved: 138,
                tasksCompleted: 89,
                tasksAssigned: 95,
                avgResponseTime: 0.8, // 小时
                followupSuccess: 85
            }
        },
        {
            id: 'staff_002',
            name: '张护士',
            role: '健康管理师',
            department: '健康管理部',
            hireDate: '2021-06-20',
            level: 'intermediate',
            baseSalary: 6500,
            monthlyStats: {
                totalCalls: 128,
                successfulCalls: 115,
                totalDuration: 1920,
                avgSatisfaction: 4.4,
                problemsResolved: 108,
                tasksCompleted: 72,
                tasksAssigned: 78,
                avgResponseTime: 1.2,
                followupSuccess: 78
            }
        },
        {
            id: 'staff_003',
            name: '王客服',
            role: '客服专员',
            department: '客户服务部',
            hireDate: '2022-01-10',
            level: 'junior',
            baseSalary: 5000,
            monthlyStats: {
                totalCalls: 195,
                successfulCalls: 168,
                totalDuration: 2730,
                avgSatisfaction: 4.2,
                problemsResolved: 152,
                tasksCompleted: 118,
                tasksAssigned: 135,
                avgResponseTime: 1.5,
                followupSuccess: 72
            }
        },
        {
            id: 'staff_004',
            name: '赵助理',
            role: '医疗助理',
            department: '健康管理部',
            hireDate: '2023-03-01',
            level: 'junior',
            baseSalary: 4500,
            monthlyStats: {
                totalCalls: 98,
                successfulCalls: 85,
                totalDuration: 1470,
                avgSatisfaction: 4.1,
                problemsResolved: 78,
                tasksCompleted: 56,
                tasksAssigned: 65,
                avgResponseTime: 2.0,
                followupSuccess: 68
            }
        },
        {
            id: 'staff_005',
            name: '刘营养师',
            role: '营养师',
            department: '营养健康部',
            hireDate: '2021-09-15',
            level: 'intermediate',
            baseSalary: 7000,
            monthlyStats: {
                totalCalls: 89,
                successfulCalls: 82,
                totalDuration: 1780,
                avgSatisfaction: 4.7,
                problemsResolved: 79,
                tasksCompleted: 48,
                tasksAssigned: 52,
                avgResponseTime: 0.6,
                followupSuccess: 88
            }
        }
    ],

    // 历史绩效数据（最近6个月）
    historicalData: {
        '2024-07': { teamAvgScore: 82.3, totalWorkload: 2156 },
        '2024-08': { teamAvgScore: 84.1, totalWorkload: 2234 },
        '2024-09': { teamAvgScore: 81.7, totalWorkload: 2098 },
        '2024-10': { teamAvgScore: 85.2, totalWorkload: 2387 },
        '2024-11': { teamAvgScore: 83.8, totalWorkload: 2245 },
        '2024-12': { teamAvgScore: 86.4, totalWorkload: 2456 }
    },

    // 计算个人绩效分数
    calculatePerformanceScore(memberStats) {
        const scores = {};
        
        // 工作量指标计算
        scores.totalCallsScore = Math.min(memberStats.totalCalls / 150 * 100, 100);
        scores.successRateScore = (memberStats.successfulCalls / memberStats.totalCalls) * 100;
        scores.avgDurationScore = Math.min((memberStats.totalDuration / memberStats.totalCalls) / 15 * 100, 100);
        
        // 质量指标计算
        scores.satisfactionScore = (memberStats.avgSatisfaction / 5) * 100;
        scores.resolutionScore = (memberStats.problemsResolved / memberStats.successfulCalls) * 100;
        scores.complianceScore = 85 + Math.random() * 15; // 模拟规范执行分
        
        // 效率指标计算
        scores.completionScore = (memberStats.tasksCompleted / memberStats.tasksAssigned) * 100;
        scores.responseScore = Math.max(100 - (memberStats.avgResponseTime - 1) * 20, 60);
        scores.followupScore = memberStats.followupSuccess;
        
        // 加权计算总分
        const weights = this.metricsWeights;
        const totalScore = 
            scores.totalCallsScore * weights.workload.totalCalls +
            scores.successRateScore * weights.workload.successRate +
            scores.avgDurationScore * weights.workload.avgCallDuration +
            scores.satisfactionScore * weights.quality.customerSatisfaction +
            scores.resolutionScore * weights.quality.problemResolution +
            scores.complianceScore * weights.quality.complianceScore +
            scores.completionScore * weights.efficiency.taskCompletionRate +
            scores.responseScore * weights.efficiency.responseTime +
            scores.followupScore * weights.efficiency.followupEffectiveness;
        
        return {
            totalScore: Math.round(totalScore * 10) / 10,
            detailScores: scores
        };
    },

    // 获取绩效等级
    getPerformanceLevel(score) {
        for (const [level, config] of Object.entries(this.performanceLevels)) {
            if (score >= config.min) {
                return { level, ...config };
            }
        }
        return this.performanceLevels.poor;
    },

    // 计算绩效奖金
    calculateBonus(member, performanceLevel) {
        const baseBonus = member.baseSalary * 0.3; // 基础奖金为工资30%
        return Math.round(baseBonus * performanceLevel.bonus);
    },

    // 生成个人绩效报告
    generatePersonalReport(memberId) {
        const member = this.teamMembers.find(m => m.id === memberId);
        if (!member) return null;

        const performance = this.calculatePerformanceScore(member.monthlyStats);
        const level = this.getPerformanceLevel(performance.totalScore);
        const bonus = this.calculateBonus(member, level);

        return {
            member,
            performance,
            level,
            bonus,
            recommendations: this.generateRecommendations(member, performance)
        };
    },

    // 生成改进建议
    generateRecommendations(member, performance) {
        const recommendations = [];
        const scores = performance.detailScores;

        if (scores.successRateScore < 80) {
            recommendations.push({
                category: '联系技巧',
                priority: 'high',
                suggestion: '建议参加客户沟通技巧培训，提高首次联系成功率'
            });
        }

        if (scores.satisfactionScore < 80) {
            recommendations.push({
                category: '服务质量',
                priority: 'high',
                suggestion: '关注客户需求，提升服务满意度，建议学习同理心沟通技巧'
            });
        }

        if (scores.responseScore < 75) {
            recommendations.push({
                category: '响应效率',
                priority: 'medium',
                suggestion: '优化工作流程，缩短响应时间，建议使用时间管理工具'
            });
        }

        if (scores.completionScore < 85) {
            recommendations.push({
                category: '任务管理',
                priority: 'medium',
                suggestion: '改进任务规划和执行效率，建议使用项目管理方法'
            });
        }

        if (scores.followupScore < 75) {
            recommendations.push({
                category: '随访质量',
                priority: 'high',
                suggestion: '提高随访的针对性和有效性，建议制定个性化随访计划'
            });
        }

        return recommendations;
    },

    // 团队工作量分析
    analyzeTeamWorkload() {
        const analysis = {
            totalMembers: this.teamMembers.length,
            totalWorkload: 0,
            avgPerformance: 0,
            loadDistribution: [],
            performanceDistribution: {}
        };

        let totalScore = 0;

        this.teamMembers.forEach(member => {
            const performance = this.calculatePerformanceScore(member.monthlyStats);
            const workload = member.monthlyStats.totalCalls + member.monthlyStats.tasksCompleted;
            
            analysis.totalWorkload += workload;
            totalScore += performance.totalScore;

            // 工作量分布
            analysis.loadDistribution.push({
                name: member.name,
                workload: workload,
                percentage: 0 // 后续计算
            });

            // 绩效分布
            const level = this.getPerformanceLevel(performance.totalScore);
            analysis.performanceDistribution[level.label] = 
                (analysis.performanceDistribution[level.label] || 0) + 1;
        });

        // 计算百分比
        analysis.loadDistribution.forEach(item => {
            item.percentage = Math.round((item.workload / analysis.totalWorkload) * 100);
        });

        analysis.avgPerformance = Math.round((totalScore / this.teamMembers.length) * 10) / 10;

        // 工作量均衡度分析
        analysis.balanceScore = this.calculateLoadBalance(analysis.loadDistribution);

        return analysis;
    },

    // 计算工作量均衡度
    calculateLoadBalance(distribution) {
        const percentages = distribution.map(d => d.percentage);
        const average = percentages.reduce((a, b) => a + b, 0) / percentages.length;
        const variance = percentages.reduce((sum, p) => sum + Math.pow(p - average, 2), 0) / percentages.length;
        const standardDeviation = Math.sqrt(variance);
        
        // 均衡度评分：标准差越小，均衡度越高
        return Math.max(0, 100 - standardDeviation * 2);
    },

    // 智能任务分配建议
    generateTaskAllocationSuggestion() {
        const suggestions = [];
        const teamAnalysis = this.analyzeTeamWorkload();

        // 找出工作量过重和过轻的成员
        const heavyLoaders = teamAnalysis.loadDistribution.filter(d => d.percentage > 25);
        const lightLoaders = teamAnalysis.loadDistribution.filter(d => d.percentage < 15);

        if (heavyLoaders.length > 0 && lightLoaders.length > 0) {
            heavyLoaders.forEach(heavy => {
                const lightLoader = lightLoaders[0];
                suggestions.push({
                    type: 'rebalance',
                    from: heavy.name,
                    to: lightLoader.name,
                    reason: `${heavy.name}工作量过重(${heavy.percentage}%)，建议转移部分任务给${lightLoader.name}(${lightLoader.percentage}%)`
                });
            });
        }

        // 基于绩效的任务分配建议
        this.teamMembers.forEach(member => {
            const performance = this.calculatePerformanceScore(member.monthlyStats);
            const level = this.getPerformanceLevel(performance.totalScore);

            if (level.level === 'excellent' && member.monthlyStats.tasksCompleted < 80) {
                suggestions.push({
                    type: 'increase',
                    member: member.name,
                    reason: `${member.name}绩效优秀，可适当增加任务量以充分发挥能力`
                });
            }

            if (level.level === 'needsImprovement' && member.monthlyStats.tasksCompleted > 60) {
                suggestions.push({
                    type: 'decrease',
                    member: member.name,
                    reason: `${member.name}绩效待改进，建议减少任务量，重点提升质量`
                });
            }
        });

        return suggestions;
    },

    // 预测下月绩效
    predictNextMonthPerformance() {
        const predictions = [];

        this.teamMembers.forEach(member => {
            const currentPerformance = this.calculatePerformanceScore(member.monthlyStats);
            const currentLevel = this.getPerformanceLevel(currentPerformance.totalScore);
            
            // 基于历史趋势和当前表现预测
            const basePredict = currentPerformance.totalScore;
            const trendAdjustment = Math.random() * 6 - 3; // -3到+3的随机波动
            const predictedScore = Math.max(0, Math.min(100, basePredict + trendAdjustment));
            const predictedLevel = this.getPerformanceLevel(predictedScore);

            predictions.push({
                name: member.name,
                currentScore: currentPerformance.totalScore,
                predictedScore: Math.round(predictedScore * 10) / 10,
                trend: predictedScore > currentPerformance.totalScore ? 'up' : 
                       predictedScore < currentPerformance.totalScore ? 'down' : 'stable',
                riskLevel: predictedScore < 70 ? 'high' : predictedScore < 80 ? 'medium' : 'low'
            });
        });

        return predictions;
    },

    // 生成团队绩效总结报告
    generateTeamSummaryReport() {
        const teamAnalysis = this.analyzeTeamWorkload();
        const allocationSuggestions = this.generateTaskAllocationSuggestion();
        const predictions = this.predictNextMonthPerformance();

        const individualReports = this.teamMembers.map(member => 
            this.generatePersonalReport(member.id)
        );

        // 计算团队KPI
        const teamKPIs = {
            avgSuccessRate: Math.round(
                this.teamMembers.reduce((sum, m) => 
                    sum + (m.monthlyStats.successfulCalls / m.monthlyStats.totalCalls), 0
                ) / this.teamMembers.length * 100
            ),
            avgSatisfaction: Math.round(
                this.teamMembers.reduce((sum, m) => sum + m.monthlyStats.avgSatisfaction, 0) 
                / this.teamMembers.length * 10
            ) / 10,
            totalProductivity: this.teamMembers.reduce((sum, m) => 
                sum + m.monthlyStats.totalCalls + m.monthlyStats.tasksCompleted, 0
            ),
            avgResponseTime: Math.round(
                this.teamMembers.reduce((sum, m) => sum + m.monthlyStats.avgResponseTime, 0) 
                / this.teamMembers.length * 10
            ) / 10
        };

        return {
            summary: teamAnalysis,
            kpis: teamKPIs,
            individualReports,
            allocationSuggestions,
            predictions,
            historicalTrend: this.getHistoricalTrend(),
            recommendations: this.generateTeamRecommendations(teamAnalysis, individualReports)
        };
    },

    // 获取历史趋势
    getHistoricalTrend() {
        const months = Object.keys(this.historicalData).sort();
        return months.map(month => ({
            month,
            avgScore: this.historicalData[month].teamAvgScore,
            workload: this.historicalData[month].totalWorkload
        }));
    },

    // 生成团队改进建议
    generateTeamRecommendations(teamAnalysis, individualReports) {
        const recommendations = [];

        // 基于工作量均衡度
        if (teamAnalysis.balanceScore < 70) {
            recommendations.push({
                category: '工作量均衡',
                priority: 'high',
                suggestion: '团队工作量分配不均衡，建议重新分配任务，提高整体效率'
            });
        }

        // 基于平均绩效
        if (teamAnalysis.avgPerformance < 80) {
            recommendations.push({
                category: '团队绩效',
                priority: 'high',
                suggestion: '团队整体绩效偏低，建议加强培训和激励措施'
            });
        }

        // 基于绩效分布
        const poorPerformers = individualReports.filter(r => r.level.level === 'poor' || r.level.level === 'needsImprovement');
        if (poorPerformers.length > teamAnalysis.totalMembers * 0.3) {
            recommendations.push({
                category: '人员发展',
                priority: 'high',
                suggestion: '超过30%员工绩效待改进，建议制定专项提升计划'
            });
        }

        return recommendations;
    },

    // 导出绩效报告
    exportPerformanceReport(format = 'excel') {
        const report = this.generateTeamSummaryReport();
        
        if (format === 'excel') {
            return this.generateExcelReport(report);
        } else if (format === 'pdf') {
            return this.generatePDFReport(report);
        }
    },

    // 生成Excel报告
    generateExcelReport(report) {
        // 模拟Excel数据生成
        const excelData = {
            sheets: {
                '团队概览': this.formatTeamOverviewData(report),
                '个人绩效': this.formatIndividualData(report.individualReports),
                '工作量分析': this.formatWorkloadData(report.summary),
                '改进建议': this.formatRecommendationsData(report.recommendations)
            }
        };

        return excelData;
    },

    // 格式化团队概览数据
    formatTeamOverviewData(report) {
        return [
            ['指标', '数值', '目标', '达成率'],
            ['平均绩效分', report.summary.avgPerformance, 85, `${Math.round(report.summary.avgPerformance/85*100)}%`],
            ['工作量均衡度', report.summary.balanceScore, 80, `${Math.round(report.summary.balanceScore/80*100)}%`],
            ['平均成功率', report.kpis.avgSuccessRate + '%', '85%', `${Math.round(report.kpis.avgSuccessRate/85*100)}%`],
            ['平均满意度', report.kpis.avgSatisfaction, 4.5, `${Math.round(report.kpis.avgSatisfaction/4.5*100)}%`],
            ['总生产力', report.kpis.totalProductivity, 1200, `${Math.round(report.kpis.totalProductivity/1200*100)}%`]
        ];
    },

    // 格式化个人绩效数据
    formatIndividualData(individualReports) {
        const headers = ['姓名', '部门', '绩效分', '等级', '奖金', '主要优势', '改进建议'];
        const data = [headers];

        individualReports.forEach(report => {
            const mainStrength = this.getMainStrength(report.performance.detailScores);
            const mainImprovement = report.recommendations.length > 0 ? 
                report.recommendations[0].suggestion : '继续保持';

            data.push([
                report.member.name,
                report.member.department,
                report.performance.totalScore,
                report.level.label,
                report.bonus,
                mainStrength,
                mainImprovement
            ]);
        });

        return data;
    },

    // 获取主要优势
    getMainStrength(scores) {
        const scoreEntries = Object.entries(scores);
        const maxScore = Math.max(...scoreEntries.map(([, score]) => score));
        const strength = scoreEntries.find(([, score]) => score === maxScore);
        
        const strengthMap = {
            'totalCallsScore': '工作量充足',
            'successRateScore': '联系成功率高',
            'satisfactionScore': '客户满意度优秀',
            'completionScore': '任务完成率高',
            'followupScore': '随访效果好'
        };

        return strengthMap[strength[0]] || '综合能力强';
    },

    // 格式化工作量数据
    formatWorkloadData(summary) {
        const headers = ['姓名', '工作量', '占比', '状态'];
        const data = [headers];

        summary.loadDistribution.forEach(item => {
            let status = '正常';
            if (item.percentage > 25) status = '过重';
            else if (item.percentage < 15) status = '过轻';

            data.push([item.name, item.workload, item.percentage + '%', status]);
        });

        return data;
    },

    // 格式化建议数据
    formatRecommendationsData(recommendations) {
        const headers = ['类别', '优先级', '建议内容'];
        const data = [headers];

        recommendations.forEach(rec => {
            data.push([rec.category, rec.priority, rec.suggestion]);
        });

        return data;
    }
};

// 导出系统
if (typeof module !== 'undefined' && module.exports) {
    module.exports = performanceEvaluationSystem;
}

// 全局访问
window.performanceEvaluationSystem = performanceEvaluationSystem;
