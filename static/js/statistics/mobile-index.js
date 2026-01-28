/**
 * 移动端报表首页 JavaScript
 */

// 页面加载完成后隐藏loading
$(function () {
  hideLoading();
});

// 监听页面显示事件（包括后退返回）
window.addEventListener('pageshow', function (event) {
  hideLoading();
});

// 导航到指定页面
function navigateTo(url) {
  showLoading();
  window.location.href = url;
}

// 显示加载动画
function showLoading() {
  $('#loadingOverlay').css('display', 'flex');
}

// 隐藏加载动画
function hideLoading() {
  $('#loadingOverlay').hide();
}

// 防止双击缩放
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
  const now = (new Date()).getTime();
  if (now - lastTouchEnd <= 300) {
    event.preventDefault();
  }
  lastTouchEnd = now;
}, false);

// 显示二维码
function showQRCode() {
  try {
    // 生成二维码
    regenerateQRCode();

    // 显示模态框
    $('#qrModal').modal('show');
  } catch (error) {
    console.error('生成二维码失败:', error);
    alert('生成二维码失败，请重试');
  }
}

// 下载二维码
function downloadQRCode() {
  try {
    const wrapper = document.getElementById('qrcodeWrapper');
    if (!wrapper) {
      alert('二维码未生成');
      return;
    }

    // 使用html2canvas生成图片
    if (typeof html2canvas !== 'undefined') {
      html2canvas(wrapper, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true // 允许跨域图片
      }).then(canvas => {
        // 创建临时链接触发下载
        const link = document.createElement('a');
        link.download = buildQrCodeFileName();
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }).catch(error => {
        console.error('生成图片失败:', error);
        fallbackDownload();
      });
    } else {
      fallbackDownload();
    }
  } catch (error) {
    console.error('下载二维码失败:', error);
    alert('下载失败，请重试');
  }
}

// 降级方案：手动绘制高保真图片（模仿 UI 样式）
function fallbackDownload() {
  try {
    const qrImg = document.querySelector('#qrcodeContainer img');
    if (!qrImg) {
      alert('二维码图片未找到');
      return;
    }

    // 获取当前配色
    const colors = colorSchemes[currentColorScheme] || colorSchemes['purple'];
    const hospitalName = getHospitalName();

    // 创建画布
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // 尺寸配置 (2x 倍图以保证清晰度)
    const padding = 40;
    const qrSize = 400; // 二维码尺寸
    const textHeight = 100; // 底部文字区域高度
    const canvasWidth = qrSize + (padding * 2);
    const canvasHeight = qrSize + textHeight + padding;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // 1. 绘制背景 (模拟渐变)
    const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    gradient.addColorStop(0, '#f6f9fc');
    gradient.addColorStop(1, '#ffffff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 2. 绘制边框
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, canvasWidth, canvasHeight);

    // 3. 绘制二维码
    ctx.drawImage(qrImg, padding, padding, qrSize, qrSize);

    // 4. 绘制中心 Logo 背景 (模拟遮挡效果，提升美观度)
    // 简单的白色圆角矩形遮挡中间，模仿 icon 背景
    const iconSize = 80;
    const iconX = (canvasWidth - iconSize) / 2;
    const iconY = padding + (qrSize - iconSize) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = "rgba(0,0,0,0.1)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.fillRect(iconX, iconY, iconSize, iconSize);
    ctx.shadowColor = 'transparent'; // 重置阴影

    // 绘制简单的中心图标（画个十字代表医疗/健康，代替复杂的 fontawesome）
    ctx.fillStyle = colors.dark;
    const plusSize = 40;
    const plusX = iconX + (iconSize - plusSize) / 2;
    const plusY = iconY + (iconSize - plusSize) / 2;
    const thickness = 10;
    // 竖条
    ctx.fillRect(plusX + (plusSize - thickness) / 2, plusY, thickness, plusSize);
    // 横条
    ctx.fillRect(plusX, plusY + (plusSize - thickness) / 2, plusSize, thickness);

    // 5. 绘制文字
    // 医院名称
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = colors.dark;
    ctx.font = 'bold 36px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(hospitalName, canvasWidth / 2, padding + qrSize + 20);

    // 副标题
    ctx.fillStyle = '#718096';
    ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('健康管理系统数据分析移动端', canvasWidth / 2, padding + qrSize + 70);

    // 触发下载
    const link = document.createElement('a');
    link.download = buildQrCodeFileName();
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  } catch (error) {
    console.error('降级下载失败:', error);
    // 最后的手段：提示
    alert('生成图片失败，请尝试可截图保存');
  }
}

