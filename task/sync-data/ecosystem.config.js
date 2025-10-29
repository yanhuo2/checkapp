/**
 * PM2 配置文件
 * 用于管理数据同步任务
 */
module.exports = {
    apps: [
        {
            name: 'order-sync',
            script: './2025.10.28.order.js',
            cwd: './task/sync-data',
            instances: 1,
            exec_mode: 'fork',
            autorestart: false, // 脚本执行完不自动重启
            max_restarts: 3,
            min_uptime: '10s',
            max_memory_restart: '500M',
            error_file: './logs/order-sync-error.log',
            out_file: './logs/order-sync-out.log',
            log_file: './logs/order-sync-combined.log',
            time: true, // 日志添加时间戳
            merge_logs: true,
            env: {
                NODE_ENV: 'production',
            },
        },
    ],
};

