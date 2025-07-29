// 健康系统标签管理模块
class HealthSystemTagsManager {
    constructor() {
        // 健康系统标签配置
        this.systemTags = {
            '心脑血管系统': {
                icon: 'fas fa-heartbeat',
                color: '#e74c3c',
                riskFactors: [
                    '高血压', '冠心病', '高血脂', '心律不齐', '动脉硬化', '动脉粥样硬化',
                    '左心房扩大', '心肌梗死', '脑梗', '血压偏高', '高胆固醇血症', 
                    '心脑血管疾病', '心血管病', '心脏病'
                ],
                managementFocus: ['血压控制', '血脂管理', '心率监测', '运动指导', '饮食管理'],
                description: '心血管和脑血管疾病的综合管理'
            },
            '内分泌代谢系统': {
                icon: 'fas fa-dna',
                color: '#3498db',
                riskFactors: [
                    '糖尿病', '甲状腺功能异常', '高血糖', '代谢综合征', '糖耐量异常',
                    '血糖异常', '糖尿病前期', '甲状腺功能减退', '甲亢', '甲减'
                ],
                managementFocus: ['血糖控制', '体重管理', '激素水平', '营养指导', '生活方式干预'],
                description: '内分泌和代谢相关疾病的管理'
            },
            '消化系统': {
                icon: 'fas fa-stomach',
                color: '#f39c12',
                riskFactors: [
                    '胃炎', '肝功能异常', '胆结石', '脂肪肝', '肝囊肿', '胃病',
                    '肝炎', '胆囊炎', '肠炎', '消化不良', '胃溃疡'
                ],
                managementFocus: ['饮食调节', '肝功保护', '消化健康', '营养吸收'],
                description: '消化系统疾病的综合管理'
            },
            '泌尿系统': {
                icon: 'fas fa-kidneys',
                color: '#9b59b6',
                riskFactors: [
                    '肾功能异常', '肾结石', '前列腺问题', '蛋白尿', '前列腺增生',
                    '肾病', '泌尿系感染', '膀胱炎', '肾炎'
                ],
                managementFocus: ['肾功监测', '水盐平衡', '泌尿健康', '前列腺保护'],
                description: '泌尿系统疾病的管理'
            },
            '呼吸系统': {
                icon: 'fas fa-lungs',
                color: '#1abc9c',
                riskFactors: [
                    '肺结节', '慢性支气管炎', '肺功能异常', '哮喘', '肺炎',
                    '呼吸道疾病', '肺部疾病', '咳嗽', '气管炎'
                ],
                managementFocus: ['肺功能监测', '呼吸训练', '环境改善', '感染预防'],
                description: '呼吸系统疾病的管理'
            },
            '肿瘤风险': {
                icon: 'fas fa-shield-virus',
                color: '#e67e22',
                riskFactors: [
                    '肿瘤标志物异常', '家族史', '癌前病变', '肿瘤', '癌症',
                    '恶性肿瘤', 'HPV阳性', '乳腺结节', '甲状腺结节'
                ],
                managementFocus: ['定期筛查', '免疫调节', '生活方式', '早期发现'],
                description: '肿瘤风险评估和预防管理'
            },
            '肌骨系统': {
                icon: 'fas fa-bone',
                color: '#34495e',
                riskFactors: [
                    '骨密度低', '关节炎', '颈椎病', '腰椎问题', '骨质疏松',
                    '关节病', '肌肉病', '骨折', '骨关节炎'
                ],
                managementFocus: ['骨健康', '关节保护', '运动康复', '疼痛管理'],
                description: '骨骼肌肉系统疾病的管理'
            },
            '妇科系统': {
                icon: 'fas fa-venus',
                color: '#e91e63',
                riskFactors: [
                    '宫颈病变', '乳腺增生', '子宫肌瘤', '卵巢囊肿', '宫颈糜烂',
                    '妇科炎症', '月经不调', '更年期综合征', '乳腺结节'
                ],
                managementFocus: ['妇科检查', '激素调节', '生殖健康', '更年期管理'],
                description: '女性生殖系统健康管理',
                genderSpecific: 'female'
            }
        };
    }

