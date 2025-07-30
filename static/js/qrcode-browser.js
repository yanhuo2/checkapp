/**
 * 简化的QRCode库 - 适用于浏览器环境
 * 基于qrcode-generator算法的简化实现
 */

(function(window) {
    'use strict';

    // QRCode错误纠正等级
    var QRErrorCorrectLevel = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
    };

    // 创建QRCode生成器
    function QRCodeLib(version, errorCorrectLevel) {
        this.version = version;
        this.errorCorrectLevel = errorCorrectLevel;
        this.modules = null;
        this.moduleCount = 0;
        this.dataCache = null;
        this.dataList = [];
    }

    // 简化的QRCode实现
    QRCodeLib.prototype = {
        addData: function(data) {
            this.dataList.push({
                mode: 4, // 字节模式
                data: data
            });
            this.dataCache = null;
        },

        make: function() {
            if (this.version < 1) {
                var version = 1;
                for (; version <= 10; version++) {
                    var rsBlocks = getRSBlocks(version, this.errorCorrectLevel);
                    var buffer = createData(version, this.errorCorrectLevel, this.dataList);
                    if (buffer.length <= rsBlocks[0].totalDataCount) {
                        break;
                    }
                }
                this.version = Math.min(version, 4); // 限制版本以简化实现
            }
            this.makeImpl();
        },

        makeImpl: function() {
            this.moduleCount = this.version * 4 + 17;
            this.modules = new Array(this.moduleCount);

            for (var row = 0; row < this.moduleCount; row++) {
                this.modules[row] = new Array(this.moduleCount);
                for (var col = 0; col < this.moduleCount; col++) {
                    this.modules[row][col] = null;
                }
            }

            this.setupPositionProbePattern(0, 0);
            this.setupPositionProbePattern(this.moduleCount - 7, 0);
            this.setupPositionProbePattern(0, this.moduleCount - 7);
            this.setupPositionAdjustPattern();
            this.setupTimingPattern();
            this.setupTypeInfo(true, this.errorCorrectLevel, 0);

            if (this.version >= 7) {
                this.setupTypeNumber(true);
            }

            if (this.dataCache == null) {
                this.dataCache = createData(this.version, this.errorCorrectLevel, this.dataList);
            }

            this.mapData(this.dataCache, 0);
        },

        setupPositionProbePattern: function(row, col) {
            for (var r = -1; r <= 7; r++) {
                if (row + r <= -1 || this.moduleCount <= row + r) continue;
                for (var c = -1; c <= 7; c++) {
                    if (col + c <= -1 || this.moduleCount <= col + c) continue;
                    if ((0 <= r && r <= 6 && (c == 0 || c == 6))
                        || (0 <= c && c <= 6 && (r == 0 || r == 6))
                        || (2 <= r && r <= 4 && 2 <= c && c <= 4)) {
                        this.modules[row + r][col + c] = true;
                    } else {
                        this.modules[row + r][col + c] = false;
                    }
                }
            }
        },

        setupTimingPattern: function() {
            for (var r = 8; r < this.moduleCount - 8; r++) {
                if (this.modules[r][6] != null) {
                    continue;
                }
                this.modules[r][6] = (r % 2 == 0);
            }
            for (var c = 8; c < this.moduleCount - 8; c++) {
                if (this.modules[6][c] != null) {
                    continue;
                }
                this.modules[6][c] = (c % 2 == 0);
            }
        },

        setupPositionAdjustPattern: function() {
            var pos = getPatternPosition(this.version);
            for (var i = 0; i < pos.length; i++) {
                for (var j = 0; j < pos.length; j++) {
                    var row = pos[i];
                    var col = pos[j];
                    if (this.modules[row][col] != null) {
                        continue;
                    }
                    for (var r = -2; r <= 2; r++) {
                        for (var c = -2; c <= 2; c++) {
                            if (r == -2 || r == 2 || c == -2 || c == 2 || (r == 0 && c == 0)) {
                                this.modules[row + r][col + c] = true;
                            } else {
                                this.modules[row + r][col + c] = false;
                            }
                        }
                    }
                }
            }
        },

        setupTypeNumber: function(test) {
            var bits = getBCHTypeNumber(this.version);
            for (var i = 0; i < 18; i++) {
                var mod = (!test && ((bits >> i) & 1) == 1);
                this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
            }
            for (var i = 0; i < 18; i++) {
                var mod = (!test && ((bits >> i) & 1) == 1);
                this.modules[i % 3 + this.moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
            }
        },

        setupTypeInfo: function(test, maskPattern, errorCorrectLevel) {
            var data = (errorCorrectLevel << 3) | maskPattern;
            var bits = getBCHTypeInfo(data);

            // vertical
            for (var i = 0; i < 15; i++) {
                var mod = (!test && ((bits >> i) & 1) == 1);
                if (i < 6) {
                    this.modules[i][8] = mod;
                } else if (i < 8) {
                    this.modules[i + 1][8] = mod;
                } else {
                    this.modules[this.moduleCount - 15 + i][8] = mod;
                }
            }

            // horizontal
            for (var i = 0; i < 15; i++) {
                var mod = (!test && ((bits >> i) & 1) == 1);
                if (i < 8) {
                    this.modules[8][this.moduleCount - i - 1] = mod;
                } else if (i < 9) {
                    this.modules[8][15 - i - 1 + 1] = mod;
                } else {
                    this.modules[8][15 - i - 1] = mod;
                }
            }

            // fixed module
            this.modules[this.moduleCount - 8][8] = (!test);
        },

        mapData: function(data, maskPattern) {
            var inc = -1;
            var row = this.moduleCount - 1;
            var bitIndex = 7;
            var byteIndex = 0;
            for (var col = this.moduleCount - 1; col > 0; col -= 2) {
                if (col == 6) col--;
                for (;;) {
                    for (var c = 0; c < 2; c++) {
                        if (this.modules[row][col - c] == null) {
                            var dark = false;
                            if (byteIndex < data.length) {
                                dark = (((data[byteIndex] >>> bitIndex) & 1) == 1);
                            }
                            var mask = getMask(maskPattern, row, col - c);
                            if (mask) {
                                dark = !dark;
                            }
                            this.modules[row][col - c] = dark;
                            bitIndex--;
                            if (bitIndex == -1) {
                                byteIndex++;
                                bitIndex = 7;
                            }
                        }
                    }
                    row += inc;
                    if (row < 0 || this.moduleCount <= row) {
                        row -= inc;
                        inc = -inc;
                        break;
                    }
                }
            }
        },

        isDark: function(row, col) {
            if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
                throw new Error(row + "," + col);
            }
            return this.modules[row][col];
        },

        getModuleCount: function() {
            return this.moduleCount;
        }
    };

    // 辅助函数
    function getRSBlocks(version, errorCorrectLevel) {
        // 根据版本和错误纠正等级返回合适的数据容量
        var rsBlockTable = {
            1: {L: 152, M: 128, Q: 104, H: 72},
            2: {L: 272, M: 224, Q: 176, H: 128},
            3: {L: 440, M: 352, Q: 272, H: 208},
            4: {L: 640, M: 512, Q: 384, H: 288}
        };
        
        var capacityMap = {0: 'M', 1: 'L', 2: 'H', 3: 'Q'};
        var level = capacityMap[errorCorrectLevel] || 'M';
        var capacity = rsBlockTable[Math.min(version, 4)] || rsBlockTable[1];
        
        return [{totalDataCount: capacity[level] || 128}];
    }

    function createData(version, errorCorrectLevel, dataList) {
        var buffer = [];
        for (var i = 0; i < dataList.length; i++) {
            var data = dataList[i];
            // 添加模式指示符 (字节模式 = 4)
            buffer.push(0, 1, 0, 0);
            
            // 添加字符计数指示符
            var dataLength = data.data.length;
            for (var k = 7; k >= 0; k--) {
                buffer.push((dataLength >> k) & 1);
            }
            
            // 添加实际数据
            for (var j = 0; j < data.data.length; j++) {
                var charCode = data.data.charCodeAt(j);
                for (var k = 7; k >= 0; k--) {
                    buffer.push((charCode >> k) & 1);
                }
            }
        }
        
        // 转换为字节数组
        var byteArray = [];
        for (var i = 0; i < buffer.length; i += 8) {
            var byte = 0;
            for (var j = 0; j < 8 && i + j < buffer.length; j++) {
                if (buffer[i + j]) {
                    byte |= (1 << (7 - j));
                }
            }
            byteArray.push(byte);
        }
        
        return byteArray;
    }

    function getPatternPosition(version) {
        return version == 1 ? [] : [6, 18];
    }

    function getBCHTypeInfo(data) {
        var d = data << 10;
        while (getBCHDigit(d) - getBCHDigit(0x537) >= 0) {
            d ^= (0x537 << (getBCHDigit(d) - getBCHDigit(0x537)));
        }
        return ((data << 10) | d) ^ 0x5412;
    }

    function getBCHTypeNumber(data) {
        var d = data << 12;
        while (getBCHDigit(d) - getBCHDigit(0x1f25) >= 0) {
            d ^= (0x1f25 << (getBCHDigit(d) - getBCHDigit(0x1f25)));
        }
        return (data << 12) | d;
    }

    function getBCHDigit(data) {
        var digit = 0;
        while (data != 0) {
            digit++;
            data >>>= 1;
        }
        return digit;
    }

    function getMask(maskPattern, i, j) {
        switch (maskPattern) {
            case 0: return (i + j) % 2 == 0;
            case 1: return i % 2 == 0;
            case 2: return j % 3 == 0;
            case 3: return (i + j) % 3 == 0;
            case 4: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
            case 5: return (i * j) % 2 + (i * j) % 3 == 0;
            case 6: return ((i * j) % 2 + (i * j) % 3) % 2 == 0;
            case 7: return ((i * j) % 3 + (i + j) % 2) % 2 == 0;
            default: throw new Error("bad maskPattern:" + maskPattern);
        }
    }

    // 主要API - 兼容常用的QRCode库接口
    function QRCode(element, options) {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }

        this.element = element;
        this.options = Object.assign({
            text: '',
            width: 256,
            height: 256,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRErrorCorrectLevel.M
        }, options);

        if (this.options.text) {
            this.makeCode(this.options.text);
        }
    }

    QRCode.prototype.makeCode = function(text) {
        var qr = new QRCodeLib(-1, this.options.correctLevel);
        qr.addData(text);
        qr.make();

        this._createCanvas(qr);
    };

    QRCode.prototype._createCanvas = function(qr) {
        var canvas = document.createElement('canvas');
        var ctx = canvas.getContext('2d');
        var tileW = this.options.width / qr.getModuleCount();
        var tileH = this.options.height / qr.getModuleCount();

        canvas.width = this.options.width;
        canvas.height = this.options.height;

        for (var row = 0; row < qr.getModuleCount(); row++) {
            for (var col = 0; col < qr.getModuleCount(); col++) {
                ctx.fillStyle = qr.isDark(row, col) ? this.options.colorDark : this.options.colorLight;
                var x = col * tileW;
                var y = row * tileH;
                ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(tileW), Math.ceil(tileH));
            }
        }

        this.element.innerHTML = '';
        this.element.appendChild(canvas);
    };

    // 兼容性处理
    QRCode.CorrectLevel = QRErrorCorrectLevel;
    
    // 全局导出
    window.QRCode = QRCode;
    window.QRErrorCorrectLevel = QRErrorCorrectLevel;

})(window); 