 /**
 * 体检对比数据转MD文档格式 - 优化版
 * 输入: 传入客户历史体检的数据
 * 输出: 两份格式化的Markdown文档字符串（完整版和最新版）
 */

/**
 * 主函数入口 - 兼容现有格式
 */
function main({ jsonData }) {

    const customerData = JSON.parse(jsonData)


    const cData = customerData.examComparisonData;

    // 获取客户信息
    const fullName = cData.customerInfo?.name || "N/A";
    const gender = cData.customerInfo?.gender || "";
    const displayName = generateDisplayName(fullName, gender);

    // 生成完整版文档
    const mdTextFull = convertExamDataToMarkdown(cData, false, displayName);
    
    // 生成仅最新订单版文档
    const mdTextLatest = convertExamDataToMarkdown(cData, true, displayName);
    
    return {
        examComparisonData: mdTextFull,
        examComparisonDataLatestOnly: mdTextLatest,
        full_name: fullName,
        display_name: displayName
    };
}



function convertExamDataToMarkdown(examComparisonData, latestOnly = false, displayName = null) {
    const data = examComparisonData;
    const now = new Date();
    const reportDate = now.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit", 
        day: "2-digit",
    });

    let markdown = "";

    // 文档标题和基本信息
    markdown += `# 体检记录档案${latestOnly ? '（最新体检）' : ''}\n\n`;
    markdown += `**生成日期**: ${reportDate}\n\n`;
    markdown += `---\n\n`;

    // 基本信息部分
    if (data.customerInfo) {
        const customer = data.customerInfo;
        markdown += `## 📋 基本信息\n\n`;
        markdown += `| 项目 | 内容 |\n`;
        markdown += `|------|------|\n`;
        // 如果提供了displayName，使用displayName，否则使用原名
        const nameToShow = displayName || customer.name || "N/A";
        markdown += `| 姓名 | ${nameToShow} |\n`;
        markdown += `| 客户编号 | ${customer.customerNumber || "N/A"} |\n`;
        markdown += `| 性别 | ${mapGender(customer.gender)} |\n`;
        markdown += `| 出生日期 | ${formatDate(customer.birthday)} |\n`;
        markdown += `| 联系电话 | ${customer.phone || "N/A"} |\n`;
        markdown += `\n`;
    }

    // 病史信息部分
    if (data.medicalHistory && data.medicalHistory.length > 0) {
        markdown += `### 🏥 病史信息\n\n`;
        markdown += `> 共 ${data.medicalHistory.length} 条病史记录\n\n`;
        markdown += `| 病史类型 | 详细内容 | 记录时间 | 操作人 |\n`;
        markdown += `|----------|----------|----------|--------|\n`;
        data.medicalHistory.forEach((history) => {
            markdown += `| ${history.typeName || "N/A"} | ${history.content || "N/A"} | ${formatDateTime(history.createTime)} | ${history.operator || "N/A"} |\n`;
        });
        markdown += `\n`;
    } else {
        markdown += `### 🏥 病史信息\n\n`;
        markdown += `> 暂无病史记录\n\n`;
    }

    // 用药信息部分
    if (data.medication && data.medication.length > 0) {
        markdown += `### 💊 用药信息\n\n`;
        markdown += `> 共 ${data.medication.length} 条用药记录\n\n`;
        markdown += `| 药物类型 | 详细内容 | 记录时间 | 操作人 |\n`;
        markdown += `|----------|----------|----------|--------|\n`;
        data.medication.forEach((med) => {
            markdown += `| ${med.typeName || "N/A"} | ${med.content || "N/A"} | ${formatDateTime(med.createTime)} | ${med.operator || "N/A"} |\n`;
        });
        markdown += `\n`;
    } else {
        markdown += `### 💊 用药信息\n\n`;
        markdown += `> 暂无用药记录\n\n`;
    }

    // 生活方式信息部分
    if (data.lifestyle && data.lifestyle.length > 0) {
        markdown += `### 🏃 生活方式\n\n`;
        markdown += `> 共 ${data.lifestyle.length} 条生活方式记录\n\n`;
        markdown += `| 类型 | 详细内容 | 记录时间 | 操作人 |\n`;
        markdown += `|------|----------|----------|--------|\n`;
        data.lifestyle.forEach((ls) => {
            markdown += `| ${ls.typeName || "N/A"} | ${ls.content || "N/A"} | ${formatDateTime(ls.createTime)} | ${ls.operator || "N/A"} |\n`;
        });
        markdown += `\n`;
    } else {
        markdown += `### 🏃 生活方式\n\n`;
        markdown += `> 暂无生活方式记录\n\n`;
    }

    markdown += `---\n\n`;

    // 体检记录部分
    if (data.orders && data.orders.length > 0) {
        // 按时间倒序排序，最新的在前面
        const sortedOrders = [...data.orders].sort((a, b) => new Date(b.Order_Time) - new Date(a.Order_Time));
        
        // 如果只需要最新订单，则只取第一个
        const ordersToProcess = latestOnly ? [sortedOrders[0]] : sortedOrders;
        
        markdown += `## 📅 体检记录\n\n`;
        if (latestOnly) {
            markdown += `> 最新体检记录（共 ${data.orders.length} 次体检，仅显示最新一次）\n\n`;
        } else {
            markdown += `> 共 ${data.orders.length} 次体检记录\n\n`;
        }
        
        // 计算每个订单的实际序号（按时间正序）
        const ordersWithIndex = ordersToProcess.map(order => {
            const allOrdersSorted = [...data.orders].sort((a, b) => new Date(a.Order_Time) - new Date(b.Order_Time));
            const actualIndex = allOrdersSorted.findIndex(o => o.ID === order.ID) + 1;
            return { ...order, actualIndex };
        });
        
        ordersWithIndex.forEach((order) => {
            markdown += `### 第${order.actualIndex}次体检 - ${formatDate(order.Order_Time)}\n\n`;
            
            // 订单基本信息
            markdown += `#### 📋 体检信息\n\n`;
            markdown += `| 项目 | 内容 |\n`;
            markdown += `|------|------|\n`;
            markdown += `| 订单编号 | ${order.Order_Code || "N/A"} |\n`;
            markdown += `| 体检时间 | ${formatDate(order.Order_Time)} |\n`;
            markdown += `| 订单类型 | ${order.Order_Type || "N/A"} |\n`;
            markdown += `| 套餐名称 | ${order.pkg_name || "N/A"} |\n`;
            markdown += `| 体检组合 | ${order.Check_Group_Name || "N/A"} |\n`;
            markdown += `\n`;

            // 体格测量数据
            if (order.physicalRecord) {
                const physical = order.physicalRecord;
                markdown += `#### 📏 体格测量\n\n`;
                markdown += `| 测量项目 | 数值 | 单位 |\n`;
                markdown += `|----------|------|------|\n`;
                markdown += `| 身高 | ${formatNumber(physical.height)} | cm |\n`;
                markdown += `| 体重 | ${formatNumber(physical.weight)} | kg |\n`;
                markdown += `| BMI指数 | ${formatNumber(physical.bmi)} | kg/m² |\n`;
                markdown += `| 胸围 | ${formatNumber(physical.bust)} | cm |\n`;
                markdown += `| 腰围 | ${formatNumber(physical.waist)} | cm |\n`;
                markdown += `| 臀围 | ${formatNumber(physical.hip)} | cm |\n`;
                markdown += `| 收缩压 | ${formatNumber(physical.systolic_pressure)} | mmHg |\n`;
                markdown += `| 舒张压 | ${formatNumber(physical.diastolic_pressure)} | mmHg |\n`;
                markdown += `\n`;
            } else {
                markdown += `#### 📏 体格测量\n\n`;
                markdown += `> 暂无体格测量数据\n\n`;
            }

            // 检查项目
            if (order.examItems && order.examItems.length > 0) {
                markdown += `#### 🔬 检查项目\n\n`;
                
                order.examItems.forEach((exam) => {
                    markdown += `##### ${exam.Exam_Name || "未知检查项目"}\n\n`;
                    if (exam.details && exam.details.length > 0) {
                        // 判断是否为影像类型
                        if (isImagingType(exam.details)) {
                            // 影像类型：显示诊断结果
                            const diagnosis = exam.details[0].Diagnosis || "暂无诊断结果";
                            markdown += `\n**诊断结果**:\n\n`;
                            markdown += `${diagnosis}\n\n`;
                        } else {
                            // 非影像类型：显示检查详情表格
                            markdown += `\n**检查详情**:\n\n`;
                            markdown += `| 检查项目 | 结果 | 单位 | 参考范围 | 标记 | 异常 |\n`;
                            markdown += `|----------|------|------|----------|------|------|\n`;

                            // 按Sort字段排序
                            const sortedDetails = exam.details.sort((a, b) => (a.Sort || 0) - (b.Sort || 0));
                            
                            sortedDetails.forEach((detail) => {
                                const flag = mapResultFlag(detail.Result_Flag);
                                const risk = detail.Is_Risk ? "⚠️ 异常" : "正常";
                                markdown += `| ${detail.Item_Name || "N/A"} | ${detail.Text_Value || "N/A"} | ${detail.Unit || ""} | ${detail.Ref_Range || "N/A"} | ${flag} | ${risk} |\n`;
                            });
                        }
                    }
                    // 在每个检查项目后添加分隔线和额外空行,增加视觉间距
                    markdown += `\n---\n\n`;
                });
            } else {
                markdown += `#### 🔬 检查项目\n\n`;
                markdown += `> 暂无检查项目数据\n\n`;
            }

            // 阳性小结（作为当前体检记录下的子标题）
            if (order.summaries && order.summaries.length > 0) {
                // 第X次体检 是 ###，这里用 #### 保证折叠结构从属于本次体检
                markdown += `#### ⚠️ 阳性小结\n\n`;
                markdown += `> 共 ${order.summaries.length} 条阳性小结记录\n\n`;
                
                order.summaries.forEach((summary, index) => {
                    // 单条阳性小结再往下一层
                    markdown += `##### ${index + 1}. - **阳性小结ID**: ${summary.id || "N/A"}\n`;
                    markdown += `- **阳性小结名称**: ${summary.diagnosisName || "未知阳性小结"}\n`;
                    if (summary.summaryAdvise) {
                        markdown += `- **建议**: ${summary.summaryAdvise}\n`;
                    }
                    if (summary.rechecks && summary.rechecks.length > 0) {
                        markdown += `\n###### 复查建议\n\n`;
                        summary.rechecks.forEach((recheck, recheckIndex) => {
                            const dataSourceLabel = recheck.data_source === 'DataSync'
                                ? '数据同步'
                                : recheck.data_source === 'AiGenerated'
                                    ? 'AI生成'
                                    : (recheck.data_source || 'N/A');

                            markdown += `${recheckIndex + 1}. **复查间隔月数**: ${recheck.months}个月\n`;
                            markdown += `   - **复查建议ID**: ${recheck.ID || "N/A"}\n`;
                            markdown += `   - **复查项目名称**: ${recheck.union_name || "N/A"}\n`;
                            markdown += `   - **关联阳性小结ID**: ${recheck.summary_id || "N/A"}\n`;
                            markdown += `   - **数据来源**: ${dataSourceLabel}\n\n`;
                        });
                    } else {
                        markdown += `\n###### 复查建议\n\n> 暂无复查建议\n\n`;
                    }
                    markdown += `\n`;
                });
            } else {
                markdown += `#### ⚠️ 阳性小结\n\n> 暂无阳性指标\n\n`;
            }

            markdown += `---\n\n`;
        });
    }

    // 体检记录汇总（所有physicalExamRecords）
    if (data.physicalExamRecords && data.physicalExamRecords.length > 0) {
        markdown += `## 📊 体格测量历史汇总\n\n`;
        markdown += `> 共 ${data.physicalExamRecords.length} 次体格测量记录\n\n`;
        
        markdown += `| 测量时间 | 身高(cm) | 体重(kg) | BMI | 腰围(cm) | 收缩压(mmHg) | 舒张压(mmHg) |\n`;
        markdown += `|----------|----------|----------|-----|----------|--------------|--------------|\n`;
        
        data.physicalExamRecords.forEach((record) => {
            markdown += `| ${formatDate(record.exam_date)} | ${formatNumber(record.height)} | ${formatNumber(record.weight)} | ${formatNumber(record.bmi)} | ${formatNumber(record.waist)} | ${formatNumber(record.systolic_pressure)} | ${formatNumber(record.diastolic_pressure)} |\n`;
        });
        markdown += `\n`;
    }

    // 生成总结
    markdown += `---\n\n`;
    markdown += `## 📊 档案总结\n\n`;
    markdown += `本体检档案包含了以下信息：\n\n`;
    markdown += `- ✅ 基本信息: ${data.customerInfo ? "已完善" : "待完善"}\n`;
    markdown += `- ✅ 病史记录: ${data.medicalHistory?.length || 0}条\n`;
    markdown += `- ✅ 用药记录: ${data.medication?.length || 0}条\n`;
    markdown += `- ✅ 生活方式: ${data.lifestyle?.length || 0}条\n`;
    
    // 根据latestOnly参数决定统计范围
    if (latestOnly && data.orders && data.orders.length > 0) {
        const sortedOrders = [...data.orders].sort((a, b) => new Date(b.Order_Time) - new Date(a.Order_Time));
        const latestOrder = sortedOrders[0];
        
        markdown += `- ✅ 体检次数: 共${data.orders.length}次（本文档仅显示最新1次）\n`;
        markdown += `- ✅ 体格测量: ${latestOrder.physicalRecord ? "1次记录" : "暂无记录"}\n`;
        
        const examItems = latestOrder.examItems?.length || 0;
        markdown += `- ✅ 检查项目: ${examItems}项检查\n`;
        
        const examDetails = latestOrder.examItems?.reduce((total, item) => 
            total + (item.details?.length || 0), 0) || 0;
        markdown += `- ✅ 检查详情: ${examDetails}项详细结果\n`;
        
        const summaries = latestOrder.summaries?.length || 0;
        markdown += `- ✅ 阳性小结: ${summaries}条阳性小结\n\n`;
    } else {
        markdown += `- ✅ 体检次数: ${data.orders?.length || 0}次\n`;
        markdown += `- ✅ 体格测量: ${data.physicalExamRecords?.length || 0}次记录\n`;
        
        const totalExamItems = data.orders?.reduce((total, order) => total + (order.examItems?.length || 0), 0) || 0;
        markdown += `- ✅ 检查项目: 共${totalExamItems}项检查\n`;
        
        const totalExamDetails = data.orders?.reduce((total, order) => 
            total + (order.examItems?.reduce((itemTotal, item) => 
                itemTotal + (item.details?.length || 0), 0) || 0), 0) || 0;
        markdown += `- ✅ 检查详情: 共${totalExamDetails}项详细结果\n`;
        
        const totalSummaries = data.orders?.reduce((total, order) => total + (order.summaries?.length || 0), 0) || 0;
        markdown += `- ✅ 阳性小结: 共${totalSummaries}条阳性小结\n\n`;
    }

    markdown += `> **注意**: 本报告由系统自动生成，仅供参考。如有疑问，请咨询专业医护人员。\n\n`;

    return markdown;
}


