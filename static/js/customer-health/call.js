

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
        })
        // 以下为Demo逻辑，非接入必须
        setInterval(() => {
            const statusVal = window.tccc.Agent.getStatus()
            status = statusVal;
        }, 200)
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
// 联系客户功能
function makeOutboundCall() {
    showMessage('正在连接外呼系统...', 'info');

    // 模拟外呼过程
    setTimeout(async () => {
        showMessage('外呼系统连接成功，正在拨打客户电话...', 'info');
        try {
            await window.tccc.Call.startOutboundCall({ phoneNumber: 17607086148 })
            console.log('呼叫成功')
        } catch (error) {
            showMessage(`呼出失败：${error.message}`, 'error')
        }
        // setTimeout(() => {
        //     if (Math.random() > 0.3) { // 70% 概率接通
        //         showMessage('通话已接通，正在记录通话内容...', 'success');
        //         startCallRecording();
        //     } else {
        //         showMessage('客户未接听，已自动记录未接随访记录', 'warning');
        //         addCallRecord('no_answer', 0, '客户未接听电话');
        //     }
        // }, 2000);
    }, 1000);
}