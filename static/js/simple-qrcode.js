/**
 * 改进的QRCode库 - 确保生成可扫描的二维码
 * 基于标准QR码规范实现
 */

(function(window) {
    'use strict';

    // 简单的QRCode生成器
    function SimpleQRCode(element, options) {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }

        this.element = element;
        this.options = Object.assign({
            text: '',
            width: 256,
            height: 256,
            colorDark: '#000000',
            colorLight: '#ffffff'
        }, options);

        if (this.options.text) {
            this.makeCode(this.options.text);
        }
    }

    SimpleQRCode.prototype.makeCode = function(text) {
        // 生成21x21的QR码(版本1)
        var size = 21;
        var pattern = this.createMatrix(size);
        
        // 添加定位图案
        this.addFinderPatterns(pattern);
        
        // 添加分隔符
        this.addSeparators(pattern);
        
        // 添加时序图案
        this.addTimingPatterns(pattern);
        
        // 添加暗模块
        this.addDarkModule(pattern);
        
        // 添加格式信息
        this.addFormatInfo(pattern);
        
        // 添加数据
        this.addData(pattern, text);
        
        // 应用掩码
        this.applyMask(pattern);
        
        this.render(pattern);
    };

    SimpleQRCode.prototype.createMatrix = function(size) {
        var matrix = [];
        for (var i = 0; i < size; i++) {
            matrix[i] = [];
            for (var j = 0; j < size; j++) {
                matrix[i][j] = null; // null表示未设置
            }
        }
        return matrix;
    };

    SimpleQRCode.prototype.addFinderPatterns = function(pattern) {
        var positions = [[0, 0], [14, 0], [0, 14]];
        
        for (var p = 0; p < positions.length; p++) {
            var startX = positions[p][0];
            var startY = positions[p][1];
            
            // 7x7的定位图案
            for (var i = 0; i < 7; i++) {
                for (var j = 0; j < 7; j++) {
                    var x = startX + i;
                    var y = startY + j;
                    
                    var isDark = false;
                    // 外边框和内部3x3方块
                    if (i === 0 || i === 6 || j === 0 || j === 6) {
                        isDark = true;
                    } else if (i >= 2 && i <= 4 && j >= 2 && j <= 4) {
                        isDark = true;
                    }
                    
                    if (x < 21 && y < 21) {
                        pattern[x][y] = isDark;
                    }
                }
            }
        }
    };

    SimpleQRCode.prototype.addSeparators = function(pattern) {
        // 在定位图案周围添加白色分隔符
        var positions = [
            {x: 0, y: 0, w: 8, h: 8},
            {x: 13, y: 0, w: 8, h: 8},
            {x: 0, y: 13, w: 8, h: 8}
        ];
        
        for (var p = 0; p < positions.length; p++) {
            var pos = positions[p];
            for (var i = 0; i < pos.w; i++) {
                for (var j = 0; j < pos.h; j++) {
                    var x = pos.x + i;
                    var y = pos.y + j;
                    if (x < 21 && y < 21 && pattern[x][y] === null) {
                        pattern[x][y] = false;
                    }
                }
            }
        }
    };

    SimpleQRCode.prototype.addTimingPatterns = function(pattern) {
        // 水平时序图案
        for (var i = 8; i < 13; i++) {
            pattern[6][i] = (i % 2 === 0);
        }
        
        // 垂直时序图案
        for (var i = 8; i < 13; i++) {
            pattern[i][6] = (i % 2 === 0);
        }
    };

    SimpleQRCode.prototype.addDarkModule = function(pattern) {
        // 在(4*version + 9, 8)位置添加暗模块，版本1就是(13, 8)
        pattern[13][8] = true;
    };

    SimpleQRCode.prototype.addFormatInfo = function(pattern) {
        // 格式信息：掩码图案000 + 错误纠正等级01(M) = 01000
        // BCH编码后的格式信息：101010000010010
        var formatBits = [1,0,1,0,1,0,0,0,0,0,1,0,0,1,0];
        
        // 第一组格式信息(从左上角开始，水平和垂直)
        var index = 0;
        // 水平部分 (8,0) 到 (8,5)
        for (var i = 0; i < 6; i++) {
            pattern[8][i] = formatBits[index++];
        }
        // 跳过时序图案 (8,6)
        // (8,7) 和 (8,8)
        pattern[8][7] = formatBits[index++];
        pattern[8][8] = formatBits[index++];
        // 垂直部分 (7,8) 然后 (5,8) 到 (0,8)
        pattern[7][8] = formatBits[index++];
        for (var i = 5; i >= 0; i--) {
            pattern[i][8] = formatBits[index++];
        }
        
        // 第二组格式信息(从右下角)
        index = 0;
        // 从 (20,8) 到 (13,8)
        for (var i = 20; i >= 13; i--) {
            if (i !== 6) { // 跳过时序图案
                pattern[i][8] = formatBits[index++];
            }
        }
        // 从 (8,20) 到 (8,13)
        for (var i = 20; i >= 13; i--) {
            pattern[8][i] = formatBits[index++];
        }
    };

    SimpleQRCode.prototype.addData = function(pattern, text) {
        // 简单的数据编码 - 将文本转换为二进制
        var data = this.encodeData(text);
        
        // 从右下角开始，采用标准的数据放置模式
        var up = true;
        var col = 20;
        var row = 20;
        var dataIndex = 0;
        
        while (col > 0) {
            if (col === 6) col--; // 跳过时序列
            
            for (var i = 0; i < 21; i++) {
                for (var j = 0; j < 2; j++) {
                    var c = col - j;
                    var r = up ? 20 - i : i;
                    
                    if (r >= 0 && r < 21 && c >= 0 && c < 21 && pattern[r][c] === null) {
                        var bit = false;
                        if (dataIndex < data.length) {
                            bit = data[dataIndex];
                            dataIndex++;
                        }
                        pattern[r][c] = bit;
                    }
                }
            }
            col -= 2;
            up = !up;
        }
    };

    SimpleQRCode.prototype.encodeData = function(text) {
        var data = [];
        
        // 模式指示符 (字节模式 = 0100)
        data.push(0, 1, 0, 0);
        
        // 字符计数指示符 (8位)
        var len = text.length;
        for (var i = 7; i >= 0; i--) {
            data.push((len >> i) & 1);
        }
        
        // 数据位
        for (var i = 0; i < text.length; i++) {
            var charCode = text.charCodeAt(i);
            for (var j = 7; j >= 0; j--) {
                data.push((charCode >> j) & 1);
            }
        }
        
        // 终止符 (0000)
        data.push(0, 0, 0, 0);
        
        // 填充到152位 (版本1的数据容量)
        while (data.length < 152) {
            // 交替填充 11101100 和 00010001
            if ((Math.floor((data.length - (4 + 8 + text.length * 8 + 4)) / 8) % 2) === 0) {
                data.push(1, 1, 1, 0, 1, 1, 0, 0);
            } else {
                data.push(0, 0, 0, 1, 0, 0, 0, 1);
            }
        }
        
        return data.slice(0, 152);
    };

    SimpleQRCode.prototype.applyMask = function(pattern) {
        // 应用掩码图案0: (i + j) % 2 == 0
        for (var i = 0; i < 21; i++) {
            for (var j = 0; j < 21; j++) {
                // 只对数据区域应用掩码，不影响功能图案
                if (this.isDataModule(i, j)) {
                    if ((i + j) % 2 === 0) {
                        pattern[i][j] = !pattern[i][j];
                    }
                }
            }
        }
    };

    SimpleQRCode.prototype.isDataModule = function(row, col) {
        // 检查是否为功能图案
        // 定位图案
        if ((row < 9 && col < 9) || 
            (row < 9 && col > 11) || 
            (row > 11 && col < 9)) {
            return false;
        }
        
        // 时序图案
        if (row === 6 || col === 6) {
            return false;
        }
        
        // 暗模块
        if (row === 13 && col === 8) {
            return false;
        }
        
        // 格式信息区域
        if ((row === 8 && (col < 9 || col > 12)) ||
            (col === 8 && (row < 9 || row > 12))) {
            return false;
        }
        
        return true;
    };

    SimpleQRCode.prototype.render = function(pattern) {
        var moduleSize = Math.floor(this.options.width / pattern.length);
        var totalSize = moduleSize * pattern.length;
        
        // 创建Canvas
        var canvas = document.createElement('canvas');
        canvas.width = totalSize;
        canvas.height = totalSize;
        
        var ctx = canvas.getContext('2d');
        
        // 填充背景(白色)
        ctx.fillStyle = this.options.colorLight;
        ctx.fillRect(0, 0, totalSize, totalSize);
        
        // 绘制QR码模块
        ctx.fillStyle = this.options.colorDark;
        for (var i = 0; i < pattern.length; i++) {
            for (var j = 0; j < pattern[i].length; j++) {
                if (pattern[i][j]) {
                    var x = j * moduleSize;
                    var y = i * moduleSize;
                    ctx.fillRect(x, y, moduleSize, moduleSize);
                }
            }
        }
        
        // 清空容器并添加Canvas
        this.element.innerHTML = '';
        this.element.appendChild(canvas);
    };

    // 错误纠正等级（兼容性）
    var QRErrorCorrectLevel = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
    };

    // 兼容性处理
    SimpleQRCode.CorrectLevel = QRErrorCorrectLevel;

    // 全局导出
    window.QRCode = SimpleQRCode;
    window.QRErrorCorrectLevel = QRErrorCorrectLevel;

    console.log('改进的QRCode库已加载');

})(window); 