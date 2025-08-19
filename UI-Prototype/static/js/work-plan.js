// 工作计划界面交互功能

// 功能模块数据配置
const functionData = {
    'customer-profile': {
        name: '客户档案',
        description: '整合基础信息、病史、用药记录、家庭关系',
        category: '数据整合与管理',
        icon: 'fas fa-user-circle',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础客户信息录入',
                    '简单病史记录',
                    '联系方式管理'
                ],
                timeline: '第1周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '完整客户档案',
                    '详细病史管理',
                    '用药记录跟踪',
                    '家庭关系图谱'
                ],
                timeline: '第2-3周',
                status: 'in_progress'
            },
            complete: {
                included: true,
                features: [
                    '智能档案分析',
                    '多维度数据整合',
                    '自动信息更新',
                    '风险标签自动生成'
                ],
                timeline: '第6-7周',
                status: 'pending'
            }
        }
    },
    'exam-data': {
        name: '体检数据',
        description: '对接医院系统，自动同步体检报告及异常指标',
        category: '数据整合与管理',
        icon: 'fas fa-file-medical-alt',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '手动上传体检报告',
                    '异常指标标记',
                    '报告基础解读'
                ],
                timeline: '第4周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'HIS系统自动对接',
                    '实时数据同步',
                    'AI智能解读',
                    '趋势分析图表'
                ],
                timeline: '第8-9周',
                status: 'pending'
            }
        }
    },
    'questionnaire': {
        name: '问卷管理',
        description: '收集客户健康调查问卷，支持结构化分析',
        category: '数据整合与管理',
        icon: 'fas fa-clipboard-list',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础问卷模板',
                    '简单问卷发布',
                    '结果收集'
                ],
                timeline: '第2周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '多种问卷类型',
                    '逻辑跳转设计',
                    '数据统计分析',
                    '自定义问卷创建'
                ],
                timeline: '第3-4周',
                status: 'in_progress'
            },
            complete: {
                included: true,
                features: [
                    'AI智能问卷推荐',
                    '自动化分析报告',
                    '个性化问卷生成',
                    '多渠道分发'
                ],
                timeline: '第7-8周',
                status: 'pending'
            }
        }
    },
    'risk-prediction': {
        name: '风险预测',
        description: '基于体检数据生成疾病风险评分',
        category: 'AI健康管理',
        icon: 'fas fa-exclamation-triangle',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            complete: {
                included: true,
                features: [
                    '多疾病风险模型',
                    '实时风险评分',
                    '预测准确度优化',
                    '风险趋势分析'
                ],
                timeline: '第9-10周',
                status: 'pending'
            }
        }
    },
    'management-plan': {
        name: '管理方案',
        description: '自动生成个性化健康方案',
        category: 'AI健康管理',
        icon: 'fas fa-prescription-bottle-alt',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '标准化管理方案',
                    '方案模板库',
                    '手动方案调整'
                ],
                timeline: '第5周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI个性化方案生成',
                    '动态方案调整',
                    '多专业协作',
                    '效果跟踪评估'
                ],
                timeline: '第10-11周',
                status: 'pending'
            }
        }
    },
    'dynamic-report': {
        name: '动态报告',
        description: 'AI生成健康周报/月报，跟踪趋势',
        category: 'AI健康管理',
        icon: 'fas fa-chart-pie',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '基础统计报告',
                    '手动报告生成',
                    '简单图表展示'
                ],
                timeline: '第6周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI智能报告生成',
                    '趋势预测分析',
                    '个性化建议',
                    '多维度数据可视化'
                ],
                timeline: '第11-12周',
                status: 'pending'
            }
        }
    },
    'task-generation': {
        name: '任务生成',
        description: '规则触发和手动创建随访任务',
        category: '随访任务自动化',
        icon: 'fas fa-tasks',
        versions: {
            lightning: {
                included: true,
                features: [
                    '手动创建任务',
                    '基础规则设置',
                    '任务列表管理'
                ],
                timeline: '第1周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '复杂规则引擎',
                    '自动任务触发',
                    '任务优先级排序',
                    '批量任务操作'
                ],
                timeline: '第2-3周',
                status: 'in_progress'
            },
            complete: {
                included: true,
                features: [
                    'AI智能任务推荐',
                    '预测性任务生成',
                    '动态规则优化',
                    '多场景任务模板'
                ],
                timeline: '第6-7周',
                status: 'pending'
            }
        }
    },
    'smart-assignment': {
        name: '智能分配',
        description: '首次外呼自动绑定客服',
        category: '随访任务自动化',
        icon: 'fas fa-user-cog',
        versions: {
            lightning: {
                included: true,
                features: [
                    '简单任务分配',
                    '客服工作量均衡'
                ],
                timeline: '第2周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '技能匹配分配',
                    '工作量智能平衡',
                    '客户偏好匹配',
                    '分配规则自定义'
                ],
                timeline: '第3周',
                status: 'in_progress'
            },
            complete: {
                included: true,
                features: [
                    'AI智能匹配',
                    '历史成功率分析',
                    '动态负载均衡',
                    '客户满意度优化'
                ],
                timeline: '第7周',
                status: 'pending'
            }
        }
    },
    'task-planning': {
        name: '任务计划',
        description: '设置周期性随访计划',
        category: '随访任务自动化',
        icon: 'fas fa-calendar-alt',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础日程安排',
                    '简单周期设置'
                ],
                timeline: '第2周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '复杂周期规则',
                    '节假日智能避让',
                    '客户时间偏好',
                    '计划冲突检测'
                ],
                timeline: '第4周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI最优时间推荐',
                    '动态计划调整',
                    '多维度时间优化',
                    '个性化计划生成'
                ],
                timeline: '第8周',
                status: 'pending'
            }
        }
    },
    'manual-call': {
        name: '人工外呼',
        description: '智能弹屏、通话辅助、任务管理',
        category: '多渠道随访执行',
        icon: 'fas fa-phone',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础外呼界面',
                    '客户信息展示',
                    '通话记录'
                ],
                timeline: '第1-2周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '智能弹屏设计',
                    '话术模板库',
                    '实时通话辅助',
                    '结构化记录'
                ],
                timeline: '第2-4周',
                status: 'in_progress'
            },
            complete: {
                included: true,
                features: [
                    'AI实时话术推荐',
                    '情绪识别与提醒',
                    '通话质量评估',
                    '智能知识库检索'
                ],
                timeline: '第6-8周',
                status: 'pending'
            }
        }
    },
    'ai-call': {
        name: 'AI外呼',
        description: '自动拨号、语音交互、语义分析',
        category: '多渠道随访执行',
        icon: 'fas fa-robot',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            complete: {
                included: true,
                features: [
                    'TTS语音合成',
                    'ASR语音识别',
                    '自然语言理解',
                    '多轮对话管理',
                    '紧急情况识别'
                ],
                timeline: '第9-12周',
                status: 'pending'
            }
        }
    },
    'sms-push': {
        name: '短信推送',
        description: '复查提醒、健康建议、打卡激励',
        category: '多渠道随访执行',
        icon: 'fas fa-sms',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础短信发送',
                    '简单模板管理'
                ],
                timeline: '第3周',
                status: 'pending'
            },
            service: {
                included: true,
                features: [
                    '智能发送时机',
                    '个性化内容',
                    '发送效果统计',
                    '多模板管理'
                ],
                timeline: '第4-5周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI内容生成',
                    '最优发送时间预测',
                    '多媒体消息支持',
                    '智能频次控制'
                ],
                timeline: '第8-9周',
                status: 'pending'
            }
        }
    },
    'emergency-notify': {
        name: '突发通知',
        description: '医生发起的补检提醒',
        category: '多渠道随访执行',
        icon: 'fas fa-exclamation-circle',
        versions: {
            lightning: {
                included: true,
                features: [
                    '紧急通知发送',
                    '状态跟踪'
                ],
                timeline: '第3周',
                status: 'pending'
            },
            service: {
                included: true,
                features: [
                    '多渠道通知',
                    '紧急级别分类',
                    '确认反馈机制',
                    '处理进度跟踪'
                ],
                timeline: '第5周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    '智能紧急度评估',
                    '最优通知路径',
                    '自动升级机制',
                    '实时响应监控'
                ],
                timeline: '第9周',
                status: 'pending'
            }
        }
    },
    'health-checkin': {
        name: '健康打卡',
        description: '运动/饮食记录，结合AI反馈',
        category: '客户互动与粘性',
        icon: 'fas fa-check-circle',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '基础打卡功能',
                    '数据记录统计',
                    '简单提醒设置'
                ],
                timeline: '第5-6周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI智能反馈',
                    '个性化建议',
                    '社交分享功能',
                    '成就激励系统'
                ],
                timeline: '第10-11周',
                status: 'pending'
            }
        }
    },
    'family-share': {
        name: '家庭共享',
        description: '绑定亲属账号，共享健康数据',
        category: '客户互动与粘性',
        icon: 'fas fa-users',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            complete: {
                included: true,
                features: [
                    '家庭成员绑定',
                    '权限管理',
                    '数据共享设置',
                    '家庭健康报告'
                ],
                timeline: '第11-12周',
                status: 'pending'
            }
        }
    },
    'tag-management': {
        name: '标签管理',
        description: '动态标记客户类型',
        category: '客户互动与粘性',
        icon: 'fas fa-tags',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础标签分类',
                    '手动标签管理'
                ],
                timeline: '第2周',
                status: 'completed'
            },
            service: {
                included: true,
                features: [
                    '智能标签推荐',
                    '标签规则引擎',
                    '批量标签操作',
                    '标签统计分析'
                ],
                timeline: '第3-4周',
                status: 'in_progress'
            },
            complete: {
                included: true,
                features: [
                    'AI自动标签生成',
                    '动态标签更新',
                    '标签关联分析',
                    '个性化标签体系'
                ],
                timeline: '第7-8周',
                status: 'pending'
            }
        }
    },
    'performance': {
        name: '客服绩效',
        description: '外呼量、接通率、转化率统计',
        category: '运营与质控',
        icon: 'fas fa-chart-bar',
        versions: {
            lightning: {
                included: true,
                features: [
                    '基础绩效统计',
                    '简单报表展示'
                ],
                timeline: '第3周',
                status: 'pending'
            },
            service: {
                included: true,
                features: [
                    '多维度绩效分析',
                    '实时数据监控',
                    '绩效排名',
                    '个人绩效趋势'
                ],
                timeline: '第4-5周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI绩效预测',
                    '绩效提升建议',
                    '智能考核体系',
                    '绩效对比分析'
                ],
                timeline: '第8-9周',
                status: 'pending'
            }
        }
    },
    'revenue-analysis': {
        name: '收益分析',
        description: '量化随访带来的增收',
        category: '运营与质控',
        icon: 'fas fa-dollar-sign',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '基础收益统计',
                    '成本效益分析',
                    '收益趋势图表'
                ],
                timeline: '第6周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'ROI智能分析',
                    '收益预测模型',
                    '多维度收益分解',
                    '收益优化建议'
                ],
                timeline: '第10周',
                status: 'pending'
            }
        }
    },
    'quality-control': {
        name: '质控管理',
        description: '录音抽查、AI质检、满意度评分',
        category: '运营与质控',
        icon: 'fas fa-shield-alt',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '录音存储管理',
                    '人工质检流程',
                    '质检评分体系',
                    '问题反馈机制'
                ],
                timeline: '第5-6周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'AI智能质检',
                    '实时质量监控',
                    '异常自动预警',
                    '质量提升建议'
                ],
                timeline: '第9-10周',
                status: 'pending'
            }
        }
    },
    'wechat-integration': {
        name: '企业微信集成',
        description: '客户标签、消息推送双向同步',
        category: '系统对接与扩展',
        icon: 'fab fa-weixin',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '基础消息推送',
                    '客户信息同步',
                    '简单API对接'
                ],
                timeline: '第5周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    '完整双向同步',
                    '智能消息路由',
                    '多媒体消息支持',
                    '企微应用集成'
                ],
                timeline: '第8-9周',
                status: 'pending'
            }
        }
    },
    'his-integration': {
        name: 'HIS系统对接',
        description: '自动获取诊疗记录、体检报告',
        category: '系统对接与扩展',
        icon: 'fas fa-hospital',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            complete: {
                included: true,
                features: [
                    'HL7标准对接',
                    '实时数据同步',
                    '多医院系统适配',
                    '数据格式标准化'
                ],
                timeline: '第10-12周',
                status: 'pending'
            }
        }
    },
    'api-interface': {
        name: '开放接口',
        description: '支持慢性病管理等模块扩展',
        category: '系统对接与扩展',
        icon: 'fas fa-plug',
        versions: {
            lightning: {
                included: false,
                features: [],
                timeline: '',
                status: 'not_included'
            },
            service: {
                included: true,
                features: [
                    '基础API接口',
                    '接口文档',
                    '简单鉴权机制'
                ],
                timeline: '第6周',
                status: 'pending'
            },
            complete: {
                included: true,
                features: [
                    'RESTful API',
                    'GraphQL支持',
                    '完整SDK',
                    '接口监控与限流'
                ],
                timeline: '第11-12周',
                status: 'pending'
            }
        }
    }
};