/**
 * 生成显示名称（根据性别）
 * @param {string} fullName - 完整姓名
 * @param {string} gender - 性别（男/女）
 * @returns {string} - 显示名称（如：赵先生/赵女士）
 */
function generateDisplayName(fullName, gender) {
    if (!fullName) return "N/A";
    
    // 获取姓氏（通常是第一个字）
    const surname = fullName.charAt(0);
    
    // 根据性别添加称谓
    if (gender === '男') {
        return surname + '先生';
    } else if (gender === '女') {
        return surname + '女士';
    } else {
        // 如果性别未知，返回原名
        return fullName;
    }
}

/**
 * 判断是否为影像类型检查
 */
function isImagingType(details) {
    // 影像类型：
    // 1. 单条明细，或多条明细但只有第一个有数据
    // 2. 第一条有 Text_Value 或 Diagnosis 字段
    // 3. 第一条的 Unit 和 Ref_Range 为空（影像检查通常没有单位和参考范围）
    // 4. 其他明细（如果有）都是空的（Item_Name、Text_Value、Diagnosis等都为空）

    if (!details || details.length === 0) {
        return false;
    }

    const firstDetail = details[0];

    // 检查第一条是否符合影像检查特征
    const firstIsImaging =
        firstDetail &&
        (firstDetail.Unit === null || firstDetail.Unit === "") &&
        (firstDetail.Ref_Range === null || firstDetail.Ref_Range === "") &&
        ((firstDetail.Text_Value && firstDetail.Text_Value.trim() !== "") ||
            (firstDetail.Diagnosis && firstDetail.Diagnosis.trim() !== ""));

    if (!firstIsImaging) {
        return false;
    }

    // 如果只有一条明细，直接返回 true
    if (details.length === 1) {
        return true;
    }

    // 如果有多条明细，检查其他明细是否都是空的
    for (let i = 1; i < details.length; i++) {
        const detail = details[i];
        if (!detail) continue;

        // 检查是否有任何有效数据
        const hasItemName = detail.Item_Name && detail.Item_Name.trim() !== "";
        const hasTextValue = detail.Text_Value && detail.Text_Value.trim() !== "";
        const hasDiagnosis = detail.Diagnosis && detail.Diagnosis.trim() !== "";
        const hasValue = detail.Value && detail.Value.trim() !== "";

        // 如果有任何有效数据，说明不是纯空记录
        if (hasItemName || hasTextValue || hasDiagnosis || hasValue) {
            return false;
        }
    }

    // 所有其他明细都是空的，认为是影像检查
    return true;
}

