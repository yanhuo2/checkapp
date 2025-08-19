/**
 * 客户健康档案 - 文档扫描上传功能
 */

// 档案扫描功能
let scannedDocuments = [
    {
        id: 'scan_001',
        fileName: '体检报告_2024-01-15.pdf',
        uploadDate: '2024-01-15 14:30:00',
        fileSize: '2.5MB',
        documentType: '体检报告',
        extractedText: '体检时间：2024年1月15日\n体检医院：黄冈中医院\n体检结果：血压158/95mmHg，总胆固醇6.8mmol/L，肝脏B超轻度脂肪肝...',
        status: 'processed',
        confidence: 95
    },
    {
        id: 'scan_002', 
        fileName: '病历本_2023-12-20.jpg',
        uploadDate: '2023-12-20 09:15:00',
        fileSize: '1.8MB',
        documentType: '门诊病历',
        extractedText: '主诉：头晕头痛1周\n现病史：患者1周前开始出现头晕头痛，伴有心悸...\n诊断：高血压病',
        status: 'processed',
        confidence: 88
    }
];

// 显示扫描上传模态框
function showDocumentScanModal() {
    console.log('showDocumentScanModal 函数被调用');
    
    // 检查是否已经存在模态框
    const existingModal = document.getElementById('document-scan-modal');
    if (existingModal) {
        console.log('模态框已存在，先删除旧的');
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="custom-modal" id="document-scan-modal">
            <div class="custom-modal-content" style="max-width: 700px;">
                <div class="custom-modal-header">
                    <h3><i class="fas fa-scanner me-2"></i>纸质档案扫描上传</h3>
                    <span class="close" onclick="closeDocumentScanModal()">&times;</span>
                </div>
                <div class="custom-modal-body">
                    <!-- 上传区域 -->
                    <div class="upload-section mb-4">
                        <div class="upload-area" id="upload-area" onclick="document.getElementById('file-input').click()">
                            <div class="upload-content">
                                <i class="fas fa-cloud-upload-alt upload-icon"></i>
                                <div class="upload-text">
                                    <div class="upload-title">点击或拖拽上传档案扫描件</div>
                                    <div class="upload-subtitle">支持 PDF、JPG、PNG 格式，单个文件最大 10MB</div>
                                </div>
                            </div>
                            <input type="file" id="file-input" accept=".pdf,.jpg,.jpeg,.png" multiple style="display: none;" onchange="handleFileUpload(this.files)">
                        </div>
                        
                        <!-- OCR 设置 -->
                        <div class="ocr-settings mt-3">
                            <div class="form-check form-check-inline">
                                <input class="form-check-input" type="checkbox" id="auto-extract" checked>
                                <label class="form-check-label" for="auto-extract">
                                    自动提取文本（OCR识别）
                                </label>
                            </div>
                            <div class="form-check form-check-inline">
                                <input class="form-check-input" type="checkbox" id="auto-categorize" checked>
                                <label class="form-check-label" for="auto-categorize">
                                    智能分类档案类型
                                </label>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 文档类型选择 -->
                    <div class="document-type-section mb-4">
                        <label class="form-label">档案类型</label>
                        <div class="btn-group document-type-buttons" role="group">
                            <input type="radio" class="btn-check" name="documentType" id="type-exam" value="体检报告" checked>
                            <label class="btn btn-outline-primary" for="type-exam">体检报告</label>
                            
                            <input type="radio" class="btn-check" name="documentType" id="type-medical" value="门诊病历">
                            <label class="btn btn-outline-primary" for="type-medical">门诊病历</label>
                            
                            <input type="radio" class="btn-check" name="documentType" id="type-prescription" value="处方单">
                            <label class="btn btn-outline-primary" for="type-prescription">处方单</label>
                            
                            <input type="radio" class="btn-check" name="documentType" id="type-imaging" value="影像报告">
                            <label class="btn btn-outline-primary" for="type-imaging">影像报告</label>
                            
                            <input type="radio" class="btn-check" name="documentType" id="type-other" value="其他档案">
                            <label class="btn btn-outline-primary" for="type-other">其他档案</label>
                        </div>
                    </div>
                    
                    <!-- 上传进度 -->
                    <div id="upload-progress" style="display: none;">
                        <div class="mb-2">
                            <div class="d-flex justify-content-between">
                                <span>上传进度</span>
                                <span id="progress-percentage">0%</span>
                            </div>
                        </div>
                        <div class="progress">
                            <div class="progress-bar" id="progress-bar" role="progressbar" style="width: 0%"></div>
                        </div>
                    </div>
                    
                    <!-- 结果显示 -->
                    <div id="upload-result" style="display: none;">
                        <!-- 上传结果将在这里显示 -->
                    </div>
                </div>
                <div class="custom-modal-footer">
                    <button type="button" class="btn btn-outline-secondary" onclick="closeDocumentScanModal()">
                        <i class="fas fa-times me-1"></i>关闭
                    </button>
                    <button type="button" class="btn btn-primary" onclick="viewAllDocuments()">
                        <i class="fas fa-folder-open me-1"></i>查看所有档案
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // 添加模态框到页面
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // 设置拖拽功能
    setupDragAndDrop();
    
    // 显示模态框（添加到DOM后稍等一下再显示，确保CSS动画正常）
    setTimeout(() => {
        const modal = document.getElementById('document-scan-modal');
        if (modal) {
            modal.style.display = 'flex';
            modal.style.opacity = '1';
        }
    }, 10);
    
    console.log('档案扫描模态框已创建和显示');
}

// 设置拖拽上传功能
function setupDragAndDrop() {
    const uploadArea = document.getElementById('upload-area');
    if (!uploadArea) return;
    
    // 阻止默认拖拽行为
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // 拖拽进入时高亮
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });
    
    // 拖拽离开时取消高亮
    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });
    
    // 处理文件拖拽放置
    uploadArea.addEventListener('drop', handleDrop, false);
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight(e) {
        uploadArea.classList.add('drag-over');
    }
    
    function unhighlight(e) {
        uploadArea.classList.remove('drag-over');
    }
    
    function handleDrop(e) {
        const files = e.dataTransfer.files;
        handleFileUpload(files);
    }
}

