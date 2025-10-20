/**
 * 表格管理模块
 * 负责表格的渲染、编辑、列管理、行管理等功能
 */

class TableManager {
    constructor() {
        this.columns = [
            {
                key: 'phone',
                name: '被叫号码',
                required: true,
                editable: false,
                width: 150
            }
        ];
        this.rows = [];
        
        // 列调整相关
        this.resizingColumn = null;
        this.resizeStartX = 0;
        this.resizeStartWidth = 0;
        
        // 列拖拽相关
        this.draggedColumn = null;
        this.dragOverColumn = null;
    }

    /**
     * 初始化表格
     */
    init() {
        this.renderDataTable();
        this.bindTableEvents();
    }

    /**
     * 渲染数据表格
     */
    renderDataTable() {
        const tableHead = document.querySelector('#dataTable thead');
        const tableBody = document.querySelector('#dataTable tbody');
        
        if (!tableHead || !tableBody) {
            console.error('表格元素未找到');
            return;
        }

        // 渲染表头
        let headerHtml = '<tr>';
        
        this.columns.forEach((column, index) => {
            const isDraggable = column.key !== 'phone';
            const draggableClass = isDraggable ? 'draggable' : '';
            const draggableAttr = isDraggable ? `draggable="true" 
                ondragstart="window.taskManager.tableManager.handleColumnDragStart(event, '${column.key}')"
                ondragover="window.taskManager.tableManager.handleColumnDragOver(event, '${column.key}')"
                ondrop="window.taskManager.tableManager.handleColumnDrop(event, '${column.key}')"
                ondragend="window.taskManager.tableManager.handleColumnDragEnd(event)"` : '';
            
            headerHtml += `
                <th ${draggableAttr} 
                    class="${draggableClass}" 
                    style="width: ${column.width || 150}px; position: relative; text-align: center;">
                    <div style="display: flex; align-items: center; justify-content: center; gap: 8px;">
                        ${column.name}
                        ${column.required ? '<span class="text-danger">*</span>' : ''}
                    </div>
                    ${!column.editable ? `
                        <div class="column-actions">
                            <button class="btn btn-sm btn-outline-primary" onclick="window.taskManager.tableManager.addColumn()" title="添加列">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    ` : `
                        <div class="column-actions">
                            <button class="btn btn-sm btn-outline-primary" onclick="window.taskManager.tableManager.editColumnName('${column.key}')" title="编辑列名">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="window.taskManager.tableManager.deleteColumn('${column.key}')" title="删除列">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `}
                    <div class="resize-handle" 
                         onmousedown="window.taskManager.tableManager.startResize(event, '${column.key}')"></div>
                </th>
            `;
        });
        
        headerHtml += '<th style="width: 100px; text-align: center;">操作</th>';
        headerHtml += '</tr>';
        
        tableHead.innerHTML = headerHtml;

        // 渲染表体
        if (this.rows.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="${this.columns.length + 1}" class="text-center text-muted py-5">
                        <i class="fas fa-inbox fa-3x mb-3 d-block" style="opacity: 0.3;"></i>
                        <p>暂无数据，请添加数据或导入Excel文件</p>
                    </td>
                </tr>
            `;
        } else {
            let bodyHtml = '';
            this.rows.forEach((row, rowIndex) => {
                bodyHtml += '<tr>';
                
                this.columns.forEach(column => {
                    const value = row[column.key] || '';
                    bodyHtml += `
                        <td class="editable-cell">
                            <input 
                                type="text" 
                                value="${value}" 
                                placeholder="${column.name}"
                                onchange="window.taskManager.tableManager.updateCellValue(${rowIndex}, '${column.key}', this.value)"
                            />
                        </td>
                    `;
                });
                
                bodyHtml += `
                    <td style="text-align: center;">
                        <button class="btn btn-sm btn-outline-danger" onclick="window.taskManager.tableManager.deleteRow(${rowIndex})" title="删除行">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                bodyHtml += '</tr>';
            });
            