    /**
     * 根据客户信息匹配健康系统标签
     * @param {Object} customer - 客户信息
     * @returns {Array} 匹配的系统标签数组
     */
    matchSystemTags(customer) {
        const matchedTags = [];
        const diagnosis = customer.diagnosisResult || [];
        const chronicDiseases = customer.medicalHistory?.chronicDiseases || [];
        const hereditaryDiseases = customer.medicalHistory?.hereditaryDiseases || [];
        
        // 合并所有需要检查的疾病信息
        const allDiseases = [...diagnosis, ...chronicDiseases, ...hereditaryDiseases];

        Object.entries(this.systemTags).forEach(([systemName, config]) => {
            // 检查性别限制
            if (config.genderSpecific === 'female' && customer.gender !== '女') {
                return;
            }

            // 检查是否有匹配的风险因素
            const matchedRisks = allDiseases.filter(disease => 
                config.riskFactors.some(risk => 
                    disease.includes(risk) || risk.includes(disease)
                )
            );

            if (matchedRisks.length > 0) {
                matchedTags.push({
                    systemName: systemName,
                    config: config,
                    matchedRisks: matchedRisks,
                    riskLevel: this.calculateRiskLevel(matchedRisks, config.riskFactors),
                    priority: this.calculatePriority(systemName, matchedRisks)
                });
            }
        });

        // 按优先级排序
        return matchedTags.sort((a, b) => a.priority - b.priority);
    }

    /**
     * 计算风险等级
     */
    calculateRiskLevel(matchedRisks, allRiskFactors) {
        const riskRatio = matchedRisks.length / allRiskFactors.length;
        
        if (riskRatio >= 0.5) return 'high';
        if (riskRatio >= 0.3) return 'medium';
        return 'low';
    }

    /**
     * 计算系统优先级
     */
    calculatePriority(systemName, matchedRisks) {
        const priorityMap = {
            '肿瘤风险': 1,
            '心脑血管系统': 2,
            '内分泌代谢系统': 3,
            '泌尿系统': 4,
            '呼吸系统': 5,
            '消化系统': 6,
            '妇科系统': 7,
            '肌骨系统': 8
        };

        let basePriority = priorityMap[systemName] || 9;
        
        // 高风险疾病提升优先级
        const highRiskDiseases = ['肿瘤', '癌症', '冠心病', '心肌梗死', '糖尿病'];
        const hasHighRisk = matchedRisks.some(risk => 
            highRiskDiseases.some(hrDisease => risk.includes(hrDisease))
        );
        
        if (hasHighRisk) {
            basePriority -= 1;
        }

        return Math.max(1, basePriority);
    }