// 关闭扫描模态框
function closeDocumentScanModal() {
    const modal = document.getElementById('document-scan-modal');
    if (modal) {
        modal.remove();
    }
}

// 处理文件上传
function handleFileUpload(files) {
    if (!files || files.length === 0) return;
    
    console.log('开始处理文件上传，文件数量:', files.length);
    
    // 验证文件
    for (let file of files) {
        if (!validateFile(file)) {
            return;
        }
    }
    
    // 获取文档类型
    const documentType = document.querySelector('input[name="documentType"]:checked')?.value || '其他档案';
    const autoExtract = document.getElementById('auto-extract')?.checked || false;
    const autoCategorize = document.getElementById('auto-categorize')?.checked || false;
    
    // 显示上传进度
    showUploadProgress();
    
    // 模拟上传过程
    simulateUpload(files, documentType, autoExtract, autoCategorize);
}

// 验证文件
function validateFile(file) {
    // 检查文件类型
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        alert(`文件格式不支持：${file.name}\n支持的格式：PDF、JPG、PNG`);
        return false;
    }
    
    // 检查文件大小（10MB限制）
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
        alert(`文件过大：${file.name}\n文件大小：${formatFileSize(file.size)}\n最大支持：10MB`);
        return false;
    }
    
    return true;
}

// 显示上传进度
function showUploadProgress() {
    const progressDiv = document.getElementById('upload-progress');
    const resultDiv = document.getElementById('upload-result');
    
    if (progressDiv) {
        progressDiv.style.display = 'block';
    }
    if (resultDiv) {
        resultDiv.style.display = 'none';
    }
}

// 模拟上传进度
function simulateUpload(files, documentType, autoExtract, autoCategorize) {
    let progress = 0;
    const progressBar = document.getElementById('progress-bar');
    const progressPercentage = document.getElementById('progress-percentage');
    
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) progress = 100;
        
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
        if (progressPercentage) {
            progressPercentage.textContent = Math.round(progress) + '%';
        }
        
        if (progress >= 100) {
            clearInterval(interval);
            
            // 完成上传，处理结果
            setTimeout(() => {
                processUploadComplete(files, documentType, autoExtract, autoCategorize);
            }, 500);
        }
    }, 100);
}

