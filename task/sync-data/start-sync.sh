#!/bin/bash

# 启动数据同步脚本
echo "========================================"
echo "启动订单数据同步脚本"
echo "========================================"

# 检查 PM2 是否安装
if ! command -v pm2 &> /dev/null; then
    echo ""
    echo "错误: PM2 未安装"
    echo "请先安装 PM2: npm install -g pm2"
    echo ""
    exit 1
fi

# 检查是否已经在运行
if pm2 list | grep -q "order-sync"; then
    echo ""
    echo "警告: order-sync 已在运行中"
    echo "如需重新运行，请先执行: pm2 delete order-sync"
    echo ""
    exit 1
fi

# 启动脚本
echo ""
echo "正在启动脚本..."
pm2 start ecosystem.config.js

echo ""
echo "========================================"
echo "脚本已启动！"
echo "========================================"
echo ""
echo "查看日志: pm2 logs order-sync"
echo "查看状态: pm2 status"
echo "停止脚本: pm2 stop order-sync"
echo "删除脚本: pm2 delete order-sync"
echo ""