    /**
     * 生成系统标签HTML
     */
    generateTagsHTML(matchedTags) {
        if (matchedTags.length === 0) {
            return '<div class="no-tags">暂无系统标签</div>';
        }

        return matchedTags.map(tag => {
            const riskClass = this.getRiskClass(tag.riskLevel);
            return `
                <div class="health-system-tag ${riskClass}" data-system="${tag.systemName}">
                    <div class="tag-icon" style="color: ${tag.config.color}">
                        <i class="${tag.config.icon}"></i>
                    </div>
                    <div class="tag-content">
                        <div class="tag-name">${tag.systemName}</div>
                        <div class="tag-description">${tag.config.description}</div>
                        <div class="tag-risks">
                            ${tag.matchedRisks.slice(0, 3).map(risk => 
                                `<span class="risk-item">${risk}</span>`
                            ).join('')}
                            ${tag.matchedRisks.length > 3 ? 
                                `<span class="risk-more">+${tag.matchedRisks.length - 3}</span>` : ''
                            }
                        </div>
                    </div>
                    <div class="tag-actions">
                        <button class="btn-tag-detail" onclick="showSystemDetail('${tag.systemName}')" 
                                title="查看详情">
                            <i class="fas fa-info-circle"></i>
                        </button>
                        <button class="btn-tag-manage" onclick="manageSystem('${tag.systemName}')" 
                                title="管理方案">
                            <i class="fas fa-cogs"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * 获取风险等级样式类
     */
    getRiskClass(riskLevel) {
        const classMap = {
            'high': 'risk-high',
            'medium': 'risk-medium',
            'low': 'risk-low'
        };
        return classMap[riskLevel] || 'risk-low';
    }

    /**
     * 分析系统间交叉管理
     */
    analyzeSystemCrossover(matchedTags) {
        const crossoverAnalysis = [];
        
        // 检查心脑血管和代谢系统的交叉
        const cardiovascular = matchedTags.find(tag => tag.systemName === '心脑血管系统');
        const metabolism = matchedTags.find(tag => tag.systemName === '内分泌代谢系统');
        
        if (cardiovascular && metabolism) {
            const sharedFactors = this.findSharedRiskFactors(cardiovascular, metabolism);
            if (sharedFactors.length > 0) {
                crossoverAnalysis.push({
                    systems: ['心脑血管系统', '内分泌代谢系统'],
                    sharedFactors: sharedFactors,
                    type: 'metabolic_cardiovascular',
                    description: '代谢异常增加心血管风险，需要协同管理',
                    primarySystem: '内分泌代谢系统',
                    secondarySystem: '心脑血管系统'
                });
            }
        }

        // 检查妇科和内分泌系统的交叉
        const gynecology = matchedTags.find(tag => tag.systemName === '妇科系统');
        if (gynecology && metabolism) {
            crossoverAnalysis.push({
                systems: ['妇科系统', '内分泌代谢系统'],
                sharedFactors: ['激素变化', '代谢影响'],
                type: 'gynecological_metabolic',
                description: '激素水平变化影响代谢，需要综合考虑',
                primarySystem: '妇科系统',
                secondarySystem: '内分泌代谢系统'
            });
        }

        return crossoverAnalysis;
    }

    /**
     * 查找共享风险因素
     */
    findSharedRiskFactors(tag1, tag2) {
        const risks1 = tag1.matchedRisks;
        const risks2 = tag2.matchedRisks;
        
        return risks1.filter(risk1 => 
            risks2.some(risk2 => 
                risk1.includes(risk2) || risk2.includes(risk1)
            )
        );
    }

    /**
     * 生成交叉管理分析HTML
     */
    generateCrossoverHTML(crossoverAnalysis) {
        if (crossoverAnalysis.length === 0) {
            return '';
        }

        return `
            <div class="crossover-analysis">
                <h5><i class="fas fa-exchange-alt me-2"></i>系统间交叉管理</h5>
                ${crossoverAnalysis.map(analysis => `
                    <div class="crossover-item">
                        <div class="crossover-header">
                            <strong>${analysis.systems.join(' ↔ ')}</strong>
                            <span class="crossover-type">${analysis.type}</span>
                        </div>
                        <div class="crossover-description">${analysis.description}</div>
                        ${analysis.sharedFactors.length > 0 ? `
                            <div class="shared-factors">
                                <small>共同关注：${analysis.sharedFactors.join('、')}</small>
                            </div>
                        ` : ''}
                        <div class="management-strategy">
                            <span class="primary-system">主要：${analysis.primarySystem}</span>
                            <span class="secondary-system">协作：${analysis.secondarySystem}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * 更新客户的系统标签信息
     */
    updateCustomerSystemTags(customerId, newTags) {
        // 这里可以实现将标签信息保存到数据库的逻辑
        console.log(`更新客户 ${customerId} 的系统标签:`, newTags);
    }
}

// 系统标签相关的交互函数
function showSystemDetail(systemName) {
    // 显示系统详情
    console.log(`显示系统详情: ${systemName}`);
    // 可以打开模态框显示系统的详细信息、管理重点等
}

function manageSystem(systemName) {
    // 管理系统方案
    console.log(`管理系统方案: ${systemName}`);
    // 可以跳转到对应的管理方案页面
}

// 导出模块
window.HealthSystemTagsManager = HealthSystemTagsManager; 