// Excel模板生成器
// 使用HTML表格方式生成Excel，支持样式

function generateExcelTemplate() {
    // 定义字段信息，包含是否必填
    const fields = [
        { name: '姓名', required: true, example: '张三', width: '100px' },
        { name: '性别', required: true, example: '男', width: '80px' },
        { name: '年龄', required: false, example: '35', width: '80px' },
        { name: '生日', required: false, example: '1988-01-01', width: '120px' },
        { name: '身份证号', required: false, example: '110101198801011234', width: '180px' },
        { name: '身高(cm)', required: false, example: '175', width: '90px' },
        { name: '体重(kg)', required: false, example: '70', width: '90px' },
        { name: '婚姻状况', required: false, example: '已婚', width: '100px' },
        { name: '电话', required: true, example: '13800138001', width: '130px' },
        { name: '邮箱', required: false, example: 'zhangsan@email.com', width: '200px' },
        { name: '联系地址', required: false, example: '北京市朝阳区建国路88号', width: '250px' },
        { name: '体检医院', required: false, example: '黄冈中医院', width: '150px' },
        { name: '体检套餐', required: false, example: '全身健康体检', width: '150px' },
        { name: '体检日期', required: false, example: '2024-01-15', width: '120px' },
        { name: '所属机构', required: false, example: '某科技公司', width: '150px' },
        { name: '健康管理师', required: false, example: '李医生', width: '120px' },
        { name: '主检医生', required: false, example: '王主任', width: '120px' },
        { name: '体检项目1', required: false, example: '血压', width: '120px' },
        { name: '检查结果1', required: false, example: '158/95mmHg', width: '150px' },
        { name: '参考范围1', required: false, example: '<140/90mmHg', width: '150px' },
        { name: '异常程度1', required: false, example: '中度异常', width: '120px' },
        { name: '体检项目2', required: false, example: '总胆固醇', width: '120px' },
        { name: '检查结果2', required: false, example: '6.8mmol/L', width: '150px' },
        { name: '参考范围2', required: false, example: '<5.2mmol/L', width: '150px' },
        { name: '异常程度2', required: false, example: '轻度异常', width: '120px' },
        { name: '体检项目3', required: false, example: '肝脏B超', width: '120px' },
        { name: '检查结果3', required: false, example: '轻度脂肪肝', width: '150px' },
        { name: '参考范围3', required: false, example: '正常', width: '120px' },
        { name: '异常程度3', required: false, example: '轻度异常', width: '120px' },
        { name: '手术史', required: false, example: '无手术史', width: '200px' },
        { name: '过敏史', required: false, example: '无已知过敏', width: '200px' },
        { name: '慢性病史', required: false, example: '高血压,高血脂', width: '200px' },
        { name: '家族病史', required: false, example: '冠心病家族史', width: '200px' },
        { name: '长期用药', required: false, example: '氨氯地平5mg每日一次', width: '250px' },
        { name: '疫苗接种', required: false, example: '2023年流感疫苗', width: '200px' },
        { name: '运动情况', required: false, example: '偶尔散步运动量不足', width: '200px' },
        { name: '饮食习惯', required: false, example: '饮食偏咸偏油', width: '200px' },
        { name: '睡眠情况', required: false, example: '每日7-8小时睡眠质量良好', width: '200px' },
        { name: '心理状态', required: false, example: '工作压力较大', width: '200px' },
        { name: '吸烟情况', required: false, example: '吸烟史20年正在戒烟', width: '200px' },
        { name: '饮酒情况', required: false, example: '偶尔饮酒应酬较多', width: '200px' },
        { name: '家庭成员1', required: false, example: '李美丽', width: '120px' },
        { name: '关系1', required: false, example: '配偶', width: '100px' },
        { name: '成员电话1', required: false, example: '13800138011', width: '130px' },
        { name: '家庭成员2', required: false, example: '张小三', width: '120px' },
        { name: '关系2', required: false, example: '儿子', width: '100px' },
        { name: '成员电话2', required: false, example: '13800138012', width: '130px' }
    ];

    // 生成HTML表格格式的Excel内容
    let htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <!--[if gte mso 9]>
    <xml>
        <x:ExcelWorkbook>
            <x:ExcelWorksheets>
                <x:ExcelWorksheet>
                    <x:Name>客户档案导入模板</x:Name>
                    <x:WorksheetOptions>
                        <x:Print>
                            <x:ValidPrinterInfo />
                        </x:Print>
                    </x:WorksheetOptions>
                </x:ExcelWorksheet>
            </x:ExcelWorksheets>
        </x:ExcelWorkbook>
    </xml>
    <![endif]-->
    <style>
        .header-required { 
            background-color: #ffebee; 
            color: #d32f2f; 
            font-weight: bold;
            text-align: center;
            border: 1px solid #ccc;
            padding: 8px;
        }
        .header-optional { 
            background-color: #e3f2fd; 
            color: #1976d2; 
            font-weight: bold;
            text-align: center;
            border: 1px solid #ccc;
            padding: 8px;
        }
        .example-cell { 
            background-color: #f5f5f5; 
            color: #666;
            border: 1px solid #ccc;
            padding: 8px;
            mso-number-format: "@"; /* 防止科学计数法 */
        }
        .number-cell {
            mso-number-format: "@"; /* 强制文本格式 */
        }
        table {
            border-collapse: collapse;
            width: 100%;
        }
    </style>
</head>
<body>
    <table>
        <tr>`;

    // 生成标题行
    fields.forEach(field => {
        const headerClass = field.required ? 'header-required' : 'header-optional';
        const headerText = field.required ? `${field.name}*` : field.name;
        htmlContent += `<td class="${headerClass}" style="width: ${field.width}">${headerText}</td>`;
    });
    htmlContent += `</tr>`;

    // 生成示例数据行
    const exampleRows = [
        ['张三', '男', '35', '1988-01-01', "'110101198801011234", '175', '70', '已婚', "'13800138001", 'zhangsan@email.com', '北京市朝阳区建国路88号', '黄冈中医院', '全身健康体检', '2024-01-15', '某科技公司', '李医生', '王主任', '血压', '158/95mmHg', '<140/90mmHg', '中度异常', '总胆固醇', '6.8mmol/L', '<5.2mmol/L', '轻度异常', '肝脏B超', '轻度脂肪肝', '正常', '轻度异常', '无手术史', '无已知过敏', '高血压,高血脂', '冠心病家族史', '氨氯地平5mg每日一次', '2023年流感疫苗', '偶尔散步运动量不足', '饮食偏咸偏油', '每日7-8小时睡眠质量良好', '工作压力较大', '吸烟史20年正在戒烟', '偶尔饮酒应酬较多', '李美丽', '配偶', "'13800138011", '张小三', '儿子', "'13800138012"],
        ['王美华', '女', '38', '1986-07-22', "'110101198607222345", '162', '55', '已婚', "'13800138002", 'wangmeihua@email.com', '北京市海淀区中关村大街123号', '黄冈中医院', '妇科专项体检', '2024-01-20', '某事业单位', '张医生', '赵主任', 'HPV检测', 'HPV16阳性', '阴性', '重度异常', '乳腺超声', '双乳增生左乳结节', '正常', '中度异常', '子宫B超', '子宫肌瘤3.2cm', '正常', '中度异常', '2020年阑尾炎手术', '海鲜过敏', '甲状腺功能减退', '家族性乳腺癌', '左甲状腺素钠片50μg每日一次', '2023年HPV疫苗', '瑜伽每周2次', '素食为主营养均衡', '每日6-7小时偶尔失眠', '情绪稳定心态积极', '从不吸烟', '从不饮酒', '王建国', '配偶', "'13800138013", '王小红', '女儿', '']
    ];

    exampleRows.forEach(row => {
        htmlContent += '<tr>';
        row.forEach((cell, index) => {
            // 电话号码和身份证号使用特殊格式防止科学计数法
            const cellClass = (index === 4 || index === 8 || index === 42 || index === 44) ? 'example-cell number-cell' : 'example-cell';
            htmlContent += `<td class="${cellClass}">${cell}</td>`;
        });
        htmlContent += '</tr>';
    });

    htmlContent += `
    </table>
</body>
</html>`;

    return htmlContent;
}

// 下载优化的Excel模板
function downloadOptimizedExcelTemplate() {
    const htmlContent = generateExcelTemplate();
    
    // 创建Blob并下载
    const blob = new Blob([htmlContent], {
        type: 'application/vnd.ms-excel;charset=utf-8'
    });
    
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', '黄冈中医院-客户档案导入模板.xls');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
} 