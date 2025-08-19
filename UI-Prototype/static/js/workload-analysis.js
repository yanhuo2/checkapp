// 客服工作量分析和智能分配系统
const workloadAnalysisSystem = {
    // 工作量评估标准
    workloadStandards: {
        // 不同角色的基础工作量标准
        roleStandards: {
            'senior': { // 高级岗位
                maxDailyCalls: 20,
                maxDailyTasks: 15,
                qualityWeight: 0.6,
                quantityWeight: 0.4,
                baseSalary: 8000
            },
            'intermediate': { // 中级岗位
                maxDailyCalls: 25,
                maxDailyTasks: 18,
                qualityWeight: 0.5,
                quantityWeight: 0.5,
                baseSalary: 6000
            },
            'junior': { // 初级岗位
                maxDailyCalls: 30,
                maxDailyTasks: 20,
                qualityWeight: 0.4,
                quantityWeight: 0.6,
                baseSalary: 4500
            }
        },

        // 任务复杂度系数
        taskComplexity: {
            '重大阳性检后随访': { complexity: 1.5, minDuration: 15, idealStaff: 'senior' },
            '重大阳性复查提醒': { complexity: 1.3, minDuration: 12, idealStaff: 'intermediate' },
            'VIP检后随访': { complexity: 1.4, minDuration: 20, idealStaff: 'senior' },
            '重点公司检后随访': { complexity: 1.2, minDuration: 10, idealStaff: 'intermediate' },
            '常规检后随访': { complexity: 1.0, minDuration: 8, idealStaff: 'junior' },
            '检前提醒': { complexity: 0.6, minDuration: 5, idealStaff: 'junior' },
            '预约确认': { complexity: 0.5, minDuration: 3, idealStaff: 'junior' },
            '年度复查提醒': { complexity: 0.8, minDuration: 6, idealStaff: 'intermediate' }
        },

        // 时间段工作量系数
        timeWeights: {
            '09:00-11:00': 1.2, // 上午高峰
            '11:00-13:00': 1.0, // 午前
            '13:00-15:00': 0.8, // 午休后
            '15:00-17:00': 1.1, // 下午
            '17:00-19:00': 0.9  // 下班前
        }
    },

    // 智能工作量分析
    analyzeWorkloadDistribution(members, tasks, timeframe = 'month') {
        const analysis = {
            overview: {},
            memberAnalysis: [],
            taskDistribution: {},
            recommendations: [],
            efficiency: {},
            predictedCapacity: {}
        };

        // 整体概览分析
        analysis.overview = this.calculateOverviewMetrics(members, tasks);
        
        // 个人工作量分析
        analysis.memberAnalysis = members.map(member => 
            this.analyzeMemberWorkload(member, tasks, timeframe)
        );

        // 任务分布分析
        analysis.taskDistribution = this.analyzeTaskDistribution(tasks);

        // 效率分析
        analysis.efficiency = this.analyzeEfficiency(members, tasks);

        // 产能预测
        analysis.predictedCapacity = this.predictCapacity(members, tasks);

        // 生成优化建议
        analysis.recommendations = this.generateOptimizationRecommendations(analysis);

        return analysis;
    },

    // 计算整体指标
    calculateOverviewMetrics(members, tasks) {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === 'completed').length;
        const totalWorkload = members.reduce((sum, m) => sum + this.calculateMemberWorkload(m), 0);
        const avgWorkload = totalWorkload / members.length;
        
        // 工作量方差（衡量分配均衡度）
        const workloadVariance = members.reduce((sum, m) => {
            const memberWorkload = this.calculateMemberWorkload(m);
            return sum + Math.pow(memberWorkload - avgWorkload, 2);
        }, 0) / members.length;

        const balanceScore = Math.max(0, 100 - Math.sqrt(workloadVariance));

        return {
            totalMembers: members.length,
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? (completedTasks / totalTasks * 100) : 0,
            totalWorkload,
            avgWorkload: Math.round(avgWorkload),
            balanceScore: Math.round(balanceScore * 10) / 10,
            utilizationRate: this.calculateUtilizationRate(members)
        };
    },

    // 个人工作量分析
    analyzeMemberWorkload(member, tasks, timeframe) {
        const memberTasks = tasks.filter(t => t.assignee === member.name);
        const standard = this.workloadStandards.roleStandards[member.level];
        
        // 基础工作量指标
        const basicMetrics = {
            totalCalls: member.monthlyStats.totalCalls,
            totalTasks: member.monthlyStats.tasksAssigned,
            completedTasks: member.monthlyStats.tasksCompleted,
            avgDuration: member.monthlyStats.totalDuration / member.monthlyStats.totalCalls,
            successRate: member.monthlyStats.successfulCalls / member.monthlyStats.totalCalls
        };

        // 复杂度加权工作量
        const weightedWorkload = this.calculateWeightedWorkload(memberTasks);
        
        // 工作负荷评估
        const loadAssessment = this.assessWorkload(basicMetrics, standard, weightedWorkload);
        
        // 效率评估
        const efficiencyScore = this.calculateEfficiencyScore(member, basicMetrics);
        
        // 压力指数
        const stressIndex = this.calculateStressIndex(member, loadAssessment);

        return {
            member,
            basicMetrics,
            weightedWorkload,
            loadAssessment,
            efficiencyScore,
            stressIndex,
            recommendations: this.generateMemberRecommendations(member, loadAssessment, efficiencyScore),
            capacityUtilization: this.calculateCapacityUtilization(member, standard)
        };
    },

    // 计算加权工作量
    calculateWeightedWorkload(tasks) {
        return tasks.reduce((total, task) => {
            const complexity = this.workloadStandards.taskComplexity[task.type];
            const baseWeight = complexity ? complexity.complexity : 1.0;
            
            // 考虑时间因素
            const timeWeight = this.getTimeWeight(task.scheduledTime);
            
            // 考虑紧急程度
            const urgencyWeight = this.getUrgencyWeight(task.priority);
            
            return total + (baseWeight * timeWeight * urgencyWeight);
        }, 0);
    },

    // 获取时间权重
    getTimeWeight(time) {
        const hour = parseInt(time.split(':')[0]);
        
        if (hour >= 9 && hour < 11) return 1.2;
        if (hour >= 11 && hour < 13) return 1.0;
        if (hour >= 13 && hour < 15) return 0.8;
        if (hour >= 15 && hour < 17) return 1.1;
        if (hour >= 17 && hour < 19) return 0.9;
        
        return 1.0;
    },

    // 获取紧急程度权重
    getUrgencyWeight(priority) {
        const weights = {
            'high': 1.3,
            'medium': 1.0,
            'low': 0.8
        };
        return weights[priority] || 1.0;
    },

    // 工作负荷评估
    assessWorkload(metrics, standard, weightedWorkload) {
        const dailyCalls = metrics.totalCalls / 22; // 假设22个工作日
        const dailyTasks = metrics.totalTasks / 22;
        
        const callsUtilization = (dailyCalls / standard.maxDailyCalls) * 100;
        const tasksUtilization = (dailyTasks / standard.maxDailyTasks) * 100;
        const complexityFactor = weightedWorkload / metrics.totalTasks;
        
        const overallUtilization = (callsUtilization + tasksUtilization) / 2;
        
        let status = 'normal';
        if (overallUtilization > 120) status = 'overloaded';
        else if (overallUtilization > 100) status = 'full';
        else if (overallUtilization < 70) status = 'underutilized';
        
        return {
            callsUtilization: Math.round(callsUtilization),
            tasksUtilization: Math.round(tasksUtilization),
            overallUtilization: Math.round(overallUtilization),
            complexityFactor: Math.round(complexityFactor * 100) / 100,
            status,
            remainingCapacity: Math.max(0, 100 - overallUtilization)
        };
    },

    // 计算效率分数
    calculateEfficiencyScore(member, metrics) {
        const standard = this.workloadStandards.roleStandards[member.level];
        
        // 完成率效率
        const completionEfficiency = (metrics.completedTasks / metrics.totalTasks) * 100;
        
        // 质量效率（基于满意度和成功率）
        const qualityEfficiency = (
            (member.monthlyStats.avgSatisfaction / 5) * 50 +
            (metrics.successRate) * 50
        );
        
        // 时间效率（基于平均通话时长）
        const expectedDuration = 12; // 期望平均时长
        const timeEfficiency = Math.min(100, (expectedDuration / metrics.avgDuration) * 100);
        
        // 综合效率
        const overallEfficiency = (
            completionEfficiency * standard.quantityWeight +
            qualityEfficiency * standard.qualityWeight
        );
        
        return {
            completionEfficiency: Math.round(completionEfficiency),
            qualityEfficiency: Math.round(qualityEfficiency),
            timeEfficiency: Math.round(timeEfficiency),
            overallEfficiency: Math.round(overallEfficiency)
        };
    },

    // 计算压力指数
    calculateStressIndex(member, loadAssessment) {
        let stressLevel = 0;
        
        // 基于工作负荷
        if (loadAssessment.overallUtilization > 120) stressLevel += 40;
        else if (loadAssessment.overallUtilization > 100) stressLevel += 25;
        else if (loadAssessment.overallUtilization > 90) stressLevel += 15;
        
        // 基于任务复杂度
        if (loadAssessment.complexityFactor > 1.3) stressLevel += 20;
        else if (loadAssessment.complexityFactor > 1.1) stressLevel += 10;
        
        // 基于响应时间压力
        if (member.monthlyStats.avgResponseTime > 2.0) stressLevel += 15;
        else if (member.monthlyStats.avgResponseTime > 1.5) stressLevel += 10;
        
        // 基于工作经验调整
        const experienceMonths = this.calculateExperience(member.hireDate);
        if (experienceMonths < 6) stressLevel += 10;
        else if (experienceMonths > 24) stressLevel -= 5;
        
        return Math.min(100, Math.max(0, stressLevel));
    },

    // 计算工作经验（月数）
    calculateExperience(hireDate) {
        const hire = new Date(hireDate);
        const now = new Date();
        return (now.getFullYear() - hire.getFullYear()) * 12 + 
               (now.getMonth() - hire.getMonth());
    },

    // 任务分布分析
    analyzeTaskDistribution(tasks) {
        const distribution = {};
        const timeDistribution = {};
        const priorityDistribution = {};
        
        tasks.forEach(task => {
            // 按类型分布
            distribution[task.type] = (distribution[task.type] || 0) + 1;
            
            // 按时间分布
            const hour = parseInt(task.scheduledTime.split(':')[0]);
            const timeSlot = `${hour}:00-${hour + 1}:00`;
            timeDistribution[timeSlot] = (timeDistribution[timeSlot] || 0) + 1;
            
            // 按优先级分布
            priorityDistribution[task.priority] = (priorityDistribution[task.priority] || 0) + 1;
        });
        
        return {
            byType: distribution,
            byTime: timeDistribution,
            byPriority: priorityDistribution,
            totalTasks: tasks.length
        };
    },

    // 效率分析
    analyzeEfficiency(members, tasks) {
        const completedTasks = tasks.filter(t => t.status === 'completed');
        const avgCompletionTime = this.calculateAvgCompletionTime(completedTasks);
        
        const memberEfficiency = members.map(member => {
            const memberTasks = tasks.filter(t => t.assignee === member.name);
            const completedCount = memberTasks.filter(t => t.status === 'completed').length;
            const efficiency = memberTasks.length > 0 ? (completedCount / memberTasks.length * 100) : 0;
            
            return {
                name: member.name,
                efficiency: Math.round(efficiency),
                tasksAssigned: memberTasks.length,
                tasksCompleted: completedCount
            };
        });

        // 计算团队效率趋势
        const efficiencyTrend = this.calculateEfficiencyTrend(tasks);
        
        return {
            teamAvgEfficiency: Math.round(memberEfficiency.reduce((sum, m) => sum + m.efficiency, 0) / members.length),
            avgCompletionTime,
            memberEfficiency,
            efficiencyTrend,
            bottlenecks: this.identifyBottlenecks(members, tasks)
        };
    },

    // 识别瓶颈
    identifyBottlenecks(members, tasks) {
        const bottlenecks = [];
        
        members.forEach(member => {
            const analysis = this.analyzeMemberWorkload(member, tasks);
            
            if (analysis.loadAssessment.status === 'overloaded') {
                bottlenecks.push({
                    type: 'overload',
                    member: member.name,
                    severity: 'high',
                    description: `${member.name}工作负荷过重，利用率${analysis.loadAssessment.overallUtilization}%`
                });
            }
            
            if (analysis.efficiencyScore.overallEfficiency < 70) {
                bottlenecks.push({
                    type: 'efficiency',
                    member: member.name,
                    severity: 'medium',
                    description: `${member.name}工作效率偏低，仅为${analysis.efficiencyScore.overallEfficiency}%`
                });
            }
            
            if (analysis.stressIndex > 70) {
                bottlenecks.push({
                    type: 'stress',
                    member: member.name,
                    severity: 'high',
                    description: `${member.name}工作压力过大，压力指数${analysis.stressIndex}`
                });
            }
        });
        
        return bottlenecks;
    },

    // 产能预测
    predictCapacity(members, tasks) {
        const currentMonth = new Date().getMonth();
        const predictions = {};
        
        members.forEach(member => {
            const historical = this.getHistoricalPerformance(member);
            const trend = this.calculatePerformanceTrend(historical);
            const standard = this.workloadStandards.roleStandards[member.level];
            
            // 预测下月产能
            const currentCapacity = this.calculateCurrentCapacity(member, standard);
            const trendAdjustment = trend.slope * 30; // 30天的趋势调整
            const predictedCapacity = Math.max(0, currentCapacity + trendAdjustment);
            
            predictions[member.name] = {
                currentCapacity,
                predictedCapacity: Math.round(predictedCapacity),
                trend: trend.direction,
                confidence: trend.confidence,
                factors: this.identifyCapacityFactors(member, trend)
            };
        });
        
        return predictions;
    },

    // 获取历史表现数据（模拟）
    getHistoricalPerformance(member) {
        // 模拟最近6个月的数据
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const baseScore = 75 + Math.random() * 20;
            const monthlyVariation = (Math.random() - 0.5) * 10;
            months.push({
                month: i,
                score: Math.max(0, Math.min(100, baseScore + monthlyVariation)),
                workload: Math.round(80 + Math.random() * 40),
                efficiency: Math.round(70 + Math.random() * 25)
            });
        }
        return months;
    },

    // 计算表现趋势
    calculatePerformanceTrend(historical) {
        const scores = historical.map(h => h.score);
        const n = scores.length;
        
        // 计算线性回归斜率
        const sumX = n * (n - 1) / 2;
        const sumY = scores.reduce((a, b) => a + b, 0);
        const sumXY = scores.reduce((sum, score, index) => sum + score * index, 0);
        const sumXX = n * (n - 1) * (2 * n - 1) / 6;
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        
        let direction = 'stable';
        if (slope > 0.5) direction = 'improving';
        else if (slope < -0.5) direction = 'declining';
        
        // 计算置信度（基于数据方差）
        const variance = scores.reduce((sum, score) => {
            const avg = sumY / n;
            return sum + Math.pow(score - avg, 2);
        }, 0) / n;
        
        const confidence = Math.max(0.5, Math.min(0.95, 1 - variance / 100));
        
        return { slope, direction, confidence };
    },

    // 智能任务分配算法
    intelligentTaskAllocation(tasks, members) {
        const allocation = {
            assignments: [],
            optimization: {},
            conflicts: [],
            efficiency: 0
        };

        // 按优先级和复杂度排序任务
        const sortedTasks = tasks.sort((a, b) => {
            const priorityWeight = { 'high': 3, 'medium': 2, 'low': 1 };
            const complexityA = this.workloadStandards.taskComplexity[a.type]?.complexity || 1;
            const complexityB = this.workloadStandards.taskComplexity[b.type]?.complexity || 1;
            
            return (priorityWeight[b.priority] * complexityB) - (priorityWeight[a.priority] * complexityA);
        });

        // 为每个成员计算当前负载
        const memberLoads = members.map(member => ({
            ...member,
            currentLoad: this.calculateCurrentLoad(member),
            suitability: {}
        }));

        // 分配任务
        sortedTasks.forEach(task => {
            const bestMember = this.findBestMemberForTask(task, memberLoads);
            
            if (bestMember) {
                allocation.assignments.push({
                    taskId: task.id,
                    memberId: bestMember.id,
                    memberName: bestMember.name,
                    confidence: bestMember.suitability[task.type] || 0.5,
                    estimatedDuration: this.estimateTaskDuration(task, bestMember),
                    priority: task.priority
                });
                
                // 更新成员负载
                const memberIndex = memberLoads.findIndex(m => m.id === bestMember.id);
                memberLoads[memberIndex].currentLoad += this.calculateTaskLoad(task);
            } else {
                allocation.conflicts.push({
                    taskId: task.id,
                    reason: 'no_available_member',
                    suggestions: this.suggestAlternatives(task, memberLoads)
                });
            }
        });

        // 计算分配效率
        allocation.efficiency = this.calculateAllocationEfficiency(allocation.assignments, memberLoads);
        
        // 优化建议
        allocation.optimization = this.generateOptimizationSuggestions(allocation);

        return allocation;
    },

    // 寻找最适合的成员
    findBestMemberForTask(task, members) {
        const taskComplexity = this.workloadStandards.taskComplexity[task.type];
        let bestMember = null;
        let bestScore = 0;

        members.forEach(member => {
            // 检查是否超负荷
            if (member.currentLoad > 120) return;

            let score = 0;

            // 技能匹配度
            const skillMatch = this.calculateSkillMatch(task, member);
            score += skillMatch * 0.4;

            // 负载平衡度
            const loadBalance = Math.max(0, 100 - member.currentLoad) / 100;
            score += loadBalance * 0.3;

            // 经验匹配度
            const experienceMatch = this.calculateExperienceMatch(task, member);
            score += experienceMatch * 0.2;

            // 时间可用性
            const timeAvailability = this.checkTimeAvailability(task, member);
            score += timeAvailability * 0.1;

            if (score > bestScore) {
                bestScore = score;
                bestMember = member;
                bestMember.matchScore = score;
            }
        });

        return bestMember;
    },

    // 计算技能匹配度
    calculateSkillMatch(task, member) {
        const taskComplexity = this.workloadStandards.taskComplexity[task.type];
        const roleStandard = this.workloadStandards.roleStandards[member.level];
        
        // 基于角色适合度
        let baseMatch = 0.6; // 基础匹配度
        
        if (taskComplexity.idealStaff === member.level) {
            baseMatch = 1.0;
        } else if (
            (taskComplexity.idealStaff === 'senior' && member.level === 'intermediate') ||
            (taskComplexity.idealStaff === 'intermediate' && member.level === 'junior')
        ) {
            baseMatch = 0.8;
        }
        
        // 基于历史表现调整
        const historicalPerformance = member.monthlyStats.avgSatisfaction / 5;
        
        return baseMatch * historicalPerformance;
    },

    // 生成优化建议
    generateOptimizationRecommendations(analysis) {
        const recommendations = [];
        
        // 基于工作量分布的建议
        const overloadedMembers = analysis.memberAnalysis.filter(m => 
            m.loadAssessment.status === 'overloaded'
        );
        
        const underutilizedMembers = analysis.memberAnalysis.filter(m => 
            m.loadAssessment.status === 'underutilized'
        );

        if (overloadedMembers.length > 0 && underutilizedMembers.length > 0) {
            recommendations.push({
                type: 'workload_rebalance',
                priority: 'high',
                title: '工作负荷重新分配',
                description: `建议将${overloadedMembers[0].member.name}的部分工作转移给${underutilizedMembers[0].member.name}`,
                impact: 'high',
                effort: 'medium',
                estimatedBenefit: '提升团队整体效率15-25%'
            });
        }

        // 基于效率分析的建议
        const lowEfficiencyMembers = analysis.memberAnalysis.filter(m => 
            m.efficiencyScore.overallEfficiency < 75
        );

        if (lowEfficiencyMembers.length > 0) {
            recommendations.push({
                type: 'training_development',
                priority: 'medium',
                title: '技能培训计划',
                description: `为${lowEfficiencyMembers.map(m => m.member.name).join('、')}制定专项培训计划`,
                impact: 'medium',
                effort: 'high',
                estimatedBenefit: '3个月内效率提升10-20%'
            });
        }

        // 基于压力指数的建议
        const highStressMembers = analysis.memberAnalysis.filter(m => 
            m.stressIndex > 70
        );

        if (highStressMembers.length > 0) {
            recommendations.push({
                type: 'stress_management',
                priority: 'high',
                title: '压力管理干预',
                description: `为高压力员工提供压力管理支持和工作调整`,
                impact: 'high',
                effort: 'low',
                estimatedBenefit: '降低离职风险，提升工作满意度'
            });
        }

        // 基于团队平衡的建议
        if (analysis.overview.balanceScore < 70) {
            recommendations.push({
                type: 'team_restructure',
                priority: 'medium',
                title: '团队结构优化',
                description: '重新调整团队组织结构和职责分工',
                impact: 'high',
                effort: 'high',
                estimatedBenefit: '长期提升团队稳定性和效率'
            });
        }

        return recommendations.sort((a, b) => {
            const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    },

    // 生成个人改进建议
    generateMemberRecommendations(member, loadAssessment, efficiencyScore) {
        const recommendations = [];

        if (loadAssessment.status === 'overloaded') {
            recommendations.push({
                category: '工作负荷',
                priority: 'high',
                suggestion: '当前工作负荷过重，建议减少任务量或延长完成时间',
                action: '与主管讨论工作量重新分配'
            });
        }

        if (efficiencyScore.completionEfficiency < 80) {
            recommendations.push({
                category: '完成效率',
                priority: 'medium',
                suggestion: '任务完成率偏低，需要改进时间管理和工作方法',
                action: '参加时间管理培训，使用任务管理工具'
            });
        }

        if (efficiencyScore.qualityEfficiency < 75) {
            recommendations.push({
                category: '服务质量',
                priority: 'high',
                suggestion: '客户满意度有待提升，需要加强沟通技巧',
                action: '参加客户服务技能培训'
            });
        }

        if (member.monthlyStats.avgResponseTime > 2.0) {
            recommendations.push({
                category: '响应速度',
                priority: 'medium',
                suggestion: '响应时间较长，需要优化工作流程',
                action: '简化工作流程，使用自动化工具'
            });
        }

        return recommendations;
    },

    // 计算成员产能利用率
    calculateCapacityUtilization(member, standard) {
        const dailyCalls = member.monthlyStats.totalCalls / 22;
        const dailyTasks = member.monthlyStats.tasksAssigned / 22;
        
        const callsUtil = (dailyCalls / standard.maxDailyCalls) * 100;
        const tasksUtil = (dailyTasks / standard.maxDailyTasks) * 100;
        
        return {
            calls: Math.round(callsUtil),
            tasks: Math.round(tasksUtil),
            overall: Math.round((callsUtil + tasksUtil) / 2)
        };
    },

    // 计算当前负载
    calculateCurrentLoad(member) {
        const standard = this.workloadStandards.roleStandards[member.level];
        const dailyCalls = member.monthlyStats.totalCalls / 22;
        const dailyTasks = member.monthlyStats.tasksAssigned / 22;
        
        return ((dailyCalls / standard.maxDailyCalls) + 
                (dailyTasks / standard.maxDailyTasks)) * 50;
    },

    // 计算成员工作量
    calculateMemberWorkload(member) {
        return member.monthlyStats.totalCalls + 
               member.monthlyStats.tasksCompleted * 2; // 任务权重更高
    },

    // 计算利用率
    calculateUtilizationRate(members) {
        const totalCapacity = members.reduce((sum, member) => {
            const standard = this.workloadStandards.roleStandards[member.level];
            return sum + standard.maxDailyCalls * 22 + standard.maxDailyTasks * 22;
        }, 0);
        
        const actualWorkload = members.reduce((sum, member) => {
            return sum + member.monthlyStats.totalCalls + member.monthlyStats.tasksAssigned;
        }, 0);
        
        return Math.round((actualWorkload / totalCapacity) * 100);
    }
};

// 导出系统
if (typeof module !== 'undefined' && module.exports) {
    module.exports = workloadAnalysisSystem;
}

// 全局访问
window.workloadAnalysisSystem = workloadAnalysisSystem;
