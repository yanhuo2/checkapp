/**
 * 提取转诊部分内容 - 纯JavaScript版本（兼容Node.js和浏览器）
 * @param {string} htmlContent - HTML字符串
 * @returns {string} 提取的内容或原始HTML
 */
function extractReferralWithFullContext(htmlContent) {
    try {
        // 起始关键词（按优先级）
        const startKeywords = [
            "项指标的异常情况",
            "转诊指标的详细情况", 
            "临床科室进行进一步的评估"
        ];
        
        // 结束关键词（按优先级分组）
        const endKeywordGroups = [
            ["专项管理方案", "功能医学与风险评估"],
            ["长期管理", "定期复查", "复查计划方案"],
            ["正常或微小异常", "安抚与鼓励"]
        ];
        
        // 1. 查找起始位置
        let startIndex = -1;
        let matchedStartKeyword = "";
        
        for (const keyword of startKeywords) {
            const index = htmlContent.indexOf(keyword);
            if (index !== -1) {
                startIndex = index;
                matchedStartKeyword = keyword;
                break;
            }
        }
        
        // 如果没找到起始关键词，返回原文
        if (startIndex === -1) {
            return htmlContent;
        }
        
        // 2. 向前扩展，找到"【转诊】"标题
        let contextStartIndex = startIndex;
        
        // 向前查找最近的"【转诊】"或类似标题
        const searchBackLength = Math.min(startIndex, 500); // 最多向前查500字符
        const textBefore = htmlContent.substring(startIndex - searchBackLength, startIndex);
        
        // 查找"【转诊】"标题
        const titleMatch = textBefore.match(/【转诊】/);
        if (titleMatch && titleMatch.index !== undefined) {
            // 找到标题位置
            contextStartIndex = startIndex - searchBackLength + titleMatch.index;
        } else {
            // 如果没找到标题，尝试向前找到段落起始
            const paragraphMarkers = ['<p><strong>', '<strong>', '<div>', '</div>', '<p>'];
            for (let i = startIndex - 1; i >= Math.max(0, startIndex - 300); i--) {
                for (const marker of paragraphMarkers) {
                    if (htmlContent.substring(i, i + marker.length) === marker) {
                        contextStartIndex = i;
                        i = -1; // 跳出循环
                        break;
                    }
                }
            }
        }
        
        // 3. 查找结束位置
        let endIndex = -1;
        let foundEndKeyword = "";
        
        // 从起始位置开始查找结束关键词
        for (const group of endKeywordGroups) {
            for (const keyword of group) {
                const index = htmlContent.indexOf(keyword, contextStartIndex);
                if (index !== -1) {
                    endIndex = index;
                    foundEndKeyword = keyword;
                    break;
                }
            }
            if (endIndex !== -1) break;
        }
        
        // 4. 提取HTML内容
        let extractedHTML;
        if (endIndex !== -1) {
            // 找到了结束关键词，提取到该关键词之前
            extractedHTML = htmlContent.substring(contextStartIndex, endIndex);
        } else {
            // 没找到结束关键词，提取到文档末尾
            extractedHTML = htmlContent.substring(contextStartIndex);
        }
        
        // 5. 确保提取的HTML结构完整
        extractedHTML = ensureHTMLStructure(extractedHTML);
        
        // 6. 验证提取结果
        const extractedText = extractedHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        const originalText = htmlContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        
        if (extractedText.length < 50 || extractedText === originalText) {
            return htmlContent;
        }
        
        return extractedHTML;
        
    } catch (error) {
        console.error('提取转诊内容时出错:', error);
        return htmlContent;
    }
}

/**
 * 确保HTML结构完整（添加缺失的标签）
 */
function ensureHTMLStructure(html) {
    let result = html;
    
    // 统计标签数量
    const divOpenCount = (result.match(/<div[^>]*>/g) || []).length;
    const divCloseCount = (result.match(/<\/div>/g) || []).length;
    
    const pOpenCount = (result.match(/<p[^>]*>/g) || []).length;
    const pCloseCount = (result.match(/<\/p>/g) || []).length;
    
    const tableOpenCount = (result.match(/<table[^>]*>/g) || []).length;
    const tableCloseCount = (result.match(/<\/table>/g) || []).length;
    
    // 补全缺失的结束标签
    if (divOpenCount > divCloseCount) {
        result += '</div>'.repeat(divOpenCount - divCloseCount);
    }
    
    if (pOpenCount > pCloseCount) {
        result += '</p>'.repeat(pOpenCount - pCloseCount);
    }
    
    if (tableOpenCount > tableCloseCount) {
        result += '</table>'.repeat(tableOpenCount - tableCloseCount);
    }
    
    // 确保表格有tbody（如果需要）
    if (tableOpenCount > 0 && !result.includes('<tbody>')) {
        result = result.replace(/<table[^>]*>([\s\S]*?)<\/table>/g, function(match, tableContent) {
            return match.replace(tableContent, `<tbody>${tableContent}</tbody>`);
        });
    }
    
    return result;
}


testHTML = ''

const result1 = extractReferralWithFullContext(testHTML);
console.log(result1);