// 当前选中的版本
let currentVersion = 'lightning';

// 编辑模式状态
let isEditMode = false;

// 本地存储键名
const STORAGE_KEY = 'work_plan_config';

// 页面初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeInterface();
    bindEvents();
});

// 初始化界面
function initializeInterface() {
    // 默认选择光速版
    currentVersion = 'lightning';
    
    // 生成所有复选框
    generateCheckboxes();
    
    // 加载保存的配置（必须在生成复选框之后）
    loadSavedConfig();
    
    // 隐藏所有工时工期显示
    hideAllTimelines();
    
    // 初始化所有功能的版本状态
    initializeVersionStatus();
    
    // 表头固定功能已在CSS中实现
    
    // 更新版本高亮
    updateVersionHighlight();
    
    // 添加行索引用于动画
    addRowIndexes();
}

// 表头固定功能已通过CSS实现 (position: sticky)

// 初始化所有功能的版本状态
function initializeVersionStatus() {
    // 为所有已包含的版本单元格设置正确的状态
    document.querySelectorAll('.version-cell:not(.not-included)').forEach(cell => {
        const statusBadge = cell.querySelector('.status-badge');
        const version = cell.dataset.version;
        
        if (statusBadge && version) {
            setStatusByVersion(statusBadge, version);
        }
    });
}

