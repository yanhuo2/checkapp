// 绩效分析图表系统
const performanceChartsSystem = {
    // 图表配置
    chartConfig: {
        colors: {
            primary: '#667eea',
            secondary: '#764ba2',
            success: '#4CAF50',
            warning: '#FF9800',
            danger: '#f44336',
            info: '#2196F3',
            light: '#f8f9fa',
            dark: '#343a40'
        },
        gradients: {
            primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            success: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
            warning: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)',
            danger: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)'
        }
    },

    // 初始化图表系统
    init() {
        this.createStyleSheet();
        this.bindEvents();
    },

    // 创建样式表
    createStyleSheet() {
        const style = document.createElement('style');
        style.textContent = `
            .chart-container {
                position: relative;
                padding: 1rem;
                background: white;
                border-radius: 12px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                margin-bottom: 1.5rem;
            }
            
            .chart-title {
                font-size: 1.1rem;
                font-weight: 600;
                color: #333;
                margin-bottom: 1rem;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .chart-svg {
                width: 100%;
                height: auto;
                display: block;
            }
            
            .chart-tooltip {
                position: absolute;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 0.5rem;
                border-radius: 4px;
                font-size: 0.875rem;
                pointer-events: none;
                z-index: 1000;
                opacity: 0;
                transition: opacity 0.2s ease;
            }
            
            .chart-legend {
                display: flex;
                flex-wrap: wrap;
                gap: 1rem;
                margin-top: 1rem;
                justify-content: center;
            }
            
            .legend-item {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-size: 0.875rem;
            }
            
            .legend-color {
                width: 12px;
                height: 12px;
                border-radius: 2px;
            }
            
            .chart-controls {
                display: flex;
                gap: 0.5rem;
                margin-bottom: 1rem;
            }
            
            .chart-btn {
                padding: 0.25rem 0.75rem;
                border: 1px solid #dee2e6;
                background: white;
                border-radius: 20px;
                font-size: 0.875rem;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .chart-btn.active {
                background: #667eea;
                color: white;
                border-color: #667eea;
            }
            
            .chart-btn:hover {
                border-color: #667eea;
                color: #667eea;
            }
            
            .animated-bar {
                transition: all 0.5s ease;
            }
            
            .animated-circle {
                transition: all 0.3s ease;
            }
        `;
        document.head.appendChild(style);
    },

    // 绩效趋势线图
    createPerformanceTrendChart(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const defaultOptions = {
            width: 800,
            height: 300,
            margin: { top: 20, right: 30, bottom: 40, left: 50 },
            showGrid: true,
            showPoints: true,
            animated: true
        };

        const config = { ...defaultOptions, ...options };
        
        container.innerHTML = `
            <div class="chart-title">
                <i class="fas fa-chart-line text-primary"></i>
                ${config.title || '绩效趋势分析'}
            </div>
            <div class="chart-controls">
                <button class="chart-btn active" onclick="performanceChartsSystem.updateTrendChart('${containerId}', 'performance')">绩效分数</button>
                <button class="chart-btn" onclick="performanceChartsSystem.updateTrendChart('${containerId}', 'workload')">工作量</button>
                <button class="chart-btn" onclick="performanceChartsSystem.updateTrendChart('${containerId}', 'efficiency')">效率</button>
            </div>
            <svg class="chart-svg" viewBox="0 0 ${config.width} ${config.height}">
                <defs>
                    <linearGradient id="trendGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:${this.chartConfig.colors.primary};stop-opacity:0.3"/>
                        <stop offset="100%" style="stop-color:${this.chartConfig.colors.primary};stop-opacity:0"/>
                    </linearGradient>
                </defs>
                <g class="chart-content"></g>
            </svg>
            <div class="chart-tooltip"></div>
        `;

        this.renderTrendChart(containerId, data, config);
    },

    // 渲染趋势图
    renderTrendChart(containerId, data, config) {
        const svg = document.querySelector(`#${containerId} .chart-content`);
        const tooltip = document.querySelector(`#${containerId} .chart-tooltip`);
        
        if (!svg || !data || !data.length) return;

        const { width, height, margin } = config;
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        // 清空内容
        svg.innerHTML = '';

        // 计算比例
        const xStep = chartWidth / (data.length - 1);
        const maxValue = Math.max(...data.map(d => d.value));
        const minValue = Math.min(...data.map(d => d.value));
        const yScale = chartHeight / (maxValue - minValue);

        // 绘制网格
        if (config.showGrid) {
            this.drawGrid(svg, margin, chartWidth, chartHeight, data.length, 5);
        }

        // 绘制坐标轴
        this.drawAxes(svg, margin, chartWidth, chartHeight, data, maxValue, minValue);

        // 绘制面积图
        const pathData = data.map((d, i) => {
            const x = margin.left + i * xStep;
            const y = margin.top + chartHeight - (d.value - minValue) * yScale;
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        }).join(' ');

        const areaPath = `${pathData} L ${margin.left + (data.length - 1) * xStep} ${margin.top + chartHeight} L ${margin.left} ${margin.top + chartHeight} Z`;

        const area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        area.setAttribute('d', areaPath);
        area.setAttribute('fill', 'url(#trendGradient)');
        svg.appendChild(area);

        // 绘制线条
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', pathData);
        line.setAttribute('stroke', this.chartConfig.colors.primary);
        line.setAttribute('stroke-width', '3');
        line.setAttribute('fill', 'none');
        
        if (config.animated) {
            const length = line.getTotalLength();
            line.style.strokeDasharray = length + ' ' + length;
            line.style.strokeDashoffset = length;
            line.animate([
                { strokeDashoffset: length },
                { strokeDashoffset: 0 }
            ], {
                duration: 2000,
                easing: 'ease-out'
            });
        }
        
        svg.appendChild(line);

        // 绘制数据点
        if (config.showPoints) {
            data.forEach((d, i) => {
                const x = margin.left + i * xStep;
                const y = margin.top + chartHeight - (d.value - minValue) * yScale;
                
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', x);
                circle.setAttribute('cy', y);
                circle.setAttribute('r', '4');
                circle.setAttribute('fill', this.chartConfig.colors.primary);
                circle.setAttribute('stroke', 'white');
                circle.setAttribute('stroke-width', '2');
                circle.classList.add('animated-circle');
                
                // 添加交互
                circle.addEventListener('mouseenter', (e) => {
                    circle.setAttribute('r', '6');
                    this.showTooltip(tooltip, e, d);
                });
                
                circle.addEventListener('mouseleave', () => {
                    circle.setAttribute('r', '4');
                    this.hideTooltip(tooltip);
                });
                
                if (config.animated) {
                    circle.style.opacity = '0';
                    circle.style.transform = 'scale(0)';
                    setTimeout(() => {
                        circle.animate([
                            { opacity: 0, transform: 'scale(0)' },
                            { opacity: 1, transform: 'scale(1)' }
                        ], {
                            duration: 500,
                            delay: i * 100,
                            fill: 'forwards'
                        });
                    }, 1000);
                }
                
                svg.appendChild(circle);
            });
        }
    },

    // 绘制网格
    drawGrid(svg, margin, width, height, xTicks, yTicks) {
        const grid = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        grid.setAttribute('class', 'chart-grid');
        
        // 垂直网格线
        for (let i = 0; i <= xTicks; i++) {
            const x = margin.left + (i * width / xTicks);
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x);
            line.setAttribute('y1', margin.top);
            line.setAttribute('x2', x);
            line.setAttribute('y2', margin.top + height);
            line.setAttribute('stroke', '#e9ecef');
            line.setAttribute('stroke-width', '1');
            grid.appendChild(line);
        }
        
        // 水平网格线
        for (let i = 0; i <= yTicks; i++) {
            const y = margin.top + (i * height / yTicks);
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', margin.left);
            line.setAttribute('y1', y);
            line.setAttribute('x2', margin.left + width);
            line.setAttribute('y2', y);
            line.setAttribute('stroke', '#e9ecef');
            line.setAttribute('stroke-width', '1');
            grid.appendChild(line);
        }
        
        svg.appendChild(grid);
    },

    // 绘制坐标轴
    drawAxes(svg, margin, width, height, data, maxValue, minValue) {
        // X轴
        const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        xAxis.setAttribute('x1', margin.left);
        xAxis.setAttribute('y1', margin.top + height);
        xAxis.setAttribute('x2', margin.left + width);
        xAxis.setAttribute('y2', margin.top + height);
        xAxis.setAttribute('stroke', '#6c757d');
        xAxis.setAttribute('stroke-width', '2');
        svg.appendChild(xAxis);

        // Y轴
        const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        yAxis.setAttribute('x1', margin.left);
        yAxis.setAttribute('y1', margin.top);
        yAxis.setAttribute('x2', margin.left);
        yAxis.setAttribute('y2', margin.top + height);
        yAxis.setAttribute('stroke', '#6c757d');
        yAxis.setAttribute('stroke-width', '2');
        svg.appendChild(yAxis);

        // X轴标签
        data.forEach((d, i) => {
            if (i % Math.ceil(data.length / 6) === 0) {
                const x = margin.left + i * (width / (data.length - 1));
                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', x);
                text.setAttribute('y', margin.top + height + 20);
                text.setAttribute('text-anchor', 'middle');
                text.setAttribute('font-size', '12');
                text.setAttribute('fill', '#6c757d');
                text.textContent = d.label;
                svg.appendChild(text);
            }
        });

        // Y轴标签
        for (let i = 0; i <= 5; i++) {
            const value = minValue + (maxValue - minValue) * (i / 5);
            const y = margin.top + height - (i * height / 5);
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', margin.left - 10);
            text.setAttribute('y', y + 4);
            text.setAttribute('text-anchor', 'end');
            text.setAttribute('font-size', '12');
            text.setAttribute('fill', '#6c757d');
            text.textContent = Math.round(value);
            svg.appendChild(text);
        }
    },

    // 创建团队绩效雷达图
    createRadarChart(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const defaultOptions = {
            width: 300,
            height: 300,
            radius: 120,
            levels: 5
        };

        const config = { ...defaultOptions, ...options };
        const centerX = config.width / 2;
        const centerY = config.height / 2;

        container.innerHTML = `
            <div class="chart-title">
                <i class="fas fa-radar-chart text-success"></i>
                ${config.title || '综合能力雷达图'}
            </div>
            <svg class="chart-svg" viewBox="0 0 ${config.width} ${config.height}">
                <defs>
                    <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:${this.chartConfig.colors.primary};stop-opacity:0.3"/>
                        <stop offset="100%" style="stop-color:${this.chartConfig.colors.secondary};stop-opacity:0.1"/>
                    </linearGradient>
                </defs>
                <g class="radar-grid"></g>
                <g class="radar-data"></g>
                <g class="radar-labels"></g>
            </svg>
            <div class="chart-legend"></div>
        `;

        this.renderRadarChart(containerId, data, config);
    },

    // 渲染雷达图
    renderRadarChart(containerId, data, config) {
        const container = document.getElementById(containerId);
        const gridGroup = container.querySelector('.radar-grid');
        const dataGroup = container.querySelector('.radar-data');
        const labelsGroup = container.querySelector('.radar-labels');
        
        const { width, height, radius, levels } = config;
        const centerX = width / 2;
        const centerY = height / 2;
        const angleStep = (2 * Math.PI) / data.metrics.length;

        // 绘制雷达网格
        for (let level = 1; level <= levels; level++) {
            const r = (radius * level) / levels;
            const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
            
            const points = data.metrics.map((_, i) => {
                const angle = i * angleStep - Math.PI / 2;
                const x = centerX + r * Math.cos(angle);
                const y = centerY + r * Math.sin(angle);
                return `${x},${y}`;
            }).join(' ');
            
            polygon.setAttribute('points', points);
            polygon.setAttribute('fill', 'none');
            polygon.setAttribute('stroke', level === levels ? '#dee2e6' : '#f8f9fa');
            polygon.setAttribute('stroke-width', level === levels ? '2' : '1');
            gridGroup.appendChild(polygon);
        }

        // 绘制轴线
        data.metrics.forEach((_, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', centerX);
            line.setAttribute('y1', centerY);
            line.setAttribute('x2', x);
            line.setAttribute('y2', y);
            line.setAttribute('stroke', '#dee2e6');
            line.setAttribute('stroke-width', '1');
            gridGroup.appendChild(line);
        });

        // 绘制数据多边形
        const dataPoints = data.metrics.map((metric, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const value = Math.min(metric.value / 100, 1); // 标准化到0-1
            const r = radius * value;
            const x = centerX + r * Math.cos(angle);
            const y = centerY + r * Math.sin(angle);
            return `${x},${y}`;
        }).join(' ');

        const dataPolygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        dataPolygon.setAttribute('points', dataPoints);
        dataPolygon.setAttribute('fill', 'url(#radarGradient)');
        dataPolygon.setAttribute('stroke', this.chartConfig.colors.primary);
        dataPolygon.setAttribute('stroke-width', '2');
        dataGroup.appendChild(dataPolygon);

        // 绘制数据点
        data.metrics.forEach((metric, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const value = Math.min(metric.value / 100, 1);
            const r = radius * value;
            const x = centerX + r * Math.cos(angle);
            const y = centerY + r * Math.sin(angle);
            
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', x);
            circle.setAttribute('cy', y);
            circle.setAttribute('r', '4');
            circle.setAttribute('fill', this.chartConfig.colors.primary);
            circle.setAttribute('stroke', 'white');
            circle.setAttribute('stroke-width', '2');
            dataGroup.appendChild(circle);
        });

        // 绘制标签
        data.metrics.forEach((metric, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const labelR = radius + 20;
            const x = centerX + labelR * Math.cos(angle);
            const y = centerY + labelR * Math.sin(angle);
            
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x);
            text.setAttribute('y', y);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'middle');
            text.setAttribute('font-size', '12');
            text.setAttribute('font-weight', '500');
            text.setAttribute('fill', '#495057');
            text.textContent = metric.name;
            labelsGroup.appendChild(text);
        });
    },

    // 创建工作量分布饼图
    createWorkloadPieChart(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const defaultOptions = {
            width: 300,
            height: 300,
            radius: 100,
            innerRadius: 40
        };

        const config = { ...defaultOptions, ...options };

        container.innerHTML = `
            <div class="chart-title">
                <i class="fas fa-chart-pie text-warning"></i>
                ${config.title || '工作量分布'}
            </div>
            <svg class="chart-svg" viewBox="0 0 ${config.width} ${config.height}">
                <g class="pie-chart"></g>
            </svg>
            <div class="chart-legend"></div>
        `;

        this.renderPieChart(containerId, data, config);
    },

    // 渲染饼图
    renderPieChart(containerId, data, config) {
        const container = document.getElementById(containerId);
        const chartGroup = container.querySelector('.pie-chart');
        const legendContainer = container.querySelector('.chart-legend');
        
        const { width, height, radius, innerRadius } = config;
        const centerX = width / 2;
        const centerY = height / 2;
        
        const total = data.reduce((sum, d) => sum + d.value, 0);
        let currentAngle = 0;
        
        const colors = [
            this.chartConfig.colors.primary,
            this.chartConfig.colors.success,
            this.chartConfig.colors.warning,
            this.chartConfig.colors.danger,
            this.chartConfig.colors.info
        ];

        // 创建图例
        legendContainer.innerHTML = data.map((d, i) => `
            <div class="legend-item">
                <div class="legend-color" style="background-color: ${colors[i % colors.length]}"></div>
                <span>${d.name}: ${d.value} (${Math.round(d.value / total * 100)}%)</span>
            </div>
        `).join('');

        // 绘制扇形
        data.forEach((d, i) => {
            const percentage = d.value / total;
            const angle = percentage * 2 * Math.PI;
            
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            
            const x1 = centerX + radius * Math.cos(startAngle);
            const y1 = centerY + radius * Math.sin(startAngle);
            const x2 = centerX + radius * Math.cos(endAngle);
            const y2 = centerY + radius * Math.sin(endAngle);
            
            const largeArcFlag = angle > Math.PI ? 1 : 0;
            
            let pathData = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
            
            // 如果有内圆，创建环形
            if (innerRadius > 0) {
                const ix1 = centerX + innerRadius * Math.cos(startAngle);
                const iy1 = centerY + innerRadius * Math.sin(startAngle);
                const ix2 = centerX + innerRadius * Math.cos(endAngle);
                const iy2 = centerY + innerRadius * Math.sin(endAngle);
                
                pathData = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${ix1} ${iy1} Z`;
            }
            
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', pathData);
            path.setAttribute('fill', colors[i % colors.length]);
            path.setAttribute('stroke', 'white');
            path.setAttribute('stroke-width', '2');
            path.style.cursor = 'pointer';
            
            // 添加动画
            path.style.transformOrigin = `${centerX}px ${centerY}px`;
            path.addEventListener('mouseenter', () => {
                path.style.transform = 'scale(1.05)';
            });
            path.addEventListener('mouseleave', () => {
                path.style.transform = 'scale(1)';
            });
            
            chartGroup.appendChild(path);
            currentAngle += angle;
        });
    },

    // 创建绩效对比柱状图
    createComparisonBarChart(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const defaultOptions = {
            width: 600,
            height: 300,
            margin: { top: 20, right: 30, bottom: 60, left: 60 },
            barPadding: 0.1
        };

        const config = { ...defaultOptions, ...options };

        container.innerHTML = `
            <div class="chart-title">
                <i class="fas fa-chart-bar text-info"></i>
                ${config.title || '绩效对比分析'}
            </div>
            <svg class="chart-svg" viewBox="0 0 ${config.width} ${config.height}">
                <g class="bar-chart"></g>
            </svg>
        `;

        this.renderBarChart(containerId, data, config);
    },

    // 渲染柱状图
    renderBarChart(containerId, data, config) {
        const container = document.getElementById(containerId);
        const chartGroup = container.querySelector('.bar-chart');
        
        const { width, height, margin, barPadding } = config;
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;
        
        const maxValue = Math.max(...data.map(d => Math.max(...d.values)));
        const barWidth = (chartWidth / data.length) * (1 - barPadding);
        const barGroupWidth = chartWidth / data.length;
        
        // 绘制坐标轴
        this.drawAxes(chartGroup, margin, chartWidth, chartHeight, data, maxValue, 0);
        
        // 绘制柱状图
        data.forEach((item, i) => {
            const x = margin.left + i * barGroupWidth + (barGroupWidth - barWidth) / 2;
            
            item.values.forEach((value, j) => {
                const barHeight = (value / maxValue) * chartHeight;
                const y = margin.top + chartHeight - barHeight;
                const barSegmentWidth = barWidth / item.values.length;
                const barX = x + j * barSegmentWidth;
                
                const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                rect.setAttribute('x', barX);
                rect.setAttribute('y', y);
                rect.setAttribute('width', barSegmentWidth);
                rect.setAttribute('height', barHeight);
                rect.setAttribute('fill', j === 0 ? this.chartConfig.colors.primary : this.chartConfig.colors.success);
                rect.classList.add('animated-bar');
                
                // 添加动画
                rect.style.height = '0';
                rect.style.y = margin.top + chartHeight;
                setTimeout(() => {
                    rect.animate([
                        { height: '0', y: margin.top + chartHeight },
                        { height: barHeight, y: y }
                    ], {
                        duration: 800,
                        delay: i * 100,
                        easing: 'ease-out',
                        fill: 'forwards'
                    });
                }, 200);
                
                chartGroup.appendChild(rect);
            });
            
            // 添加标签
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x + barWidth / 2);
            text.setAttribute('y', margin.top + chartHeight + 20);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('font-size', '12');
            text.setAttribute('fill', '#6c757d');
            text.textContent = item.name;
            chartGroup.appendChild(text);
        });
    },

    // 显示工具提示
    showTooltip(tooltip, event, data) {
        tooltip.style.opacity = '1';
        tooltip.style.left = (event.pageX + 10) + 'px';
        tooltip.style.top = (event.pageY - 10) + 'px';
        tooltip.innerHTML = `
            <div><strong>${data.label}</strong></div>
            <div>值: ${data.value}</div>
            ${data.description ? `<div>${data.description}</div>` : ''}
        `;
    },

    // 隐藏工具提示
    hideTooltip(tooltip) {
        tooltip.style.opacity = '0';
    },

    // 更新趋势图
    updateTrendChart(containerId, type) {
        const container = document.getElementById(containerId);
        const buttons = container.querySelectorAll('.chart-btn');
        
        buttons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        // 根据类型生成不同的数据
        let data = [];
        switch (type) {
            case 'performance':
                data = this.generatePerformanceData();
                break;
            case 'workload':
                data = this.generateWorkloadData();
                break;
            case 'efficiency':
                data = this.generateEfficiencyData();
                break;
        }
        
        this.renderTrendChart(containerId, data, {
            width: 800,
            height: 300,
            margin: { top: 20, right: 30, bottom: 40, left: 50 },
            showGrid: true,
            showPoints: true,
            animated: true
        });
    },

    // 生成示例数据
    generatePerformanceData() {
        return Array.from({ length: 12 }, (_, i) => ({
            label: `${i + 1}月`,
            value: 75 + Math.random() * 20,
            description: `第${i + 1}个月的绩效表现`
        }));
    },

    generateWorkloadData() {
        return Array.from({ length: 12 }, (_, i) => ({
            label: `${i + 1}月`,
            value: 80 + Math.random() * 30,
            description: `第${i + 1}个月的工作量`
        }));
    },

    generateEfficiencyData() {
        return Array.from({ length: 12 }, (_, i) => ({
            label: `${i + 1}月`,
            value: 70 + Math.random() * 25,
            description: `第${i + 1}个月的工作效率`
        }));
    },

    // 绑定事件
    bindEvents() {
        // 窗口大小变化时重新渲染图表
        window.addEventListener('resize', this.debounce(() => {
            this.refreshAllCharts();
        }, 300));
    },

    // 防抖函数
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // 刷新所有图表
    refreshAllCharts() {
        // 重新渲染页面上的所有图表
        const chartContainers = document.querySelectorAll('[data-chart-type]');
        chartContainers.forEach(container => {
            const chartType = container.getAttribute('data-chart-type');
            // 根据图表类型重新渲染
        });
    }
};

// 导出系统
if (typeof module !== 'undefined' && module.exports) {
    module.exports = performanceChartsSystem;
}

// 全局访问
window.performanceChartsSystem = performanceChartsSystem;
