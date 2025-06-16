// 全局loading组件
class Loading {
  constructor() {
    this.init();
  }

  init() {
    // 创建loading遮罩层
    const loadingHtml = `
      <div id="global-loading" class="position-fixed top-0 start-0 w-100 h-100" style="z-index: 9999; opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0.3s ease;">
        <div class="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"></div>
        <div class="position-absolute top-50 start-50 translate-middle text-center">
          <div class="spinner-border text-light mb-3" role="status">
            <span class="visually-hidden">加载中...</span>
          </div>
          <div class="text-light" id="loading-text">加载中...</div>
        </div>
      </div>
    `;

    // 将loading组件添加到body
    document.body.insertAdjacentHTML('beforeend', loadingHtml);

    // 获取loading元素
    this.loadingElement = document.getElementById('global-loading');
    this.loadingTextElement = document.getElementById('loading-text');
  }

  show(text = '加载中...') {
    if (this.loadingElement && this.loadingTextElement) {
      this.loadingTextElement.textContent = text;
      // 先显示元素
      this.loadingElement.style.visibility = 'visible';
      // 使用requestAnimationFrame确保过渡动画生效
      requestAnimationFrame(() => {
        this.loadingElement.style.opacity = '1';
      });
      // 禁止body滚动
      document.body.style.overflow = 'hidden';
    }
  }

  hide() {
    if (this.loadingElement) {
      // 先设置透明度为0
      this.loadingElement.style.opacity = '0';
      // 等待过渡动画完成后隐藏元素
      setTimeout(() => {
        this.loadingElement.style.visibility = 'hidden';
        // 恢复body滚动
        document.body.style.overflow = '';
      }, 300); // 与CSS过渡时间匹配
    }
  }
}

// 创建全局loading实例
window.globalLoading = new Loading();
