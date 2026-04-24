@echo off
cls
echo ===============================================
echo   Stock Portfolio Analyzer - Starting...
echo ===============================================

REM Stop ALL old processes
echo Stopping old processes...
for /f "tokens=2" %%a in ('tasklist ^| findstr python.exe') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=2" %%a in ('tasklist ^| findstr node.exe') do taskkill /F /PID %%a >nul 2>&1
timeout /t 3 >nul

REM Clear Python cache
cd /d "%~dp0\backend"
for /d /r %%d in (__pycache__) do @if exist "%%d" rmdir /S /Q "%%d" 2>nul

REM Start backend
cd /d "%~dp0"
start "BACKEND" cmd /k "cd backend && ..\venv\Scripts\python enhanced_portfolio_api.py"
timeout /t 10 >nul

REM Start frontend
start "FRONTEND" cmd /k "cd frontend && npm start"
timeout /t 15 >nul

REM Open browser
start http://localhost:3000/upload

echo.
echo Ready! Keep both terminal windows open.
pause