// 隐藏所有timeline
function hideAllTimelines() {
    document.querySelectorAll('.timeline').forEach(timeline => {
        timeline.style.display = 'none';
    });
}

// 绑定事件
function bindEvents() {
    // 版本切换按钮
    document.querySelectorAll('.version-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const version = this.dataset.version;
            switchVersion(version);
        });
    });
    
    // 移除版本单元格点击事件，避免在编辑模式下干扰复选框操作
    // document.querySelectorAll('.version-cell').forEach(cell => {
    //     cell.addEventListener('click', function() {
    //         const functionId = this.dataset.function;
    //         const version = this.dataset.version;
    //         if (functionId && version) {
    //             showFunctionTooltip(functionId, version, this);
    //         }
    //     });
    // });
    
    // 表格行悬停效果
    document.querySelectorAll('.work-plan-table tbody tr').forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.zIndex = '5';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.zIndex = 'auto';
        });
    });
    
    // 编辑模式按钮
    document.getElementById('editModeBtn').addEventListener('click', toggleEditMode);
    
    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', saveConfiguration);
    
    // 取消按钮
    document.getElementById('cancelBtn').addEventListener('click', cancelEdit);
}

// 添加行索引用于动画
function addRowIndexes() {
    const rows = document.querySelectorAll('.work-plan-table tbody tr');
    rows.forEach((row, index) => {
        row.style.setProperty('--row-index', index + 1);
    });
}

