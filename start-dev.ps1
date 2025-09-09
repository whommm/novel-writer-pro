param(
  [int]$Port = 3002
)

$ErrorActionPreference = 'Stop'

$backend = 'e:\yz\novelwriterapp\novel-writer-pro\backend'
$frontend = 'e:\yz\novelwriterapp\novel-writer-pro\frontend'

Write-Host '[NWPro] 安装后端依赖...' -ForegroundColor Cyan
Push-Location $backend
try {
  npm install
} finally {
  Pop-Location
}

Write-Host '[NWPro] 安装前端依赖...' -ForegroundColor Cyan
Push-Location $frontend
try {
  npm install
} finally {
  Pop-Location
}

Write-Host ('[NWPro] 启动后端 (端口: {0})...' -f $Port) -ForegroundColor Cyan
Start-Process -FilePath 'powershell' -WorkingDirectory $backend -ArgumentList '-NoExit','-Command',("$env:PORT={0}; npm run dev" -f $Port) | Out-Null

Start-Sleep -Seconds 2

$health = ('http://localhost:{0}/health' -f $Port)
Write-Host ('[NWPro] 健康检查: {0}' -f $health) -ForegroundColor Cyan
try {
  $resp = Invoke-WebRequest -Uri $health -UseBasicParsing -TimeoutSec 5
  Write-Host ('[NWPro] 后端健康: {0}' -f $resp.StatusCode) -ForegroundColor Green
} catch {
  Write-Warning '[NWPro] 健康检查失败，可能仍在启动或端口被占用（已启用自动回退）。'
}

Write-Host '[NWPro] 启动前端 (http://localhost:5173)...' -ForegroundColor Cyan
Start-Process -FilePath 'powershell' -WorkingDirectory $frontend -ArgumentList '-NoExit','-Command','npm run dev' | Out-Null

Start-Sleep -Seconds 2

try {
  Start-Process 'http://localhost:5173' | Out-Null
} catch {}

Write-Host '[NWPro] 已在两个独立窗口启动前后端。若端口被占用，后端会自动尝试下一个端口。' -ForegroundColor Green
