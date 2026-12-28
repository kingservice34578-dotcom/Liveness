@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo       Liveness App - Windows Setup
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 20+ from https://nodejs.org/
  pause
  exit /b 1
)
for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
if %NODEMAJOR% LSS 20 (
  echo Please install Node.js version 20 or newer.
  pause
  exit /b 1
)
if not exist ".env" (
  copy ".env.example" ".env" >nul
  powershell -NoProfile -Command "$p='.env'; $s=Get-Content $p -Raw; $t=[Convert]::ToBase64String((1..48 | ForEach-Object {Get-Random -Maximum 256})); $s=$s.Replace('change-this-to-a-long-random-secret',$t); Set-Content -Path $p -Value $s -NoNewline"
)
echo Installing app packages...
call npm install
if errorlevel 1 goto failed
echo Generating Prisma database client...
call npx prisma generate
if errorlevel 1 goto failed
echo Creating local database...
call npx prisma db push
if errorlevel 1 goto failed
echo.
echo SETUP COMPLETE.
echo Your admin token is shown below. Keep it private.
powershell -NoProfile -Command "Get-Content .env | Where-Object { $_ -match '^ADMIN_TOKEN=' }"
echo.
echo Now double-click start-windows.bat
pause
exit /b 0
:failed
echo.
echo Setup failed. Copy the error message and send it to ChatGPT.
pause
exit /b 1
