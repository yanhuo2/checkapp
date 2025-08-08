

const statusMap = {
    offline: '已下线',
    disconnect: '网络断开，重连中',
    free: '空闲中',
    busy: '忙碌中',
    rest: '小休中',
    countdown: '话后倒计时',
    arrange: '话后整理中',
    notReady: '示忙中',
}
let status = ''
let seat = ''
let callPhone = ''

document.addEventListener('DOMContentLoaded', () => {
    fetch('/call/loginTCCC').then(res => res.json()).then(res => {
        if (res.code) {
            showMessage(res.errMsg, 'error')
        }
        injectTCCC({
            token: res.token,
            userId: res.userId,
            sdkUrl: res.sdkUrl,
            sdkAppId: res.sdkAppId,
        })
    }).catch((e) => {
        console.error('e', e)
    })
})

const injectTCCC = ({ token, sdkAppId, userId, sdkUrl }) => {
    const scriptDom = document.createElement('script')
    scriptDom.setAttribute('crossorigin', 'anonymous')
    scriptDom.dataset.token = token
    scriptDom.dataset.sdkAppId = sdkAppId
    scriptDom.dataset.userid = userId
    scriptDom.src = sdkUrl
    document.body.appendChild(scriptDom)
    scriptDom.addEventListener('load', () => {
        // ready事件必须监听，否则容易发生tccc不存在的错误，所有呼入呼出的逻辑必须在ready事件触发后才可以调用
        window.tccc.on('ready', () => {
            // 以下为Demo逻辑，非业务必须。业务代码主要实现都在这个部分
            const statusVal = window.tccc.Agent.getStatus()
            status = statusVal;
            seat = userId;
            // 设置下线，避免长期占线，导致无法登录
            window.tccc.Agent.offline()
        })
        window.tccc.on(window.tccc.events.sessionEnded, () => {
            console.log('通话结束')
            showMessage('通话结束')
            callPhone = ''
            // 设置下线，避免长期占线，导致无法登录
            window.tccc.Agent.offline()
        })
        window.tccc.on(window.tccc.events.statusChanged, (options) => {
            let { status } = options
            console.log(status, 'status')
            if (status === 'free' && callPhone) {
                // 模拟外呼过程
                showMessage('外呼系统连接成功，正在拨打客户电话...', 'info');
                try {
                    window.tccc.Call.startOutboundCall({ phoneNumber: callPhone })
                } catch (error) {
                    console.error(error)
                    showMessage(`呼出失败：${error.message}`, 'error')
                }
            }
        })
    })
}

// 显示消息提示
function showMessage(message, type = 'info') {
    // 创建消息提示元素
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    alertDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(alertDiv);

    // 3秒后自动移除
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
    }, 3000);
}
// 显示呼叫确认对话框
function showCallConfirmDialog() {
    const customerName = document.querySelector('#contact-customer-name').innerText;
    const phoneNumber = document.querySelector('#contact-customer-phone').innerText;

    // 设置对话框中的客户信息
    document.querySelector('#confirmCallName').innerText = customerName;
    document.querySelector('#confirmCallPhone').innerText = phoneNumber;

    // 显示确认对话框
    const callConfirmModal = new bootstrap.Modal(document.getElementById('callConfirmModal'));
    callConfirmModal.show();

    // 绑定确认按钮事件
    document.getElementById('confirmCallBtn').onclick = function () {
        callConfirmModal.hide();
        makeOutboundCall();
    };
}

// 联系客户功能
async function makeOutboundCall() {
    showMessage('正在连接外呼系统...', 'info');
    const phoneNumber = document.querySelector('#contact-customer-phone').innerText;
    callPhone = phoneNumber;
    // 设置上线
    console.log('设置坐席上线')
    window.tccc.Agent.online()
}