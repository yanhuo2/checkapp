/**
 * 绩效评估和仪表板功能
 */

// 专业绩效评估系统功能
window.showPerformanceDetails = function() {
    showToast('正在加载团队绩效详细分析...', 'info');
    setTimeout(() => {
        window.showPerformanceModal();
    }, 800);
}

// 显示绩效分析模态框
window.showPerformanceModal = function() {
    const modalContent = `
        <div class="custom-modal" id="performance-analysis-modal">
            <div class="custom-modal-content" style="max-width: 1000px;">
                <div class="custom-modal-header">
                    <h3><i class="fas fa-chart-pie me-2"></i>客服团队绩效评估与工作量分配分析</h3>
                    <span class="close" onclick="closePerformanceModal()">&times;</span>
                </div>
                <div class="custom-modal-body">
                    <!-- 绩效总览仪表板 -->
                    <div class="row mb-4">
                        <div class="col-md-3 text-center">
                            <div class="performance-overview-card border rounded p-3 bg-light">
                                <div class="stat-icon mb-2">
                                    <i class="fas fa-trophy text-warning" style="font-size: 2.5rem;"></i>
                                </div>
                                <div class="stat-number h2 mb-1 text-primary">87.6</div>
                                <div class="stat-label text-muted">团队综合绩效分</div>
                            </div>
                        </div>
                        <div class="col-md-3 text-center">
                            <div class="performance-overview-card border rounded p-3 bg-light">
                                <div class="stat-icon mb-2">
                                    <i class="fas fa-tasks text-success" style="font-size: 2.5rem;"></i>
                                </div>
                                <div class="stat-number h2 mb-1 text-primary">2,456</div>
                                <div class="stat-label text-muted">总工作量积分</div>
                            </div>
                        </div>
                        <div class="col-md-3 text-center">
                            <div class="performance-overview-card border rounded p-3 bg-light">
                                <div class="stat-icon mb-2">
                                    <i class="fas fa-balance-scale text-info" style="font-size: 2.5rem;"></i>
                                </div>
                                <div class="stat-number h2 mb-1 text-primary">0.82</div>
                                <div class="stat-label text-muted">工作量均衡指数</div>
                            </div>
                        </div>
                        <div class="col-md-3 text-center">
                            <div class="performance-overview-card border rounded p-3 bg-light">
                                <div class="stat-icon mb-2">
                                    <i class="fas fa-chart-line text-primary" style="font-size: 2.5rem;"></i>
                                </div>
                                <div class="stat-number h2 mb-1 text-primary">+12%</div>
                                <div class="stat-label text-muted">效率提升幅度</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 个人绩效排行榜 -->
                    <div class="card mb-4">
                        <div class="card-header">
                            <h6 class="mb-0"><i class="fas fa-medal me-2"></i>个人绩效排行榜</h6>
                            <small class="text-muted">基于均衡型权重配置 (工作量25% + 效率25% + 质量25% + 满意度25%)</small>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-striped table-hover">
                                    <thead class="table-primary">
                                        <tr>
                                            <th>排名</th>
                                            <th>姓名</th>
                                            <th>部门</th>
                                            <th>综合得分</th>
                                            <th>工作量</th>
                                            <th>效率</th>
                                            <th>质量</th>
                                            <th>满意度</th>
                                            <th>等级</th>
                                            <th>建议奖金</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr class="table-warning">
                                            <td><span class="badge bg-warning">🥇 1</span></td>
                                            <td><strong>李医生</strong></td>
                                            <td><small>健康管理部</small></td>
                                            <td><span class="badge bg-primary fs-6">92.5</span></td>
                                            <td><span class="badge bg-success">88</span></td>
                                            <td><span class="badge bg-success">95</span></td>
                                            <td><span class="badge bg-success">96</span></td>
                                            <td><span class="badge bg-success">91</span></td>
                                            <td><span class="badge bg-success">S级</span></td>
                                            <td class="text-success fw-bold">¥4,200</td>
                                        </tr>
                                        <tr class="table-secondary">
                                            <td><span class="badge bg-secondary">🥈 2</span></td>
                                            <td><strong>陈医生</strong></td>
                                            <td><small>随访中心</small></td>
                                            <td><span class="badge bg-primary fs-6">89.3</span></td>
                                            <td><span class="badge bg-info">85</span></td>
                                            <td><span class="badge bg-success">92</span></td>
                                            <td><span class="badge bg-success">94</span></td>
                                            <td><span class="badge bg-info">86</span></td>
                                            <td><span class="badge bg-info">A级</span></td>
                                            <td class="text-success fw-bold">¥3,800</td>
                                        </tr>
                                        <tr class="table-dark">
                                            <td><span class="badge bg-dark">🥉 3</span></td>
                                            <td><strong>王护士</strong></td>
                                            <td><small>随访中心</small></td>
                                            <td><span class="badge bg-primary fs-6">85.7</span></td>
                                            <td><span class="badge bg-info">82</span></td>
                                            <td><span class="badge bg-info">88</span></td>
                                            <td><span class="badge bg-info">87</span></td>
                                            <td><span class="badge bg-info">85</span></td>
                                            <td><span class="badge bg-info">A级</span></td>
                                            <td class="text-success fw-bold">¥3,400</td>
                                        </tr>
                                        <tr>
                                            <td><span class="badge bg-light text-dark">4</span></td>
                                            <td>张护士</td>
                                            <td><small>健康管理部</small></td>
                                            <td><span class="badge bg-primary fs-6">82.1</span></td>
                                            <td><span class="badge bg-warning">78</span></td>
                                            <td><span class="badge bg-info">84</span></td>
                                            <td><span class="badge bg-info">84</span></td>
                                            <td><span class="badge bg-info">82</span></td>
                                            <td><span class="badge bg-warning">B级</span></td>
                                            <td class="text-success fw-bold">¥3,000</td>
                                        </tr>
                                        <tr>
                                            <td><span class="badge bg-light text-dark">5</span></td>
                                            <td>赵客服</td>
                                            <td><small>客户服务部</small></td>
                                            <td><span class="badge bg-primary fs-6">78.9</span></td>
                                            <td><span class="badge bg-warning">75</span></td>
                                            <td><span class="badge bg-warning">80</span></td>
                                            <td><span class="badge bg-warning">81</span></td>
                                            <td><span class="badge bg-warning">79</span></td>
                                            <td><span class="badge bg-warning">B级</span></td>
                                            <td class="text-success fw-bold">¥2,600</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 工作量分配分析 -->
                    <div class="row mb-4">
                        <div class="col-lg-8">
                            <div class="card">
                                <div class="card-header">
                                    <h6 class="mb-0"><i class="fas fa-balance-scale me-2"></i>工作量分配分析</h6>
                                </div>
                                <div class="card-body">
                                    <div class="workload-item mb-3 p-3 border rounded">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <div class="fw-bold">李医生</div>
                                            <div><span class="badge bg-success me-2">22.1%</span><span class="text-muted small">+8.2%</span></div>
                                        </div>
                                        <div class="progress mb-2" style="height: 8px;">
                                            <div class="progress-bar bg-success" style="width: 22.1%"></div>
                                        </div>
                                        <div class="row text-center">
                                            <div class="col-4"><small class="text-muted">任务: 156</small></div>
                                            <div class="col-4"><small class="text-muted">完成率: 91%</small></div>
                                            <div class="col-4"><small class="text-muted">加班: 12h</small></div>
                                        </div>
                                    </div>
                                    <div class="workload-item mb-3 p-3 border rounded">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <div class="fw-bold">陈医生</div>
                                            <div><span class="badge bg-success me-2">20.6%</span><span class="text-muted small">+3.1%</span></div>
                                        </div>
                                        <div class="progress mb-2" style="height: 8px;">
                                            <div class="progress-bar bg-success" style="width: 20.6%"></div>
                                        </div>
                                        <div class="row text-center">
                                            <div class="col-4"><small class="text-muted">任务: 145</small></div>
                                            <div class="col-4"><small class="text-muted">完成率: 95%</small></div>
                                            <div class="col-4"><small class="text-muted">加班: 3h</small></div>
                                        </div>
                                    </div>
                                    <div class="workload-item mb-3 p-3 border rounded">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <div class="fw-bold">王护士</div>
                                            <div><span class="badge bg-warning me-2">26.8%</span><span class="text-muted small">+8.9%</span></div>
                                        </div>
                                        <div class="progress mb-2" style="height: 8px;">
                                            <div class="progress-bar bg-warning" style="width: 26.8%"></div>
                                        </div>
                                        <div class="row text-center">
                                            <div class="col-4"><small class="text-muted">任务: 189</small></div>
                                            <div class="col-4"><small class="text-muted">完成率: 91%</small></div>
                                            <div class="col-4"><small class="text-muted">加班: 8h</small></div>
                                        </div>
                                    </div>
                                    <div class="workload-item mb-3 p-3 border rounded">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <div class="fw-bold">张护士</div>
                                            <div><span class="badge bg-info me-2">19.0%</span><span class="text-muted small">+1.1%</span></div>
                                        </div>
                                        <div class="progress mb-2" style="height: 8px;">
                                            <div class="progress-bar bg-info" style="width: 19.0%"></div>
                                        </div>
                                        <div class="row text-center">
                                            <div class="col-4"><small class="text-muted">任务: 134</small></div>
                                            <div class="col-4"><small class="text-muted">完成率: 93%</small></div>
                                            <div class="col-4"><small class="text-muted">加班: 6h</small></div>
                                        </div>
                                    </div>
                                    <div class="workload-item mb-3 p-3 border rounded">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <div class="fw-bold">赵客服</div>
                                            <div><span class="badge bg-danger me-2">28.1%</span><span class="text-muted small">+10.2%</span></div>
                                        </div>
                                        <div class="progress mb-2" style="height: 8px;">
                                            <div class="progress-bar bg-danger" style="width: 28.1%"></div>
                                        </div>
                                        <div class="row text-center">
                                            <div class="col-4"><small class="text-muted">任务: 198</small></div>
                                            <div class="col-4"><small class="text-muted">完成率: 89%</small></div>
                                            <div class="col-4"><small class="text-muted">加班: 15h</small></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-lg-4">
                            <div class="card">
                                <div class="card-header">
                                    <h6 class="mb-0"><i class="fas fa-lightbulb me-2"></i>智能优化建议</h6>
                                </div>
                                <div class="card-body">
                                    <div class="alert alert-warning border-start border-4 border-warning py-2 px-3 mb-3">
                                        <div class="d-flex align-items-start">
                                            <i class="fas fa-balance-scale me-2 mt-1"></i>
                                            <div>
                                                <div class="fw-bold small">工作量不均衡</div>
                                                <div class="small">工作量差异达90个任务，建议重新分配</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="alert alert-info border-start border-4 border-info py-2 px-3 mb-3">
                                        <div class="d-flex align-items-start">
                                            <i class="fas fa-rocket me-2 mt-1"></i>
                                            <div>
                                                <div class="fw-bold small">效率提升空间</div>
                                                <div class="small">张护士、赵客服的效率有待提升</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="alert alert-success border-start border-4 border-success py-2 px-3 mb-3">
                                        <div class="d-flex align-items-start">
                                            <i class="fas fa-medal me-2 mt-1"></i>
                                            <div>
                                                <div class="fw-bold small">质量标杆</div>
                                                <div class="small">李医生质量标准值得推广学习</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="alert alert-primary border-start border-4 border-primary py-2 px-3 mb-3">
                                        <div class="d-flex align-items-start">
                                            <i class="fas fa-smile me-2 mt-1"></i>
                                            <div>
                                                <div class="fw-bold small">满意度提升</div>
                                                <div class="small">整体满意度良好，继续保持服务质量</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 薪酬绩效分配建议 -->
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0"><i class="fas fa-coins me-2"></i>薪酬绩效分配建议</h6>
                            <small class="text-muted">基于绩效得分的公平薪酬分配方案</small>
                        </div>
                        <div class="card-body">
                            <div class="alert alert-info">
                                <div class="d-flex align-items-center">
                                    <i class="fas fa-info-circle me-2"></i>
                                    <div>
                                        <strong>薪酬构成：</strong>基础薪资 ¥8,000 + 绩效奖金(根据得分分配)。
                                        奖金池总额 ¥20,000，按贡献度合理分配。
                                        S级(≥90分)、A级(80-89分)、B级(70-79分)、C级(<70分)
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <div class="card border-success">
                                        <div class="card-body text-center">
                                            <h6 class="card-title">🥇 李医生 (S级)</h6>
                                            <div class="h4 text-success">¥12,200</div>
                                            <small class="text-muted">基础¥8,000 + 奖金¥4,200</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <div class="card border-info">
                                        <div class="card-body text-center">
                                            <h6 class="card-title">🥈 陈医生 (A级)</h6>
                                            <div class="h4 text-info">¥11,800</div>
                                            <small class="text-muted">基础¥8,000 + 奖金¥3,800</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="card border-info">
                                        <div class="card-body text-center">
                                            <h6 class="card-title">🥉 王护士 (A级)</h6>
                                            <div class="h4 text-info">¥11,400</div>
                                            <small class="text-muted">基础¥8,000 + 奖金¥3,400</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="card border-warning">
                                        <div class="card-body text-center">
                                            <h6 class="card-title">张护士 (B级)</h6>
                                            <div class="h4 text-warning">¥11,000</div>
                                            <small class="text-muted">基础¥8,000 + 奖金¥3,000</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="card border-warning">
                                        <div class="card-body text-center">
                                            <h6 class="card-title">赵客服 (B级)</h6>
                                            <div class="h4 text-warning">¥10,600</div>
                                            <small class="text-muted">基础¥8,000 + 奖金¥2,600</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="custom-modal-footer">
                    <button type="button" class="btn btn-outline-secondary" onclick="closePerformanceModal()">
                        <i class="fas fa-times me-1"></i>关闭
                    </button>
                    <button type="button" class="btn btn-success" onclick="exportDetailedPerformanceReport()">
                        <i class="fas fa-file-excel me-1"></i>导出详细报告
                    </button>
                    <button type="button" class="btn btn-warning" onclick="showWorkloadOptimization()">
                        <i class="fas fa-balance-scale me-1"></i>工作量优化
                    </button>
                    <button type="button" class="btn btn-primary" onclick="showSalaryAdjustment()">
                        <i class="fas fa-coins me-1"></i>薪酬调整方案
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalContent);
}

// 关闭绩效分析模态框
window.closePerformanceModal = function() {
    const modal = document.getElementById('performance-analysis-modal');
    if (modal) {
        modal.remove();
    }
}

// 导出详细绩效报告
window.exportDetailedPerformanceReport = function() {
    showToast('正在生成详细绩效评估报告...', 'info');
    setTimeout(() => {
        const csvContent = `黄冈中医院客服团队绩效评估详细报告
生成时间,${new Date().toLocaleString('zh-CN')}
评估周期,本月(${new Date().getFullYear()}年${new Date().getMonth() + 1}月)
权重配置,均衡型(工作量25% + 效率25% + 质量25% + 满意度25%)

团队绩效总览
团队综合绩效分,87.6
总工作量积分,2456
工作量均衡指数,0.82
效率提升幅度,+12%

个人详细绩效数据
排名,姓名,部门,职位,综合得分,工作量得分,效率得分,质量得分,满意度得分,等级,任务总数,完成率,加班时长,客户评分,建议奖金,建议总薪资
1,李医生,健康管理部,健康管理师,92.5,88,95,96,91,S级,156,91%,12h,4.7,¥4200,¥12200
2,陈医生,随访中心,随访主管,89.3,85,92,94,86,A级,145,95%,3h,4.8,¥3800,¥11800
3,王护士,随访中心,随访专员,85.7,82,88,87,85,A级,189,91%,8h,4.5,¥3400,¥11400
4,张护士,健康管理部,健康管理师,82.1,78,84,84,82,B级,134,93%,6h,4.3,¥3000,¥11000
5,赵客服,客户服务部,客服专员,78.9,75,80,81,79,B级,198,89%,15h,4.1,¥2600,¥10600

工作量分配分析
员工,工作量占比,偏离度,状态评估,优化建议
李医生,22.1%,+8.2%,适中偏高,可承担更多复杂任务
陈医生,20.6%,+3.1%,均衡,保持当前工作量配置
王护士,26.8%,+8.9%,偏高,建议适当减少工作量
张护士,19.0%,+1.1%,均衡,重点提升工作效率
赵客服,28.1%,+10.2%,超载,建议大幅减少工作量并加强培训

绩效改进建议
维度,问题识别,改进措施,预期效果
工作量均衡,工作量差异达90个任务,重新分配任务-减少王护士和赵客服工作量,提升团队整体效率15%
效率提升,张护士和赵客服效率偏低,专项培训和技能提升计划,个人效率提升20%
质量管控,整体质量良好-李医生为标杆,推广李医生的工作方法和标准,团队质量一致性提升
满意度维护,客户满意度稳定在4.5分以上,继续保持服务标准并定期培训,满意度稳定提升至4.8分

薪酬分配方案
基础薪资标准,¥8000/月
绩效奖金池,¥20000/月
分配原则,基于绩效得分和贡献度的公平分配
S级奖金,¥4200(李医生)
A级奖金,¥3800(陈医生)、¥3400(王护士)
B级奖金,¥3000(张护士)、¥2600(赵客服)

系统评估总结
1. 团队整体绩效良好,综合得分87.6分超过预期目标
2. 工作量分配存在不均衡,需要进行适当调整
3. 个人能力差异明显,建议针对性培训和发展
4. 薪酬激励体系科学合理,有助于提升团队积极性
5. 建议每月进行一次绩效评估,每季度调整一次薪酬

报告生成人,系统自动生成
审核人,人力资源部
审批人,院长办公室`;

        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `黄冈中医院团队绩效详细报告_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showToast('详细绩效报告导出成功！', 'success');
    }, 1500);
}

