/**
 * 显示消息的函数
 * @param {Object} config - 配置对象
 * @param {string} config.message - 消息内容
 * @param {string} config.type - 消息类型 ('success', 'warning', 'danger')
 * @param {number} [config.duration=3000] - 消息显示的持续时间（毫秒）
 */
function showMessage(config = {}) {
    const { message = '操作成功', type = 'success', duration = 3000 } = config;

    // 创建一个消息容器
    const messageContainer = document.createElement('div');
    messageContainer.className = 'el-message el-message--' + type;
    messageContainer.style.position = 'fixed';
    messageContainer.style.top = '20px';
    messageContainer.style.left = '50%';
    messageContainer.style.transform = 'translateX(-50%)';
    messageContainer.style.zIndex = '2000';
    messageContainer.style.padding = '20px 10px 10px 10px';
    messageContainer.style.margin = '0 auto';
    messageContainer.style.width = '300px';
    messageContainer.style.borderRadius = '4px';
    messageContainer.style.boxShadow = '0 2px 12px 0 rgba(0, 0, 0, 0.1)';
    messageContainer.style.display = 'flex';
    messageContainer.style.alignItems = 'center';
    messageContainer.style.justifyContent = 'center'; // 水平居中

    // 创建消息内容
    const messageContent = document.createElement('p');
    messageContent.className = 'el-message__content';
    messageContent.textContent = message;

    // 将消息内容和关闭按钮添加到消息容器
    messageContainer.appendChild(messageContent);

    // 将消息容器添加到 body
    document.body.appendChild(messageContainer);

    // 设置消息的背景颜色和文本颜色
    switch (type) {
        case 'success':
            messageContainer.style.backgroundColor = '#f0f9eb';
            messageContainer.style.borderColor = '#e1f3d8';
            messageContent.style.color = '#67c23a';
            break;
        case 'warning':
            messageContainer.style.backgroundColor = '#fdf6ec';
            messageContainer.style.borderColor = '#faecd8';
            messageContent.style.color = '#e6a23c';
            break;
        case 'danger':
            messageContainer.style.backgroundColor = '#fef0f0';
            messageContainer.style.borderColor = '#fde2e2';
            messageContent.style.color = '#f56c6c';
            break;
        default:
            messageContainer.style.backgroundColor = '#edf2fc';
            messageContainer.style.borderColor = '#ebeef5';
            messageContent.style.color = '#909399';
            break;
    }

    // 添加动画效果
    messageContainer.style.opacity = '0';
    messageContainer.style.transition = 'opacity 0.5s ease-in-out';

    // 显示消息
    setTimeout(() => {
        messageContainer.style.opacity = '1';
    }, 100);

    // 设置自动隐藏
    setTimeout(() => {
        messageContainer.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(messageContainer);
        }, 500);
    }, duration);
}
