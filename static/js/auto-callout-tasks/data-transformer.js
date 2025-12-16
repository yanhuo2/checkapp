/**
 * 数据转换模块
 * 提供各种数据转换功能
 */

class DataTransformer {
    constructor() {
        // 转换函数注册表
        this.transformers = {
            'idCardToGender': this.idCardToGender.bind(this),
            'idCardToTitle': this.idCardToTitle.bind(this),
            'idCardToAge': this.idCardToAge.bind(this),
            'idCardToBirth': this.idCardToBirth.bind(this),
            'genderToTitle': this.genderToTitle.bind(this),
            'phoneFormat': this.phoneFormat.bind(this),
            'uppercase': this.uppercase.bind(this),
            'lowercase': this.lowercase.bind(this),
            'trim': this.trim.bind(this),
            'customJs': this.customJs.bind(this)
        };

        // 自定义JS转换的代码存储
        this.customJsCode = '';
        this.customJsRowData = null;

        // 转换类型配置
        this.transformTypes = [
            {
                id: 'idCardToGender',
                name: '身份证转性别',
                description: '从身份证号提取性别（男/女）',
                category: 'idCard'
            },
            {
                id: 'idCardToTitle',
                name: '身份证转称呼',
                description: '从身份证号提取性别称呼（先生/女士）',
                category: 'idCard'
            },
            {
                id: 'idCardToAge',
                name: '身份证转年龄',
                description: '从身份证号计算年龄',
                category: 'idCard'
            },
            {
                id: 'idCardToBirth',
                name: '身份证转生日',
                description: '从身份证号提取出生日期',
                category: 'idCard'
            },
            {
                id: 'phoneFormat',
                name: '格式化电话号码',
                description: '移除电话号码中的非数字字符',
                category: 'phone'
            },
            {
                id: 'uppercase',
                name: '转换为大写',
                description: '将文本转换为大写字母',
                category: 'text'
            },
            {
                id: 'lowercase',
                name: '转换为小写',
                description: '将文本转换为小写字母',
                category: 'text'
            },
            {
                id: 'trim',
                name: '去除空格',
                description: '去除文本首尾空格',
                category: 'text'
            },
            {
                id: 'genderToTitle',
                name: '性别转称呼',
                description: '将性别（男/女）转换为称呼（先生/女士）',
                category: 'gender'
            },
            {
                id: 'customJs',
                name: '自定义JS转换',
                description: '使用自定义JavaScript表达式进行数据转换',
                category: 'custom'
            }
        ];
    }

    /**
     * 获取所有转换类型
     */
    getTransformTypes() {
        return this.transformTypes;
    }

    /**
     * 获取指定分类的转换类型
     */
    getTransformTypesByCategory(category) {
        return this.transformTypes.filter(t => t.category === category);
    }

    /**
     * 身份证转性别
     */
    idCardToGender(value) {
        const gender = TaskUtils.extractGenderFromIdCard(value);
        if (!gender) return '';
        return gender === 'male' ? '男' : '女';
    }

    /**
     * 身份证转称呼
     */
    idCardToTitle(value) {
        const gender = TaskUtils.extractGenderFromIdCard(value);
        return TaskUtils.getGenderTitle(gender);
    }

    /**
     * 身份证转年龄
     */
    idCardToAge(value) {
        const age = TaskUtils.extractAgeFromIdCard(value);
        return age !== null ? age : '';
    }

    /**
     * 身份证转生日
     */
    idCardToBirth(value) {
        return TaskUtils.extractBirthFromIdCard(value);
    }

    /**
     * 格式化电话号码
     */
    phoneFormat(value) {
        return TaskUtils.formatPhone(value);
    }

    /**
     * 转换为大写
     */
    uppercase(value) {
        return value ? String(value).toUpperCase() : '';
    }

    /**
     * 转换为小写
     */
    lowercase(value) {
        return value ? String(value).toLowerCase() : '';
    }

    /**
     * 去除空格
     */
    trim(value) {
        return value ? String(value).trim() : '';
    }

    /**
     * 性别转称呼
     * 男 -> 先生，女 -> 女士
     */
    genderToTitle(value) {
        if (!value) return '';
        const v = String(value).trim();
        if (v === '男' || v === 'male' || v === 'M' || v === 'm') {
            return '先生';
        } else if (v === '女' || v === 'female' || v === 'F' || v === 'f') {
            return '女士';
        }
        return '';
    }

    /**
     * 自定义JS转换
     * @param {any} value - 源列的值
     * @returns {any} - 转换后的值
     */
    customJs(value) {
        if (!this.customJsCode) {
            console.warn('未设置自定义JS代码');
            return value;
        }

        try {
            // 构建执行上下文
            // value: 源列的值
            // row: 当前行的完整数据
            const row = this.customJsRowData || {};
            
            // 创建一个安全的函数执行环境
            const func = new Function('value', 'row', `
                "use strict";
                try {
                    ${this.customJsCode}
                } catch(e) {
                    console.error('自定义JS执行错误:', e);
                    return value;
                }
            `);
            
            return func(value, row);
        } catch (error) {
            console.error('自定义JS转换失败:', error);
            return '';
        }
    }

    /**
     * 设置自定义JS代码
     * @param {string} code - JavaScript代码
     */
    setCustomJsCode(code) {
        this.customJsCode = code;
    }

    /**
     * 设置当前行数据（供自定义JS使用）
     * @param {Object} rowData - 行数据对象
     */
    setCustomJsRowData(rowData) {
        this.customJsRowData = rowData;
    }

