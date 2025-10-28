# 停止数据同步脚本
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "停止订单数据同步脚本" -ForegroundColor Cyan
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

# 检查是否在运行
$running = pm2 list | Select-String "order-sync"
if (-not $running) {
    Write-Host ""
    Write-Host "order-sync 未在运行中" -ForegroundColor Yellow
    Write-Host ""
    exit 0
}

Write-Host ""
Write-Host "正在停止脚本..." -ForegroundColor Yellow
pm2 stop order-sync

Write-Host ""
Write-Host "正在删除脚本..." -ForegroundColor Yellow
pm2 delete order-sync

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "脚本已停止并删除！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

