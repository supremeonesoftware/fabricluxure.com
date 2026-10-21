@echo off
REM Starts MySQL (XAMPP), backend (port 5000) and frontend (port 3006), then opens the site.
cd /d %~dp0

tasklist /FI "IMAGENAME eq mysqld.exe" | find /I "mysqld.exe" >nul
if errorlevel 1 (
  echo Starting MySQL...
  start "MySQL" /min C:\xampp\mysql\bin\mysqld.exe --defaults-file=C:\xampp\mysql\bin\my.ini --standalone
  timeout /t 5 /nobreak >nul
)

echo Starting backend...
start "Backend :5000" cmd /k "cd /d %~dp0backend && npm run local"

echo Starting frontend...
start "Frontend :3006" cmd /k "cd /d %~dp0client && npm run dev"

timeout /t 15 /nobreak >nul
start http://localhost:3006