// 显示功能提示信息
function showFunctionTooltip(functionId, version, element) {
    const functionInfo = functionData[functionId];
    if (!functionInfo || !functionInfo.versions[version]) return;
    
    const versionData = functionInfo.versions[version];
    
    // 移除现有的提示框
    const existingTooltip = document.querySelector('.function-tooltip');
    if (existingTooltip) {
        existingTooltip.remove();
    }
    
    // 创建提示框
    const tooltip = document.createElement('div');
    tooltip.className = 'function-tooltip';
    tooltip.innerHTML = `
        <div class="tooltip-header">
            <h5>${functionInfo.name}</h5>
            <span class="tooltip-version">${getVersionName(version)}</span>
        </div>
        <div class="tooltip-content">
            <p class="tooltip-description">${functionInfo.description}</p>
            <div class="tooltip-status">
                <span class="status-badge ${versionData.status}">${getStatusText(versionData.status)}</span>
                <span class="tooltip-timeline">${versionData.timeline}</span>
            </div>
            ${versionData.included && versionData.features ? `
                <div class="tooltip-features">
                    <h6>功能特性：</h6>
                    <ul>
                        ${versionData.features.map(feature => `<li>${feature}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
    `;
    
    // 设置提示框样式
    tooltip.style.cssText = `
        position: fixed;
        z-index: 1000;
        background: white;
        border: 1px solid #ddd;
        border-radius: 8px;
        padding: 1rem;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 300px;
        font-size: 0.9rem;
    `;
    
    document.body.appendChild(tooltip);
    
    // 定位提示框
    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    
    let left = rect.left + rect.width / 2 - tooltipRect.width / 2;
    let top = rect.top - tooltipRect.height - 10;
    
    // 边界检查
    if (left < 10) left = 10;
    if (left + tooltipRect.width > window.innerWidth - 10) {
        left = window.innerWidth - tooltipRect.width - 10;
    }
    if (top < 10) {
        top = rect.bottom + 10;
    }
    
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
    
    // 3秒后自动隐藏
    setTimeout(() => {
        if (tooltip.parentNode) {
            tooltip.remove();
        }
    }, 3000);
    
    // 点击其他地方隐藏提示框
    const hideTooltip = (e) => {
        if (!tooltip.contains(e.target) && e.target !== element) {
            tooltip.remove();
            document.removeEventListener('click', hideTooltip);
        }
    };
    
    setTimeout(() => {
        document.addEventListener('click', hideTooltip);
    }, 100);
}

// 获取版本名称
function getVersionName(version) {
    const versionNames = {
        lightning: '光速版',
        service: '客服版',
        complete: '完整版'
    };
    return versionNames[version] || version;
}

// 获取状态样式类
function getStatusClass(status) {
    const statusClasses = {
        completed: 'text-success',
        in_progress: 'text-warning',
        pending: 'text-secondary',
        not_included: 'text-muted'
    };
    return statusClasses[status] || 'text-secondary';
}

// 获取状态文本
function getStatusText(status) {
    const statusTexts = {
        completed: '已完成',
        in_progress: '开发中',
        pending: '待开发',
        not_included: '不包含'
    };
    return statusTexts[status] || '未知状态';
}

// 切换版本
function switchVersion(version) {
    currentVersion = version;
    
    // 更新按钮状态
    document.querySelectorAll('.version-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeBtn = document.querySelector(`[data-version="${version}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    // 更新版本高亮
    updateVersionHighlight();
}

// 更新版本高亮
function updateVersionHighlight() {
    // 更新表格头部高亮
    document.querySelectorAll('.version-col').forEach(col => {
        col.classList.remove('highlight');
    });
    
    const currentVersionCol = document.querySelector(`.${currentVersion}-col`);
    if (currentVersionCol) {
        currentVersionCol.classList.add('highlight');
    }
    
    // 更新版本单元格高亮
    document.querySelectorAll('.version-cell').forEach(cell => {
        cell.classList.remove('highlight');
        if (cell.dataset.version === currentVersion) {
            cell.classList.add('highlight');
        }
    });
    
    // 更新功能行高亮
    updateRowHighlight();
    
    // 更新统计信息
    updateStatistics();
}

// 更新功能行高亮
function updateRowHighlight() {
    // 清除所有行高亮
    document.querySelectorAll('.work-plan-table tbody tr').forEach(row => {
        row.classList.remove('row-highlight', 'lightning-row', 'service-row', 'complete-row');
    });
    
    // 查找包含当前版本的功能行并高亮
    document.querySelectorAll(`.version-cell.${currentVersion}`).forEach(cell => {
        // 检查该功能在当前版本是否包含（不是not-included）
        if (!cell.classList.contains('not-included')) {
            const row = cell.closest('tr');
            if (row) {
                row.classList.add('row-highlight', `${currentVersion}-row`);
            }
        }
    });
}

// 更新统计信息
function updateStatistics() {
    const stats = getVersionStatistics();
    const currentStats = stats[currentVersion];
    
    console.log(`当前版本 ${currentVersion} 统计:`, currentStats);
    
    // 可以在这里添加统计信息显示到界面的逻辑
    // 例如在头部显示当前版本的完成度等
}

// 导出统计信息
function getVersionStatistics() {
    const stats = {
        lightning: { total: 0, completed: 0, in_progress: 0, pending: 0, not_included: 0 },
        service: { total: 0, completed: 0, in_progress: 0, pending: 0, not_included: 0 },
        complete: { total: 0, completed: 0, in_progress: 0, pending: 0, not_included: 0 }
    };
    
    Object.values(functionData).forEach(func => {
        Object.keys(stats).forEach(version => {
            const versionData = func.versions[version];
            stats[version].total++;
            stats[version][versionData.status]++;
        });
    });
    
    return stats;
}

// 生成所有复选框
function generateCheckboxes() {
    document.querySelectorAll('.version-cell').forEach(cell => {
        const functionId = cell.dataset.function;
        const version = cell.dataset.version;
        
        if (functionId && version) {
            // 检查是否已有复选框
            if (!cell.querySelector('.edit-checkbox')) {
                const checkboxDiv = document.createElement('div');
                checkboxDiv.className = 'edit-checkbox';
                
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.dataset.function = functionId;
                checkbox.dataset.version = version;
                
                // 默认设置为包含状态，后续由loadSavedConfig覆盖
                checkbox.checked = true;
                
                // 添加变更事件监听
                checkbox.addEventListener('change', function() {
                    const cell = this.closest('.version-cell');
                    if (this.checked) {
                        cell.classList.remove('not-included');
                    } else {
                        cell.classList.add('not-included');
                    }
                    updateCellStatus(cell, this.checked);
                });
                
                checkboxDiv.appendChild(checkbox);
                cell.appendChild(checkboxDiv);
                
                console.log(`生成复选框: ${functionId}-${version}, 默认包含`); // 调试信息
            }
        }
    });
}

// 切换编辑模式
function toggleEditMode() {
    isEditMode = !isEditMode;
    const editBtn = document.getElementById('editModeBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const tableContainer = document.querySelector('.table-container');
    
    if (isEditMode) {
        // 进入编辑模式
        editBtn.classList.add('active');
        editBtn.innerHTML = '<i class="fas fa-edit"></i> 编辑中...';
        saveBtn.style.display = 'flex';
        cancelBtn.style.display = 'flex';
        tableContainer.classList.add('edit-mode');
        
        // 禁用版本切换
        document.querySelectorAll('.version-btn').forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
        });
    } else {
        // 退出编辑模式
        exitEditMode();
    }
}

// 退出编辑模式
function exitEditMode() {
    isEditMode = false;
    const editBtn = document.getElementById('editModeBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const tableContainer = document.querySelector('.table-container');
    const editModeIndicator = document.querySelector('.edit-mode-indicator');
    
    editBtn.classList.remove('active');
    editBtn.innerHTML = '<i class="fas fa-edit"></i> 编辑模式';
    saveBtn.style.display = 'none';
    cancelBtn.style.display = 'none';
    tableContainer.classList.remove('edit-mode');
    editModeIndicator.style.display = 'none';
    
    // 启用版本切换
    document.querySelectorAll('.version-btn').forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = '1';
    });
}

// 保存配置
function saveConfiguration() {
    const config = {};
    
    // 收集所有复选框状态
    document.querySelectorAll('.edit-checkbox input[type="checkbox"]').forEach(checkbox => {
        const functionId = checkbox.dataset.function;
        const version = checkbox.dataset.version;
        const isChecked = checkbox.checked;
        
        if (functionId && version) {
            if (!config[functionId]) {
                config[functionId] = {};
            }
            config[functionId][version] = isChecked;
        }
    });
    
    console.log('保存配置:', config); // 调试信息
    
    // 保存到本地存储
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    
    // 应用配置到界面
    applyConfiguration(config);
    
    // 退出编辑模式
    exitEditMode();
    
    // 显示保存成功提示
    showNotification('配置已保存', 'success');
    
    // 更新版本高亮
    updateVersionHighlight();
}

// 取消编辑
function cancelEdit() {
    // 重新加载保存的配置
    loadSavedConfig();
    
    // 退出编辑模式
    exitEditMode();
    
    showNotification('已取消编辑', 'info');
}

// 加载保存的配置
function loadSavedConfig() {
    console.log('开始加载保存的配置...');
    const savedConfig = localStorage.getItem(STORAGE_KEY);
    console.log('localStorage内容:', savedConfig);
    
    if (savedConfig) {
        try {
            const config = JSON.parse(savedConfig);
            console.log('解析的配置:', config);
            applyConfiguration(config);
        } catch (e) {
            console.warn('加载配置失败:', e);
            // 如果加载失败，使用HTML默认状态
            applyDefaultConfiguration();
        }
    } else {
        console.log('没有保存的配置，使用HTML默认状态');
        // 如果没有保存的配置，使用HTML默认状态
        applyDefaultConfiguration();
    }
}

// 应用HTML默认配置
function applyDefaultConfiguration() {
    document.querySelectorAll('.version-cell').forEach(cell => {
        const functionId = cell.dataset.function;
        const version = cell.dataset.version;
        const checkbox = cell.querySelector('.edit-checkbox input[type="checkbox"]');
        
        if (functionId && version && checkbox) {
            // 根据HTML的class确定默认状态
            const isIncluded = !cell.classList.contains('not-included');
            checkbox.checked = isIncluded;
            
            // 确保cell状态与复选框状态一致
            if (isIncluded) {
                cell.classList.remove('not-included');
            } else {
                cell.classList.add('not-included');
            }
            
            updateCellStatus(cell, isIncluded);
            console.log(`应用默认配置: ${functionId}-${version}: ${isIncluded}`);
        }
    });
}

// 应用配置到界面
function applyConfiguration(config) {
    console.log('应用配置:', config); // 调试信息
    
    Object.keys(config).forEach(functionId => {
        Object.keys(config[functionId]).forEach(version => {
            const isIncluded = config[functionId][version];
            const cell = document.querySelector(`[data-function="${functionId}"][data-version="${version}"]`);
            const checkbox = cell?.querySelector('.edit-checkbox input[type="checkbox"]');
            
            if (cell && checkbox) {
                checkbox.checked = isIncluded;
                
                if (isIncluded) {
                    cell.classList.remove('not-included');
                } else {
                    cell.classList.add('not-included');
                }
                
                // 更新状态显示
                updateCellStatus(cell, isIncluded);
                
                console.log(`更新 ${functionId}-${version}: ${isIncluded}`); // 调试信息
            }
        });
    });
}

// 更新单元格状态显示
function updateCellStatus(cell, isIncluded) {
    const statusContent = cell.querySelector('.status-content');
    const statusBadge = statusContent?.querySelector('.status-badge');
    const timeline = statusContent?.querySelector('.timeline');
    
    if (statusBadge) {
        if (isIncluded) {
            // 根据版本设置对应的状态
            const version = cell.dataset.version;
            setStatusByVersion(statusBadge, version);
            
            // 显示状态内容
            statusContent.style.display = '';
        } else {
            // 隐藏整个状态内容而不是显示"不包含"
            statusContent.style.display = 'none';
        }
    }
    
    // 确保timeline始终隐藏
    if (timeline) {
        timeline.style.display = 'none';
    }
}

// 根据版本设置状态
function setStatusByVersion(statusBadge, version) {
    switch(version) {
        case 'lightning':
            // 光速版：已完成
            statusBadge.textContent = '已完成';
            statusBadge.className = 'status-badge completed';
            break;
        case 'service':
            // 客服版：开发中
            statusBadge.textContent = '开发中';
            statusBadge.className = 'status-badge in-progress';
            break;
        case 'complete':
            // 完整版：待开发
            statusBadge.textContent = '待开发';
            statusBadge.className = 'status-badge pending';
            break;
        default:
            statusBadge.textContent = '待开发';
            statusBadge.className = 'status-badge pending';
    }
}

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
        border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'error' ? '#f5c6cb' : '#bee5eb'};
        padding: 1rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1002;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 600;
        min-width: 200px;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// 控制台输出统计信息（调试用）
console.log('工作计划统计信息:', getVersionStatistics());