// 处理上传完成
function processUploadComplete(files, documentType, autoExtract, autoCategorize) {
    console.log('文件上传完成，开始处理...');
    
    const results = [];
    
    for (let file of files) {
        const docId = 'scan_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // 模拟OCR提取的文本
        let extractedText = '';
        if (autoExtract) {
            extractedText = generateMockExtractedText(documentType);
        }
        
        // 智能分类（如果启用）
        let finalDocumentType = documentType;
        if (autoCategorize) {
            finalDocumentType = intelligentCategorize(file.name, extractedText);
        }
        
        const document = {
            id: docId,
            fileName: file.name,
            uploadDate: new Date().toLocaleString('zh-CN'),
            fileSize: formatFileSize(file.size),
            documentType: finalDocumentType,
            extractedText: extractedText,
            status: 'processed',
            confidence: Math.floor(Math.random() * 20) + 80 // 80-99%
        };
        
        scannedDocuments.push(document);
        results.push(document);
    }
    
    // 显示结果
    showUploadResults(results);
    
    // 更新档案列表（如果存在）
    renderScannedDocuments();
    
    console.log('所有文件处理完成');
}

// 生成模拟提取文本
function generateMockExtractedText(documentType) {
    const mockTexts = {
        '体检报告': '体检时间：2024年1月15日\n体检医院：黄冈中医院\n姓名：[客户姓名]\n性别：男\n年龄：45岁\n\n体检结果：\n血压：158/95mmHg ↑\n总胆固醇：6.8mmol/L ↑\n肝脏B超：轻度脂肪肝\n心电图：窦性心律\n\n建议：注意饮食控制，定期复查',
        '门诊病历': '就诊时间：2024年1月15日\n科室：内科\n主诉：头晕头痛1周\n现病史：患者1周前开始出现头晕头痛，伴有心悸...\n体格检查：血压160/100mmHg，心率88次/分\n诊断：高血压病\n处理：给予降压药物治疗',
        '处方单': '处方时间：2024年1月15日\n医生：李医生\n药品：\n1. 硝苯地平缓释片 30mg 每日一次\n2. 阿司匹林肠溶片 100mg 每日一次\n用法用量：按医嘱服用\n注意事项：定期监测血压',
        '影像报告': '检查时间：2024年1月15日\n检查项目：胸部CT\n检查所见：双肺纹理清晰，未见明显异常...\n影像诊断：双肺未见异常\n建议：定期复查',
        '其他档案': '档案内容识别中...\n请检查提取结果是否准确。'
    };
    
    return mockTexts[documentType] || mockTexts['其他档案'];
}

// 智能分类文档
function intelligentCategorize(fileName, extractedText) {
    const name = fileName.toLowerCase();
    const text = extractedText.toLowerCase();
    
    if (name.includes('体检') || name.includes('physical') || text.includes('体检')) {
        return '体检报告';
    }
    if (name.includes('病历') || name.includes('medical') || text.includes('主诉') || text.includes('诊断')) {
        return '门诊病历';
    }
    if (name.includes('处方') || name.includes('prescription') || text.includes('药品') || text.includes('用法用量')) {
        return '处方单';
    }
    if (name.includes('ct') || name.includes('x光') || name.includes('b超') || text.includes('影像') || text.includes('检查所见')) {
        return '影像报告';
    }
    
    return '其他档案';
}

