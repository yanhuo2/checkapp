# 查看数据同步脚本日志
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "查看订单数据同步日志" -ForegroundColor Cyan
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

Write-Host ""
Write-Host "1. 实时日志 (Ctrl+C 退出)" -ForegroundColor Yellow
Write-Host "2. 查看输出日志文件" -ForegroundColor Yellow
Write-Host "3. 查看错误日志文件" -ForegroundColor Yellow
Write-Host "4. 查看最近 100 行日志" -ForegroundColor Yellow
Write-Host ""

$choice = Read-Host "请选择 (1-4)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "正在查看实时日志 (按 Ctrl+C 退出)..." -ForegroundColor Green
        Write-Host ""
        pm2 logs order-sync
    }
    "2" {
        Write-Host ""
        Write-Host "输出日志内容:" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Cyan
        Get-Content -Path "logs/order-sync-out.log" -Tail 100
    }
    "3" {
        Write-Host ""
        Write-Host "错误日志内容:" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Cyan
        Get-Content -Path "logs/order-sync-error.log" -Tail 100
    }
    "4" {
        Write-Host ""
        Write-Host "最近 100 行日志:" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Cyan
        pm2 logs order-sync --lines 100 --nostream
    }
    default {
        Write-Host ""
        Write-Host "无效选择" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""

