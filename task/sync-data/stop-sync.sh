#!/bin/bash

# 停止数据同步脚本
echo "========================================"
echo "停止订单数据同步脚本"
echo "========================================"

# 检查 PM2 是否安装
if ! command -v pm2 &> /dev/null; then
    echo ""
    echo "错误: PM2 未安装"
    echo "请先安装 PM2: npm install -g pm2"
    echo ""
    exit 1
fi

# 检查是否在运行
if ! pm2 list | grep -q "order-sync"; then
    echo ""
    echo "order-sync 未在运行中"
    echo ""
    exit 0
fi

echo ""
echo "正在停止脚本..."
pm2 stop order-sync

echo ""
echo "正在删除脚本..."
pm2 delete order-sync

echo ""
echo "========================================"
echo "脚本已停止并删除！"
echo "========================================"
echo ""