// 显示上传结果
function showUploadResults(results) {
    const progressDiv = document.getElementById('upload-progress');
    const resultDiv = document.getElementById('upload-result');
    
    if (progressDiv) {
        progressDiv.style.display = 'none';
    }
    
    let resultHTML = '<div class="alert alert-success">';
    resultHTML += '<h6><i class="fas fa-check-circle me-2"></i>上传成功！</h6>';
    resultHTML += `<p>成功上传 ${results.length} 个文件，已完成OCR识别和智能分类。</p>`;
    resultHTML += '</div>';
    
    resultHTML += '<div class="uploaded-files">';
    results.forEach(doc => {
        resultHTML += `
            <div class="card mb-2">
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-1">${doc.fileName}</h6>
                            <div class="text-muted small">
                                <span class="badge bg-primary me-2">${doc.documentType}</span>
                                <span class="me-2">大小：${doc.fileSize}</span>
                                <span class="me-2">识别度：${doc.confidence}%</span>
                                <span>上传时间：${doc.uploadDate}</span>
                            </div>
                            ${doc.extractedText ? `
                                <div class="mt-2">
                                    <small class="text-muted">提取的文本内容：</small>
                                    <div class="border rounded p-2 mt-1" style="font-size: 0.8rem; max-height: 100px; overflow-y: auto; background: #f8f9fa;">
                                        ${doc.extractedText.replace(/\n/g, '<br>')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                        <div class="ms-3">
                            <button class="btn btn-sm btn-outline-primary" onclick="editDocument('${doc.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    resultHTML += '</div>';
    
    if (resultDiv) {
        resultDiv.innerHTML = resultHTML;
        resultDiv.style.display = 'block';
    }
}

// 查看所有文档
function viewAllDocuments() {
    closeDocumentScanModal();
    // 这里可以跳转到文档管理页面或显示文档列表
    alert('功能开发中：将显示所有已上传的档案文档。');
}

// 编辑文档
function editDocument(docId) {
    const doc = scannedDocuments.find(d => d.id === docId);
    if (!doc) return;
    
    const newText = prompt('编辑提取的文本内容：', doc.extractedText);
    if (newText !== null) {
        doc.extractedText = newText;
        alert('文档内容已更新！');
        renderScannedDocuments();
    }
}

// 渲染扫描文档列表
function renderScannedDocuments() {
    // 如果页面上有文档列表容器，更新它
    const container = document.getElementById('scanned-documents-list');
    if (!container) return;
    
    if (scannedDocuments.length === 0) {
        container.innerHTML = `
            <div class="empty-state text-center p-4">
                <i class="fas fa-folder-open fa-3x text-muted mb-3"></i>
                <h6 class="text-muted">暂无档案文档</h6>
                <p class="text-muted small">点击上方按钮上传扫描件</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    scannedDocuments.forEach(doc => {
        html += `
            <div class="document-item card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-2">
                                <i class="fas fa-file-${getFileIcon(doc.fileName)} me-2"></i>
                                ${doc.fileName}
                            </h6>
                            <div class="mb-2">
                                <span class="badge bg-primary me-2">${doc.documentType}</span>
                                <span class="text-muted small me-2">大小：${doc.fileSize}</span>
                                <span class="text-muted small me-2">识别度：${doc.confidence}%</span>
                                <span class="text-muted small">上传：${doc.uploadDate}</span>
                            </div>
                            ${doc.extractedText ? `
                                <div class="extracted-text">
                                    <small class="text-muted">提取内容：</small>
                                    <div class="text-content mt-1" style="font-size: 0.9rem; max-height: 100px; overflow-y: auto;">
                                        ${doc.extractedText.substring(0, 200)}${doc.extractedText.length > 200 ? '...' : ''}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                        <div class="ms-3">
                            <div class="btn-group-vertical btn-group-sm">
                                <button class="btn btn-outline-primary" onclick="viewDocument('${doc.id}')" title="查看">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn btn-outline-success" onclick="editDocument('${doc.id}')" title="编辑">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-outline-danger" onclick="deleteDocument('${doc.id}')" title="删除">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 获取文件图标
function getFileIcon(fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    switch (ext) {
        case 'pdf':
            return 'pdf';
        case 'jpg':
        case 'jpeg':
        case 'png':
            return 'image';
        default:
            return 'alt';
    }
}

// 查看文档
function viewDocument(docId) {
    const doc = scannedDocuments.find(d => d.id === docId);
    if (!doc) return;
    
    alert(`文档详情：\n\n文件名：${doc.fileName}\n类型：${doc.documentType}\n上传时间：${doc.uploadDate}\n识别度：${doc.confidence}%\n\n提取内容：\n${doc.extractedText}`);
}

// 删除文档
function deleteDocument(docId) {
    if (confirm('确定要删除这个扫描文档吗？\n\n⚠️ 删除后无法恢复')) {
        scannedDocuments = scannedDocuments.filter(d => d.id !== docId);
        renderScannedDocuments();
        alert('文档已删除！');
    }
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
