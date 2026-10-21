# Starts MySQL (XAMPP), backend (port 5000) and frontend (port 3006) for local development.
$root = $PSScriptRoot

if (-not (Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process C:\xampp\mysql\bin\mysqld.exe -ArgumentList '--defaults-file=C:\xampp\mysql\bin\my.ini', '--standalone' -WindowStyle Hidden
    Start-Sleep 5
}

Start-Process powershell -ArgumentList '-NoExit', '-Command', "`$env:DB_USER='root'; `$env:DB_PASSWORD=''; `$env:FRONTEND_URL='http://localhost:3006'; cd '$root\backend'; npx nodemon server.js"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "cd '$root\client'; npm run dev"

Start-Sleep 15
Start-Process http://localhost:3006
