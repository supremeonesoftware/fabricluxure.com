# Starts MySQL (XAMPP), backend (port 5000) and frontend (port 3006) for local development.
# -SmsTestMode: don't send real SMS; print mobile OTPs in the backend window instead.
param([switch]$SmsTestMode)
$root = $PSScriptRoot

if (-not (Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process C:\xampp\mysql\bin\mysqld.exe -ArgumentList '--defaults-file=C:\xampp\mysql\bin\my.ini', '--standalone' -WindowStyle Hidden
    Start-Sleep 5
}

$smsEnv = if ($SmsTestMode) { "`$env:SMS_DEV_MODE='true'; " } else { "" }
# Local DB credentials come from backend\.env.local (loaded before .env, so they win).
# Don't set $env:DB_PASSWORD='' here: in Windows PowerShell that deletes the variable,
# and the server password from .env gets used with the local root user instead.
# node --watch restarts the server when backend files change (no nodemon needed).
Start-Process powershell -ArgumentList '-NoExit', '-Command', "$smsEnv`$env:FRONTEND_URL='http://localhost:3006'; cd '$root\backend'; node --watch --env-file=.env.local server.js"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "cd '$root\client'; npm run dev"

Start-Sleep 15
Start-Process http://localhost:3006