// 显示工作量优化方案
window.showWorkloadOptimization = function() {
    alert('🔧 智能工作量优化方案\n\n📊 当前状况分析:\n• 赵客服工作量超载28.1% (+10.2%)\n• 王护士工作量偏高26.8% (+8.9%)\n• 李医生和陈医生工作量适中\n\n⚖️ 优化建议:\n1. 赵客服: 减少30个任务 (-15%)\n2. 王护士: 减少20个任务 (-11%)\n3. 李医生: 增加25个任务 (+16%)\n4. 陈医生: 增加15个任务 (+10%)\n5. 张护士: 增加10个任务 (+7%)\n\n📈 预期效果:\n• 工作量均衡指数: 0.82 → 0.94\n• 团队整体效率提升: +18%\n• 加班时长减少: -35%\n• 员工满意度提升: +15%\n\n系统将在下个周期自动应用优化方案。');
}

// 显示薪酬调整方案
window.showSalaryAdjustment = function() {
    alert('💰 科学薪酬调整方案\n\n💡 调整原则:\n• 基于绩效得分的公平分配\n• 考虑工作量和质量的平衡\n• 激励优秀员工,帮扶后进员工\n\n📊 具体调整:\n🥇 李医生: ¥8,000 → ¥12,200 (+52.5%)\n🥈 陈医生: ¥8,000 → ¥11,800 (+47.5%)\n🥉 王护士: ¥8,000 → ¥11,400 (+42.5%)\n👤 张护士: ¥8,000 → ¥11,000 (+37.5%)\n👤 赵客服: ¥8,000 → ¥10,600 (+32.5%)\n\n💎 等级制度:\n• S级(≥90分): 最高奖金档位\n• A级(80-89分): 优秀奖金档位\n• B级(70-79分): 良好奖金档位\n• C级(<70分): 基础奖金档位\n\n🎯 激励效果:\n• 鼓励高绩效员工继续保持\n• 激励中等员工提升表现\n• 帮助后进员工改进工作\n\n建议每季度评估一次,每半年调整一次薪酬结构。');
}

// 查看详细分析
window.viewDetailedAnalysis = function() {
    showToast('正在打开详细分析报告...', 'info');
    setTimeout(() => {
        alert('详细分析功能：\n\n1. 客户健康风险评估\n2. 疾病趋势分析\n3. 预防建议报告\n4. 干预效果评估\n\n详细报告已生成，可导出PDF格式。');
    }, 1000);
}
