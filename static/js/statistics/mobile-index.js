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
        logging: false
      }).then(canvas => {
        const imageUrl = canvas.toDataURL('image/png');

        // 移动端兼容处理：直接显示图片供长按保存
        // 替换模态框内容
        const modalBody = document.querySelector('#qrModal .modal-body');
        modalBody.innerHTML = `
          <div style="margin-bottom: 20px;">
            <div style="font-size: 16px; font-weight: 600; color: #4a5568;">长按下方图片保存</div>
            <div style="font-size: 13px; color: #718096; margin-top: 4px;">由于手机浏览器限制，请长按图片选择"存储图像"</div>
          </div>
          <div style="box-shadow: 0 8px 24px rgba(0,0,0,0.15); border-radius: 12px; overflow: hidden; display: inline-block;">
            <img src="${imageUrl}" style="width: 100%; max-width: 320px; display: block;" alt="二维码">
          </div>
          <button class="btn btn-light mt-4" onclick="$('#qrModal').modal('hide')" style="width: 100%; padding: 12px; color: #4a5568;">
            关闭
          </button>
        `;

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

// 降级方案：直接显示二维码图片
function fallbackDownload() {
  try {
    const qrImg = document.querySelector('#qrcodeContainer img');
    if (!qrImg) {
      alert('二维码图片未找到');
      return;
    }

    // 显示原始图片
    const modalBody = document.querySelector('#qrModal .modal-body');
    modalBody.innerHTML = `
      <div style="margin-bottom: 20px;">
        <div style="font-size: 16px; font-weight: 600; color: #4a5568;">长按下方二维码保存</div>
      </div>
      <div style="display: inline-block; padding: 10px; background: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <img src="${qrImg.src}" style="width: 200px; height: 200px;" alt="二维码">
      </div>
      <button class="btn btn-light mt-4" onclick="$('#qrModal').modal('hide')" style="width: 100%; padding: 12px; color: #4a5568;">
        关闭
      </button>
    `;

  } catch (error) {
    console.error('降级下载失败:', error);
    alert('下载失败，请重试');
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
