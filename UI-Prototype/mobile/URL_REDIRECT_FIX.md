# 🔧 URL端口跳转问题修复方案

## 📋 问题描述

访问带端口的URL（如 `http://172.17.20.104:8000/mobile/`）时，会自动跳转到不带端口的URL（如 `http://172.17.20.104/mobile/`）。

## 🔍 问题根源分析

经过代码检查，发现了以下可能导致跳转的代码：

### 1. ✅ 已修复：offline.html中的绝对路径
```html
<!-- 修复前 -->
<a href="/mobile/index.html">返回首页</a>
window.location.href = '/mobile/index.html';

<!-- 修复后 -->
<a href="index.html">返回首页</a>
window.location.href = 'index.html';
```

### 2. ✅ 已修复：mobile-main.js中的路径检查逻辑
```javascript
// 修复前 - 严格路径匹配
if (window.location.pathname !== '/mobile/' && window.location.pathname !== '/mobile/index.html') {
    window.location.href = 'index.html';
}

// 修复后 - 灵活路径匹配
const pathname = window.location.pathname;
const isHomePage = pathname.endsWith('/') || pathname.endsWith('/index.html') || pathname.endsWith('mobile');
if (!isHomePage) {
    window.location.href = 'index.html';
}
```

## 🎯 完整修复方案

### 方案1：完全禁用popstate重定向（推荐）
如果您不需要浏览器后退时的特殊处理，可以完全注释掉这个功能：

```javascript
// 在 mobile/js/mobile-main.js 中注释掉以下代码：
setupPageRouting() {
    // 暂时禁用popstate重定向以避免URL跳转问题
    /*
    window.addEventListener('popstate', () => {
        const pathname = window.location.pathname;
        const isHomePage = pathname.endsWith('/') || pathname.endsWith('/index.html') || pathname.endsWith('mobile');
        if (!isHomePage) {
            window.location.href = 'index.html';
        }
    });
    */
}
```

### 方案2：改进路径检查逻辑
如果需要保留popstate功能，使用更宽松的路径检查：

```javascript
setupPageRouting() {
    window.addEventListener('popstate', () => {
        const pathname = window.location.pathname;
        const filename = pathname.split('/').pop();
        
        // 只有在明确是子页面时才跳转
        const subPages = ['basic-info.html', 'health-info.html', 'checkup-records.html', 'health-plan.html', 'login.html'];
        if (!subPages.includes(filename)) {
            // 不进行跳转，让用户停留在当前页面
            console.log('保持当前页面:', window.location.href);
        }
    });
}
```

### 方案3：检查URL完整性
添加URL完整性检查，避免意外跳转：

```javascript
setupPageRouting() {
    window.addEventListener('popstate', () => {
        // 只有在URL发生实际变化时才处理
        const currentUrl = window.location.href;
        const hasPort = window.location.port;
        
        // 如果URL包含端口，保持端口
        if (hasPort && !currentUrl.includes(':' + hasPort)) {
            console.warn('检测到端口丢失，保持当前页面');
            return;
        }
        
        // 其他原有逻辑...
    });
}
```

## 🛠️ 快速修复步骤

### 步骤1：应用已完成的修复
已自动应用的修复：
- ✅ 修复了offline.html中的绝对路径
- ✅ 改进了mobile-main.js中的路径检查逻辑

### 步骤2：验证修复效果
1. 重新启动服务器
2. 访问 `http://172.17.20.104:8000/mobile/debug-url.html`
3. 查看URL信息和路径检查结果
4. 测试页面导航是否还会丢失端口

### 步骤3：如果问题仍存在，应用方案1
如果问题仍然存在，请临时禁用popstate重定向：

```bash
# 编辑 mobile/js/mobile-main.js
# 在 setupPageRouting() 方法中注释掉 addEventListener 部分
```

## 🔧 其他可能的原因

### 1. 代理服务器配置
如果使用了代理服务器（如Nginx），检查配置：
```nginx
# 确保代理保持原始的Host头
proxy_set_header Host $host:$server_port;
```

### 2. Service Worker缓存
清除Service Worker缓存：
```javascript
// 在浏览器控制台执行
navigator.serviceWorker.getRegistrations().then(function(registrations) {
    for(let registration of registrations) {
        registration.unregister();
    }
});
```

### 3. 浏览器缓存
清除浏览器缓存或使用无痕模式测试。

## 📊 验证方法

### 方法1：使用调试页面
访问 `debug-url.html` 查看详细的URL信息和跳转逻辑。

### 方法2：浏览器控制台监控
在控制台中监控URL变化：
```javascript
let lastUrl = window.location.href;
setInterval(() => {
    if (window.location.href !== lastUrl) {
        console.log('URL变化:', lastUrl, '->', window.location.href);
        lastUrl = window.location.href;
    }
}, 100);
```

### 方法3：网络请求监控
在开发者工具的Network标签中查看是否有重定向请求。

## 🎯 预期结果

修复后的预期行为：
- ✅ 访问 `http://172.17.20.104:8000/mobile/` 应该保持URL不变
- ✅ 页面导航应该使用相对路径，保持端口
- ✅ 浏览器后退按钮应该正常工作，不丢失端口
- ✅ PWA功能应该正常，不影响URL稳定性

## 🆘 如果问题仍然存在

如果上述修复无效，问题可能来自：
1. **服务器配置**：检查Web服务器的重定向规则
2. **网络环境**：检查是否有网络设备进行URL重写
3. **浏览器设置**：尝试不同浏览器测试
4. **代理设置**：检查是否有代理服务器影响

建议提供以下信息以便进一步诊断：
- 使用的Web服务器类型（Python http.server、Nginx、Apache等）
- 浏览器类型和版本
- 网络环境（局域网、公网、代理等）
- 具体的跳转URL变化过程

---

**修复优先级**：方案1（禁用popstate）> 清除缓存 > 检查服务器配置