/**
 * 获取医院名称（从 EJS 注入的全局变量中读取）
 */
function getHospitalName() {
  const name = document.body && document.body.dataset ? document.body.dataset.hospitalName : '';
  if (typeof name === 'string' && name.trim()) {
    return name.trim();
  }
  return 'XXX医院';
}

/**
 * 生成二维码下载文件名
 */
function buildQrCodeFileName() {
  const safeHospitalName = sanitizeFileName(getHospitalName());
  return safeHospitalName + '健康管理系统移动端二维码.png';
}

/**
 * 清理文件名中的非法字符，避免 iOS Safari 弹窗显示异常
 */
function sanitizeFileName(value) {
  if (!value) {
    return 'XXX医院';
  }
  return String(value)
    .replace(/[\\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .trim() || 'XXX医院';
}

// 当前选中的配色方案
let currentColorScheme = 'purple';

// 配色方案定义
const colorSchemes = {
  purple: {
    dark: '#667eea',
    light: '#764ba2',
    border: '#667eea',
    shadow: 'rgba(102, 126, 234, 0.15)',
    btnBg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  pink: {
    dark: '#ff5fa2',
    light: '#ffb3d5',
    border: '#ff5fa2',
    shadow: 'rgba(255, 95, 162, 0.18)',
    btnBg: 'linear-gradient(135deg, #ff5fa2 0%, #ffb3d5 100%)'
  },
  green: {
    dark: '#10b981',
    light: '#059669',
    border: '#10b981',
    shadow: 'rgba(16, 185, 129, 0.15)',
    btnBg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
  },
  blue: {
    dark: '#3b82f6',
    light: '#1d4ed8',
    border: '#3b82f6',
    shadow: 'rgba(59, 130, 246, 0.15)',
    btnBg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
  }
};

// 切换配色方案
function changeColorScheme(scheme) {
  currentColorScheme = scheme;
  const colors = colorSchemes[scheme];

  // 更新按钮选中状态
  document.querySelectorAll('.color-scheme-btn').forEach(btn => {
    const icon = btn.querySelector('.fas.fa-check');
    if (btn.dataset.scheme === scheme) {
      btn.style.border = '3px solid ' + colors.border;
      btn.style.boxShadow = '0 4px 12px ' + colors.shadow;
      icon.style.display = 'block';
    } else {
      btn.style.border = '2px solid #e2e8f0';
      btn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
      icon.style.display = 'none';
    }
  });

  // 更新二维码容器样式
  const wrapper = document.getElementById('qrcodeWrapper');
  wrapper.style.boxShadow = '0 8px 24px ' + colors.shadow;
  wrapper.style.border = '3px solid ' + colors.border;

  // 更新医院名称颜色
  document.getElementById('qrHospitalName').style.color = colors.dark;

  // 更新中心图标颜色
  document.querySelector('#qrCenterIcon i').style.color = colors.dark;

  // 重新生成二维码
  regenerateQRCode();
}

// 重新生成二维码
function regenerateQRCode() {
  const container = document.getElementById('qrcodeContainer');
  if (!container) {
    console.error('QR code container not found');
    return;
  }
  const colors = colorSchemes[currentColorScheme];

  // 清空现有二维码
  container.innerHTML = '';

  // 生成新二维码
  if (typeof QRCode !== 'undefined') {
    new QRCode(container, {
      text: window.location.href,
      width: 240,
      height: 240,
      colorDark: colors.dark,
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  }
}
