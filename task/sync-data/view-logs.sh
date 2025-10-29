#!/bin/bash

# 查看数据同步脚本日志
echo "========================================"
echo "查看订单数据同步日志"
echo "========================================"

# 检查 PM2 是否安装
if ! command -v pm2 &> /dev/null; then
    echo ""
    echo "错误: PM2 未安装"
    echo "请先安装 PM2: npm install -g pm2"
    echo ""
    exit 1
fi

echo ""
echo "1. 实时日志 (Ctrl+C 退出)"
echo "2. 查看输出日志文件"
echo "3. 查看错误日志文件"
echo "4. 查看最近 100 行日志"
echo ""

read -p "请选择 (1-4): " choice

case $choice in
    1)
        echo ""
        echo "正在查看实时日志 (按 Ctrl+C 退出)..."
        echo ""
        pm2 logs order-sync
        ;;
    2)
        echo ""
        echo "输出日志内容:"
        echo "========================================"
        tail -n 100 logs/order-sync-out.log
        ;;
    3)
        echo ""
        echo "错误日志内容:"
        echo "========================================"
        tail -n 100 logs/order-sync-error.log
        ;;
    4)
        echo ""
        echo "最近 100 行日志:"
        echo "========================================"
        pm2 logs order-sync --lines 100 --nostream
        ;;
    *)
        echo ""
        echo "无效选择"
        exit 1
        ;;
esac

echo ""

