# 启动数据同步脚本
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "启动订单数据同步脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# 检查 PM2 是否安装
$pm2Installed = Get-Command pm2 -ErrorAction SilentlyContinue
if (-not $pm2Installed) {
    Write-Host ""
    Write-Host "错误: PM2 未安装" -ForegroundColor Red
    Write-Host "请先安装 PM2: npm install -g pm2" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

# 检查是否已经在运行
$running = pm2 list | Select-String "order-sync"
if ($running) {
    Write-Host ""
    Write-Host "警告: order-sync 已在运行中" -ForegroundColor Yellow
    Write-Host "如需重新运行，请先执行: pm2 delete order-sync" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

# 启动脚本
Write-Host ""
Write-Host "正在启动脚本..." -ForegroundColor Green
pm2 start ecosystem.config.js

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "脚本已启动！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "查看日志: pm2 logs order-sync" -ForegroundColor Yellow
Write-Host "查看状态: pm2 status" -ForegroundColor Yellow
Write-Host "停止脚本: pm2 stop order-sync" -ForegroundColor Yellow
Write-Host "删除脚本: pm2 delete order-sync" -ForegroundColor Yellow
Write-Host ""

