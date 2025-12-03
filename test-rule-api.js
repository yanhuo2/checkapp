/**
 * 规则引擎API测试脚本
 * 使用方法：node test-rule-api.js
 */

const http = require('http');

// 配置
const API_HOST = 'localhost';
const API_PORT = 3000;
const API_BASE = '/followup-task-rule';

/**
 * 发送HTTP请求
 */
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: API_HOST,
            port: API_PORT,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({
                        status: res.statusCode,
                        data: response,
                    });
                } catch (e) {
                    resolve({
                        status: res.statusCode,
                        data: body,
                    });
                }
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

/**
 * 测试场景1：脚本语法验证
 */
async function testScriptValidation() {
    console.log('\n========== 测试1：脚本语法验证 ==========');

    // 正确的脚本
    console.log('\n1.1 测试正确的脚本...');
    try {
        const result = await request('POST', `${API_BASE}/test-script`, {
            script: "const { order } = context; return { matched: true, tasks: [] };",
        });
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }

    // 错误的脚本
    console.log('\n1.2 测试错误的脚本...');
    try {
        const result = await request('POST', `${API_BASE}/test-script`, {
            script: "const { order = context; // 语法错误",
        });
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景2：创建简单规则
 */
async function testCreateRule() {
    console.log('\n========== 测试2：创建简单规则 ==========');

    const ruleData = {
        task_dict_id: 1,
        description: "测试规则 - 所有订单都生成任务",
        trigger_type: "ORDER_SYNC",
        priority: 100,
        stop_on_match: false,
        enabled: true,
        deduplication_strategy: "NONE",
        // data_source_config 是必填字段
        data_source_config: {
            baseEntity: "Order",
            alias: "o",
            relations: [
                {
                    entity: "Customer",
                    alias: "c",
                    joinType: "LEFT",
                    condition: "o.Customer_ID = c.ID"
                }
            ],
            fields: ["o.*", "c.ID as customerId", "c.Customer_Number"]
        },
        script: "const { order, customer } = context; return { matched: true, tasks: [{ taskTypeCode: 'test_task', customerId: customer.ID, priority: 'normal', notes: '测试任务' }] };"
    };

    try {
        const result = await request('POST', API_BASE, ruleData);
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));

        if (result.data.data && result.data.data.id) {
            console.log(`\n✓ 规则创建成功！ID: ${result.data.data.id}`);
            return result.data.data.id;
        }
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }

    return null;
}

/**
 * 测试场景3：查询规则列表
 */
async function testGetRules() {
    console.log('\n========== 测试3：查询规则列表 ==========');

    try {
        const result = await request('GET', `${API_BASE}?triggerType=ORDER_SYNC&enabled=true`);
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景4：查询规则详情
 */
async function testGetRuleDetail(ruleId) {
    console.log('\n========== 测试4：查询规则详情 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    try {
        const result = await request('GET', `${API_BASE}/${ruleId}`);
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景5：更新规则
 */
async function testUpdateRule(ruleId) {
    console.log('\n========== 测试5：更新规则 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    const updateData = {
        description: "测试规则 - 已更新",
        priority: 90,
    };

    try {
        const result = await request('PUT', `${API_BASE}/${ruleId}`, updateData);
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景6：启用/禁用规则
 */
async function testToggleRule(ruleId) {
    console.log('\n========== 测试6：启用/禁用规则 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    try {
        // 禁用
        console.log('\n6.1 禁用规则...');
        let result = await request('PUT', `${API_BASE}/${ruleId}/toggle`, { enabled: false });
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));

        // 启用
        console.log('\n6.2 启用规则...');
        result = await request('PUT', `${API_BASE}/${ruleId}/toggle`, { enabled: true });
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景7：手动执行规则
 */
async function testExecuteRule(ruleId) {
    console.log('\n========== 测试7：手动执行规则 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    try {
        const result = await request('POST', `${API_BASE}/${ruleId}/execute`, {
            orderId: 1,
            username: 'test-user',
        });
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景8：查询执行统计
 */
async function testGetStatistics(ruleId) {
    console.log('\n========== 测试8：查询执行统计 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    try {
        const result = await request('GET', `${API_BASE}/${ruleId}/statistics?days=7`);
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景9：查询执行日志
 */
async function testGetLogs(ruleId) {
    console.log('\n========== 测试9：查询执行日志 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    try {
        const result = await request('GET', `${API_BASE}/${ruleId}/logs?page=1&pageSize=10`);
        console.log('✓ 状态码:', result.status);
        console.log('✓ 响应:', JSON.stringify(result.data, null, 2));
    } catch (e) {
        console.error('✗ 错误:', e.message);
    }
}

/**
 * 测试场景10：删除规则
 */
async function testDeleteRule(ruleId) {
    console.log('\n========== 测试10：删除规则 ==========');

    if (!ruleId) {
        console.log('⚠ 跳过：没有可用的规则ID');
        return;
    }

    // 询问用户是否删除
    console.log('\n⚠ 注意：此操作将删除测试规则');
    console.log('如需删除，请手动调用：');
    console.log(`DELETE http://${API_HOST}:${API_PORT}${API_BASE}/${ruleId}`);
}

/**
 * 主测试流程
 */
async function runTests() {
    console.log('╔════════════════════════════════════════╗');
    console.log('║   规则引擎 API 测试脚本                ║');
    console.log('║   API地址: http://' + API_HOST + ':' + API_PORT + '     ║');
    console.log('╚════════════════════════════════════════╝');

    let ruleId = null;

    try {
        // 执行测试
        await testScriptValidation();
        ruleId = await testCreateRule();
        await testGetRules();
        await testGetRuleDetail(ruleId);
        await testUpdateRule(ruleId);
        await testToggleRule(ruleId);
        await testExecuteRule(ruleId);
        await testGetStatistics(ruleId);
        await testGetLogs(ruleId);
        await testDeleteRule(ruleId);

        console.log('\n╔════════════════════════════════════════╗');
        console.log('║   测试完成！                           ║');
        console.log('╚════════════════════════════════════════╝');

        if (ruleId) {
            console.log(`\n创建的测试规则ID: ${ruleId}`);
            console.log('如需删除，请运行：');
            console.log(`curl -X DELETE http://${API_HOST}:${API_PORT}${API_BASE}/${ruleId}`);
        }
    } catch (e) {
        console.error('\n✗ 测试失败:', e.message);
        process.exit(1);
    }
}

// 运行测试
runTests();
