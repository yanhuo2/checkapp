/**
 * 移动端统计报表首页（旧版）JavaScript
 */

// 页面加载完成后的初始化
$(function() {
  // 确保页面加载时隐藏loading
  hideLoading();
  
  // 添加页面加载动画
  setTimeout(function() {
    $('.report-card').each(function(index) {
      const $card = $(this);
      setTimeout(function() {
        $card.css({
          'opacity': '0',
          'transform': 'translateY(20px)'
        }).animate({
          'opacity': '1'
        }, 300).css('transform', 'translateY(0)');
      }, index * 150);
    });
  }, 100);
});

// 监听页面显示事件（包括后退返回）
window.addEventListener('pageshow', function(event) {
  // 当页面从缓存中恢复时（如后退按钮），确保隐藏loading
  hideLoading();
});

// 返回上一页
function goBack() {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    // 如果没有历史记录，跳转到主页或登录页
    window.location.href = '/';
  }
}

// 导航到新的移动端报表主页
function navigateToMobileIndex() {
  window.location.href = '/statistics/mobile/index';
}

// 自动跳转到新的移动端主页（兼容旧链接）
if (window.location.pathname === '/statistics/index' || 
    window.location.pathname === '/statistics/mobile-statistics-index') {
  navigateToMobileIndex();
}

// 显示加载动画
function showLoading() {
  $('#loadingOverlay').css('display', 'flex');
}

// 隐藏加载动画
function hideLoading() {
  $('#loadingOverlay').hide();
}

// 添加卡片点击效果
$('.report-card').on('touchstart', function() {
  $(this).addClass('active');
});

$('.report-card').on('touchend', function() {
  $(this).removeClass('active');
});

// 防止双击缩放
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
  const now = (new Date()).getTime();
  if (now - lastTouchEnd <= 300) {
    event.preventDefault();
  }
  lastTouchEnd = now;
}, false);
