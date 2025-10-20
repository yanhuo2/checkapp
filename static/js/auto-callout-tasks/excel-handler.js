/**
 * Excel处理模块
 * 负责Excel文件的导入、解析和数据处理
 */

class ExcelHandler {
    constructor() {
        this.pendingData = null; // 待导入的Excel数据
        this.selectedColumns = []; // 选中的Excel列
    }

    /**
     * 读取Excel文件
     * @param {File} file - Excel文件
     * @returns {Promise<Object>} - 解析后的数据
     */
    async readExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    // 读取第一个工作表
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    
                    // 转换为JSON
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
                        header: 1,
                        defval: '' 
                    });
                    
                    resolve({
                        sheetName: firstSheetName,
                        data: jsonData,
                        workbook: workbook
                    });
                } catch (error) {
                    reject(new Error('Excel文件解析失败: ' + error.message));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }

    /**
     * 解析Excel数据
     * @param {Array} data - Excel原始数据
     * @returns {Object} - 解析后的结构化数据
     */
    parseExcelData(data) {
        if (!data || data.length === 0) {
            throw new Error('Excel文件为空');
        }

        // 第一行作为表头
        const headers = data[0];
        if (!headers || headers.length === 0) {
            throw new Error('Excel文件没有表头');
        }

        // 处理数据行
        const rows = [];
        for (let i = 1; i < data.length; i++) {
            const rowData = data[i];
            
            // 跳过完全空白的行
            if (!rowData || rowData.length === 0 || rowData.every(cell => !cell && cell !== 0)) {
                continue;
            }

            // 构建行对象
            const row = {};
            let hasData = false;
            
            headers.forEach((header, index) => {
                const value = rowData[index];
                // 检查是否有非空数据
                if (value !== undefined && value !== null && value !== '') {
                    hasData = true;
                }
                row[header] = value || '';
            });

            // 只添加至少有一个非空单元格的行
            if (hasData) {
                rows.push(row);
            }
        }

        console.log(`Excel解析完成: 共${headers.length}列, ${rows.length}行数据`);

        return {
            headers: headers,
            rows: rows,
            totalRows: rows.length
        };
    }

    /**
     * 查找电话号码列
     * @param {Array} headers - 表头数组
     * @returns {string|null} - 电话号码列名
     */
    findPhoneColumn(headers) {
        const phonePatterns = [
            '被叫号码',
            '联系电话',
            '电话',
            '号码',
            'phone',
            'Phone',
            'PHONE',
            'tel',
            'Tel',
            'TEL',
            'mobile',
            'Mobile',
            'MOBILE'
        ];

        for (const pattern of phonePatterns) {
            const found = headers.find(h => {
                const headerStr = String(h).trim();
                return headerStr === pattern || 
                       headerStr.toLowerCase() === pattern.toLowerCase();
            });
            if (found) {
                console.log(`找到电话列: ${found}`);
                return found;
            }
        }

        console.log('未找到电话列');
        return null;
    }

    /**
     * 验证Excel数据
     * @param {Object} parsedData - 解析后的数据
     * @returns {Object} - 验证结果
     */
    validateExcelData(parsedData) {
        const errors = [];
        const warnings = [];

        // 检查是否有数据
        if (!parsedData.rows || parsedData.rows.length === 0) {
            errors.push('Excel文件中没有数据');
        }

        // 检查是否有表头
        if (!parsedData.headers || parsedData.headers.length === 0) {
            errors.push('Excel文件中没有表头');
        }

        // 检查是否有电话列
        const phoneColumn = this.findPhoneColumn(parsedData.headers);
        if (!phoneColumn) {
            warnings.push('未找到标准的电话号码列，请手动指定');
        }

        // 检查数据行数
        if (parsedData.rows.length > 10000) {
            warnings.push(`数据量较大(${parsedData.rows.length}行)，导入可能需要一些时间`);
        }

        return {
            valid: errors.length === 0,
            errors: errors,
            warnings: warnings,
            phoneColumn: phoneColumn
        };
    }

    /**
     * 转换Excel数据为表格格式
     * @param {Object} parsedData - 解析后的数据
     * @param {Array} targetColumns - 目标列配置
     * @param {boolean} useExcelHeaders - 是否使用Excel表头
     * @returns {Object} - 转换后的表格数据
     */
    convertToTableFormat(parsedData, targetColumns, useExcelHeaders = false) {
        let columns = [];
        let rows = [];

        if (useExcelHeaders) {
            // 使用Excel的列名
            columns = parsedData.headers.map((header, index) => ({
                key: `col_${index}`,
                name: String(header),
                required: false,
                editable: true,
                width: 150
            }));

            // 确保有"被叫号码"列
            const phoneColumn = this.findPhoneColumn(parsedData.headers);
            if (phoneColumn) {
                const phoneColIndex = parsedData.headers.indexOf(phoneColumn);
                columns[phoneColIndex] = {
                    ...columns[phoneColIndex],
                    key: 'phone',
                    name: '被叫号码',
                    required: true,
                    editable: false
                };
            } else {
                // 如果没有电话列，在最前面添加一个空的
                columns.unshift({
                    key: 'phone',
                    name: '被叫号码',
                    required: true,
                    editable: false,
                    width: 150
                });
            }

            // 转换行数据
            rows = parsedData.rows.map(rowData => {
                const row = {};
                parsedData.headers.forEach((header, index) => {
                    const columnKey = columns.find(col => col.name === String(header))?.key || `col_${index}`;
                    row[columnKey] = rowData[header] || '';
                });
                return row;
            });

        } else {
            // 使用现有的列名
            columns = targetColumns;

            // 创建列名映射
            const columnMapping = this.createColumnMapping(parsedData.headers, targetColumns);
            console.log('列名映射:', columnMapping);

            // 转换行数据
            rows = parsedData.rows.map(rowData => {
                const row = {};
                targetColumns.forEach(col => {
                    const excelColumn = columnMapping[col.key];
                    if (excelColumn && rowData[excelColumn] !== undefined) {
                        row[col.key] = rowData[excelColumn];
                    } else {
                        row[col.key] = '';
                    }
                });
                return row;
            });
        }

        return {
            columns: columns,
            rows: rows
        };
    }

    /**
     * 创建列名映射
     * @param {Array} excelHeaders - Excel表头
     * @param {Array} targetColumns - 目标列配置
     * @returns {Object} - 列名映射对象
     */
    createColumnMapping(excelHeaders, targetColumns) {
        const mapping = {};

        targetColumns.forEach(col => {
            // 精确匹配
            let matchedHeader = excelHeaders.find(h => String(h).trim() === col.name);
            
            // 如果是电话列，使用特殊匹配规则
            if (!matchedHeader && (col.key === 'phone' || col.name === '被叫号码')) {
                matchedHeader = this.findPhoneColumn(excelHeaders);
            }

            // 模糊匹配（忽略大小写和空格）
            if (!matchedHeader) {
                matchedHeader = excelHeaders.find(h => 
                    String(h).trim().toLowerCase() === col.name.toLowerCase()
                );
            }

            if (matchedHeader) {
                mapping[col.key] = matchedHeader;
            }
        });

        return mapping;
    }

    /**
     * 过滤选中的Excel列
     * @param {Object} parsedData - 解析后的数据
     * @param {Array} selectedColumns - 选中的列名数组
     * @returns {Object} - 过滤后的数据
     */
    filterSelectedColumns(parsedData, selectedColumns) {
        const filteredHeaders = parsedData.headers.filter(h => 
            selectedColumns.includes(String(h))
        );

        const filteredRows = parsedData.rows.map(row => {
            const filteredRow = {};
            filteredHeaders.forEach(header => {
                filteredRow[header] = row[header];
            });
            return filteredRow;
        });

        return {
            headers: filteredHeaders,
            rows: filteredRows,
            totalRows: filteredRows.length
        };
    }

    /**
     * 导出数据为Excel
     * @param {Array} columns - 列配置
     * @param {Array} rows - 行数据
     * @param {string} filename - 文件名
     */
    exportToExcel(columns, rows, filename = '外呼数据.xlsx') {
        if (!rows || rows.length === 0) {
            toast.warning('没有数据可导出');
            return;
        }

        // 构建导出数据
        const exportData = [];
        
        // 添加表头
        const headers = columns.map(col => col.name);
        exportData.push(headers);

        // 添加数据行
        rows.forEach(row => {
            const rowData = columns.map(col => row[col.key] || '');
            exportData.push(rowData);
        });

        // 创建工作簿
        const worksheet = XLSX.utils.aoa_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, '外呼数据');

        // 下载文件
        XLSX.writeFile(workbook, filename);
        toast.success('导出成功');
    }

    /**
     * 获取Excel文件信息
     * @param {File} file - Excel文件
     * @returns {Object} - 文件信息
     */
    getFileInfo(file) {
        return {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            formattedSize: TaskUtils.formatFileSize(file.size),
            extension: file.name.split('.').pop().toLowerCase()
        };
    }

    /**
     * 验证文件类型
     * @param {File} file - 文件对象
     * @returns {boolean} - 是否为有效的Excel文件
     */
    validateFileType(file) {
        const validExtensions = ['xlsx', 'xls'];
        const extension = file.name.split('.').pop().toLowerCase();
        
        if (!validExtensions.includes(extension)) {
            toast.error('只支持 .xlsx 和 .xls 格式的Excel文件');
            return false;
        }

        return true;
    }

    /**
     * 验证文件大小
     * @param {File} file - 文件对象
     * @param {number} maxSize - 最大文件大小（字节）
     * @returns {boolean} - 是否在允许范围内
     */
    validateFileSize(file, maxSize = 10 * 1024 * 1024) { // 默认10MB
        if (file.size > maxSize) {
            toast.error(`文件大小不能超过 ${TaskUtils.formatFileSize(maxSize)}`);
            return false;
        }

        return true;
    }
}

// 导出到全局
window.ExcelHandler = ExcelHandler;
