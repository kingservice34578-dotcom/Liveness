@echo off
setlocal
cd /d "%~dp0"
if not exist ".env" (
  echo Please run setup-windows.bat first.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo Dependencies are missing. Run setup-windows.bat first.
  pause
  exit /b 1
)
echo Starting Liveness app...
echo Admin:  http://localhost:4000/admin.html
echo Client: http://localhost:4000/selfie.html
echo Keep this window open while using the app.
call npm start
pause