/**
 * 辅助函数：格式化日期
 */
function formatDate(dateStr) {
    if (!dateStr) return "N/A";
    try {
        const date = new Date(dateStr);
        return date.toLocaleDateString("zh-CN");
    } catch (error) {
        return dateStr;
    }
}

/**
 * 辅助函数：格式化日期时间
 */
function formatDateTime(dateStr) {
    if (!dateStr) return "N/A";
    try {
        const date = new Date(dateStr);
        return date.toLocaleString("zh-CN");
    } catch (error) {
        return dateStr;
    }
}

/**
 * 辅助函数：格式化数字
 */
function formatNumber(num) {
    if (num === null || num === undefined || num === '') return "N/A";
    if (typeof num === 'number') {
        return num.toString();
    }
    return num;
}

/**
 * 辅助函数：映射性别
 */
function mapGender(gender) {
    const genderMap = {
        '男': '男',
        '女': '女'
    };
    return genderMap[gender] || gender || "N/A";
}

/**
 * 辅助函数：映射结果标记
 */
function mapResultFlag(flag) {
    if (!flag) return "正常";
    
    const flagMap = {
        '正常': '正常',
        '异常': '异常',
        '偏高': '↑ 偏高',
        '偏低': '↓ 偏低', 
        '临界': '⚠️ 临界',
        '阴性': '阴性(-)',
        '阳性': '阳性(+)',
        '弱阳性': '弱阳性(±)',
        'H': '↑ 偏高',
        'L': '↓ 偏低',
        'N': '正常',
        'A': '异常'
    };
    
    return flagMap[flag] || flag;
}
