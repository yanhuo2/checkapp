/**
 * CallCenter 调试工具
 * 用于诊断 CallCenter API 连接问题
 */

// 调试函数
function debugCallCenter() {
    console.log('=== CallCenter 调试信息 ===');

    // 检查 CallCenter 类是否存在
    console.log('1. CallCenter 类检查:');
    console.log('   window.CallCenter 存在:', !!window.CallCenter);
    console.log('   typeof CallCenter:', typeof window.CallCenter);

    // 检查 TaskProgress 和 LipidRiskLevel
    console.log('2. 枚举检查:');
    console.log('   window.TaskProgress 存在:', !!window.TaskProgress);
    console.log('   window.LipidRiskLevel 存在:', !!window.LipidRiskLevel);

    if (window.CallCenter) {
        try {
            // 尝试创建实例
            const callCenter = window.CallCenter.getInstance();
            console.log('3. 实例创建成功:', !!callCenter);
            console.log('   baseUrl:', callCenter.baseUrl);
            console.log('   isLoggedIn:', callCenter.isLoggedIn());

            // 测试网络连接
            testNetworkConnection();

        } catch (error) {
            console.error('3. 实例创建失败:', error);
        }
    }

    console.log('=== 调试信息结束 ===');
}

// 测试网络连接
async function testNetworkConnection() {
    try {
        console.log('4. 网络连接测试:');
        const response = await fetch('https://healthcheck.pro.hygeian.com.cn', {
            method: 'HEAD',
            mode: 'no-cors' // 避免CORS问题
        });
        console.log('   服务器响应: 可访问');
    } catch (error) {
        console.error('   网络连接失败:', error.message);
    }
}

// 手动测试登录
async function testCallCenterLogin() {
    if (!window.CallCenter) {
        console.error('CallCenter 类不存在');
        return;
    }

    try {
        const callCenter = window.CallCenter.getInstance();
        console.log('开始测试登录...');

        const success = await callCenter.login('15083508310', '000000');
        console.log('登录结果:', success);

        if (success) {
            console.log('登录成功，尝试获取任务列表...');
            const tasks = await callCenter.fetchTaskList();
            console.log('任务列表:', tasks);
        }
    } catch (error) {
        console.error('登录测试失败:', error);
    }
}

// 强制切换到 CallCenter API
async function forceUseCallCenterAPI() {
    console.log('强制切换到 CallCenter API...');
    try {
        if (typeof switchDataSource === 'function') {
            await switchDataSource(true);
        } else {
            console.error('switchDataSource 函数不存在');
        }
    } catch (error) {
        console.error('强制切换失败:', error);
    }
}

// 将调试函数暴露到全局作用域
window.debugCallCenter = debugCallCenter;
window.testCallCenterLogin = testCallCenterLogin;
window.forceUseCallCenterAPI = forceUseCallCenterAPI;

console.log('CallCenter 调试工具已加载');
console.log('可用命令:');
console.log('- debugCallCenter() - 显示调试信息');
console.log('- testCallCenterLogin() - 测试登录');
console.log('- forceUseCallCenterAPI() - 强制使用API');