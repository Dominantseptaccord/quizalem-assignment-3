@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>&1
if errorlevel 1 goto failed
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
call npm.cmd run dev -- --open %*
if errorlevel 1 goto failed
exit /b 0
:failed
echo QuizAlem could not start. Install Node.js LTS if npm.cmd was not found.
pause
exit /b 1