            tableBody.innerHTML = bodyHtml;
        }
    }

    /**
     * 绑定表格事件
     */
    bindTableEvents() {
        // 绑定列宽调整的全局事件
        document.addEventListener('mousemove', (e) => this.handleResize(e));
        document.addEventListener('mouseup', () => this.stopResize());
    }

    /**
     * 添加行
     */
    addRow() {
        const newRow = {};
        this.columns.forEach(column => {
            newRow[column.key] = '';
        });
        
        this.rows.push(newRow);
        this.renderDataTable();
        
        toast.info('已添加新行');
    }

    /**
     * 删除行
     */
    async deleteRow(rowIndex) {
        const confirmed = await toast.confirm('确定要删除这一行数据吗？', {
            title: '删除数据',
            confirmText: '确定删除',
            cancelText: '取消'
        });
        
        if (!confirmed) {
            return;
        }

        this.rows.splice(rowIndex, 1);
        this.renderDataTable();
        
        toast.success('已删除行数据');
    }

    /**
     * 添加列
     */
    async addColumn() {
        const columnName = await toast.prompt('请输入列名:', '', {
            title: '添加列',
            placeholder: '请输入列名',
            confirmText: '添加',
            cancelText: '取消'
        });
        
        if (!columnName || !columnName.trim()) {
            return;
        }

        const key = 'col_' + Date.now();
        const newColumn = {
            key: key,
            name: columnName.trim(),
            required: false,
            editable: true,
            width: 150
        };

        this.columns.push(newColumn);

        // 为所有行添加新列
        this.rows.forEach(row => {
            row[key] = '';
        });

        this.renderDataTable();
        toast.success('已添加新列');
    }

    /**
     * 删除列
     */
    async deleteColumn(columnKey) {
        const confirmed = await toast.confirm('确定要删除这一列吗？列中的所有数据将丢失。', {
            title: '删除列',
            confirmText: '确定删除',
            cancelText: '取消'
        });
        
        if (!confirmed) {
            return;
        }

        // 从列配置中移除
        this.columns = this.columns.filter(col => col.key !== columnKey);

        // 从所有行中移除该列的数据
        this.rows.forEach(row => {
            delete row[columnKey];
        });

        this.renderDataTable();
        toast.success('已删除列');
    }

    /**
     * 编辑列名
     */
    async editColumnName(columnKey) {
        const column = this.columns.find(col => col.key === columnKey);
        if (!column) return;
        
        const newName = await toast.prompt('请输入新的列名:', column.name, {
            title: '编辑列名',
            placeholder: '请输入新的列名',
            confirmText: '保存',
            cancelText: '取消'
        });
        
        if (!newName || !newName.trim()) {
            return;
        }

        column.name = newName.trim();
        this.renderDataTable();
        
        toast.success('列名已更新');
    }

    /**
     * 更新单元格值
     */
    updateCellValue(rowIndex, columnKey, value) {
        if (this.rows[rowIndex]) {
            this.rows[rowIndex][columnKey] = value;
        }
    }

    /**
     * 清空数据
     */
    async clearData() {
        if (this.rows.length === 0) {
            return;
        }
        
        const confirmed = await toast.confirm('确定要清空所有数据吗？此操作不可恢复。', {
            title: '清空数据',
            confirmText: '确定清空',
            cancelText: '取消'
        });
        
        if (!confirmed) {
            return;
        }

        // 重置为默认状态
        this.columns = [
            {
                key: 'phone',
                name: '被叫号码',
                required: true,
                editable: false,
                width: 150
            }
        ];
        this.rows = [];

        this.renderDataTable();
        toast.success('数据已清空');
    }

    /**
     * 设置表格数据
     */
    setTableData(columns, rows) {
        this.columns = columns;
        this.rows = rows;
        this.renderDataTable();
    }

    /**
     * 获取表格数据
     */
    getTableData() {
        return {
            columns: this.columns,
            rows: this.rows
        };
    }

    /**
     * 获取被叫号码列表
     */
    getCalleeNumbers() {
        const phoneColumn = this.columns.find(col => col.key === 'phone');
        if (!phoneColumn) {
            return [];
        }

        return this.rows
            .map(row => row.phone)
            .filter(phone => phone && phone.trim() !== '')
            .map(phone => phone.trim());
    }

    /**
     * 获取CalleeAttributes数据
     */
    getCalleeAttributes() {
        return this.rows.map(row => {
            const attrs = {};
            this.columns.forEach(col => {
                if (col.key !== 'phone' && row[col.key]) {
                    attrs[col.name] = row[col.key];
                }
            });
            return attrs;
        }).filter(attr => Object.keys(attr).length > 0);
    }

    // ==================== 列宽调整功能 ====================

    /**
     * 开始调整列宽
     */
    startResize(event, columnKey) {
        event.preventDefault();
        event.stopPropagation();
        
        const column = this.columns.find(col => col.key === columnKey);
        if (!column) return;

        this.resizingColumn = column;
        this.resizeStartX = event.pageX;
        this.resizeStartWidth = column.width || 150;

        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    }

    /**
     * 处理调整列宽
     */
    handleResize(event) {
        if (!this.resizingColumn) return;

        const diff = event.pageX - this.resizeStartX;
        const newWidth = Math.max(50, this.resizeStartWidth + diff);
        
        this.resizingColumn.width = newWidth;
        
        // 实时更新列宽
        const th = document.querySelector(`th[style*="${this.resizingColumn.key}"]`);
        if (th) {
            th.style.width = newWidth + 'px';
        }
    }

    /**
     * 停止调整列宽
     */
    stopResize() {
        if (this.resizingColumn) {
            this.resizingColumn = null;
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            
            // 重新渲染以确保一致性
            this.renderDataTable();
        }
    }

    // ==================== 列拖拽排序功能 ====================

    /**
     * 开始拖拽列
     */
    handleColumnDragStart(event, columnKey) {
        this.draggedColumn = columnKey;
        event.dataTransfer.effectAllowed = 'move';
        event.target.classList.add('dragging');
    }

    /**
     * 拖拽经过列
     */
    handleColumnDragOver(event, columnKey) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        
        if (this.draggedColumn && this.draggedColumn !== columnKey) {
            this.dragOverColumn = columnKey;
            event.target.classList.add('drag-over');
        }
    }

    /**
     * 放置列
     */
    handleColumnDrop(event, columnKey) {
        event.preventDefault();
        event.stopPropagation();
        
        if (!this.draggedColumn || this.draggedColumn === columnKey) {
            return;
        }

        // 获取拖拽列和目标列的索引
        const dragIndex = this.columns.findIndex(col => col.key === this.draggedColumn);
        const dropIndex = this.columns.findIndex(col => col.key === columnKey);

        if (dragIndex === -1 || dropIndex === -1) {
            return;
        }

        // 交换列的位置
        const draggedCol = this.columns[dragIndex];
        this.columns.splice(dragIndex, 1);
        this.columns.splice(dropIndex, 0, draggedCol);

        this.renderDataTable();
        toast.info('列顺序已调整');
    }

    /**
     * 结束拖拽列
     */
    handleColumnDragEnd(event) {
        event.target.classList.remove('dragging');
        
        // 清除所有 drag-over 类
        document.querySelectorAll('.drag-over').forEach(el => {
            el.classList.remove('drag-over');
        });
        
        this.draggedColumn = null;
        this.dragOverColumn = null;
    }

    /**
     * 获取行数
     */
    getRowCount() {
        return this.rows.length;
    }

    /**
     * 获取列数
     */
    getColumnCount() {
        return this.columns.length;
    }

    /**
     * 验证表格数据
     */
    validateTableData() {
        const errors = [];

        // 检查是否有数据
        if (this.rows.length === 0) {
            errors.push('请至少添加一条数据');
        }

        // 检查电话号码列是否都有值
        const emptyPhones = [];
        this.rows.forEach((row, index) => {
            if (!row.phone || row.phone.trim() === '') {
                emptyPhones.push(index + 1);
            }
        });

        if (emptyPhones.length > 0) {
            errors.push(`第 ${emptyPhones.join(', ')} 行的被叫号码为空`);
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
}

// 导出到全局
window.TableManager = TableManager;