    /**
     * 执行转换
     * @param {string} transformType - 转换类型ID
     * @param {any} value - 要转换的值
     * @returns {any} - 转换后的值
     */
    transform(transformType, value) {
        const transformer = this.transformers[transformType];
        if (!transformer) {
            console.error(`未知的转换类型: ${transformType}`);
            return value;
        }

        try {
            return transformer(value);
        } catch (error) {
            console.error(`转换失败 [${transformType}]:`, error);
            return '';
        }
    }

    /**
     * 批量转换列数据
     * @param {Array} rows - 数据行数组
     * @param {string} sourceColumnKey - 源列key
     * @param {string} transformType - 转换类型
     * @returns {Array} - 转换后的值数组
     */
    transformColumn(rows, sourceColumnKey, transformType) {
        const results = [];
        let successCount = 0;
        let failCount = 0;

        rows.forEach((row, index) => {
            const sourceValue = row[sourceColumnKey];
            const transformedValue = this.transform(transformType, sourceValue);
            
            results.push(transformedValue);

            if (transformedValue !== '' && transformedValue !== null && transformedValue !== undefined) {
                successCount++;
            } else {
                failCount++;
            }
        });

        console.log(`转换完成: 成功${successCount}条, 失败${failCount}条`);

        return {
            values: results,
            successCount: successCount,
            failCount: failCount,
            totalCount: rows.length
        };
    }

    /**
     * 应用转换到表格数据
     * @param {Array} rows - 数据行数组
     * @param {string} sourceColumnKey - 源列key
     * @param {string} transformType - 转换类型
     * @param {string} outputMode - 输出模式：'new' 或 'overwrite'
     * @param {string} targetColumnKey - 目标列key（overwrite模式使用）
     * @param {string} newColumnName - 新列名（new模式使用）
     * @returns {Object} - 处理结果
     */
    applyTransform(rows, sourceColumnKey, transformType, outputMode, targetColumnKey = null, newColumnName = '') {
        // 执行转换
        const transformResult = this.transformColumn(rows, sourceColumnKey, transformType);

        // 应用转换结果
        if (outputMode === 'new') {
            // 插入新列
            const newColumnKey = 'col_' + Date.now();
            rows.forEach((row, index) => {
                row[newColumnKey] = transformResult.values[index];
            });

            return {
                mode: 'new',
                columnKey: newColumnKey,
                columnName: newColumnName || '转换结果',
                ...transformResult
            };

        } else if (outputMode === 'overwrite') {
            // 覆盖现有列
            if (!targetColumnKey) {
                throw new Error('覆盖模式需要指定目标列');
            }

            rows.forEach((row, index) => {
                row[targetColumnKey] = transformResult.values[index];
            });

            return {
                mode: 'overwrite',
                columnKey: targetColumnKey,
                ...transformResult
            };
        }

        throw new Error('未知的输出模式: ' + outputMode);
    }

    /**
     * 验证转换配置
     * @param {Object} config - 转换配置
     * @returns {Object} - 验证结果
     */
    validateTransformConfig(config) {
        const errors = [];

        // 验证源列
        if (!config.sourceColumn) {
            errors.push('请选择源列');
        }

        // 验证转换类型
        if (!config.transformType) {
            errors.push('请选择转换类型');
        }

        // 验证输出模式
        if (!config.outputMode) {
            errors.push('请选择输出方式');
        }

        // 如果是覆盖模式，验证目标列
        if (config.outputMode === 'overwrite' && !config.targetColumn) {
            errors.push('请选择要覆盖的目标列');
        }

        // 如果是新建模式，验证新列名
        if (config.outputMode === 'new' && !config.newColumnName) {
            errors.push('请输入新列名');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * 获取转换预览
     * @param {Array} rows - 数据行（取前几行）
     * @param {string} sourceColumnKey - 源列key
     * @param {string} transformType - 转换类型
     * @param {number} previewCount - 预览行数
     * @returns {Array} - 预览数据
     */
    getTransformPreview(rows, sourceColumnKey, transformType, previewCount = 5) {
        const previewRows = rows.slice(0, previewCount);
        const preview = [];

        previewRows.forEach((row, index) => {
            const sourceValue = row[sourceColumnKey];
            const transformedValue = this.transform(transformType, sourceValue);
            
            preview.push({
                rowIndex: index,
                sourceValue: sourceValue,
                transformedValue: transformedValue,
                success: transformedValue !== '' && transformedValue !== null && transformedValue !== undefined
            });
        });

        return preview;
    }

    /**
     * 注册自定义转换函数
     * @param {string} id - 转换类型ID
     * @param {string} name - 转换类型名称
     * @param {Function} transformer - 转换函数
     * @param {Object} options - 其他选项
     */
    registerTransformer(id, name, transformer, options = {}) {
        this.transformers[id] = transformer;
        
        this.transformTypes.push({
            id: id,
            name: name,
            description: options.description || '',
            category: options.category || 'custom'
        });

        console.log(`已注册转换器: ${name}`);
    }

    /**
     * 批量应用多个转换
     * @param {Array} rows - 数据行
     * @param {Array} transforms - 转换配置数组
     * @returns {Object} - 批量转换结果
     */
    batchTransform(rows, transforms) {
        const results = [];
        let totalSuccess = 0;
        let totalFail = 0;

        transforms.forEach(config => {
            try {
                const result = this.applyTransform(
                    rows,
                    config.sourceColumn,
                    config.transformType,
                    config.outputMode,
                    config.targetColumn,
                    config.newColumnName
                );
                
                results.push({
                    config: config,
                    result: result,
                    success: true
                });

                totalSuccess += result.successCount;
                totalFail += result.failCount;

            } catch (error) {
                results.push({
                    config: config,
                    error: error.message,
                    success: false
                });
            }
        });

        return {
            results: results,
            totalSuccess: totalSuccess,
            totalFail: totalFail,
            totalTransforms: transforms.length
        };
    }
}

// 导出到全局
window.DataTransformer = DataTransformer;
