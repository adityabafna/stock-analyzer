@echo off
cls
echo ================================================================================
echo   Stock Portfolio Analyzer - Starting...
echo ================================================================================
echo.

REM Kill all old processes
echo [1/5] Stopping old processes...
for /f "tokens=2" %%a in ('tasklist ^| findstr python.exe') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=2" %%a in ('tasklist ^| findstr node.exe') do taskkill /F /PID %%a >nul 2>&1
timeout /t 3 >nul
echo    Done.

REM Clear Python cache to force reload of updated code
echo [2/5] Clearing Python cache...
cd /d "%~dp0\backend"
for /d /r %%d in (__pycache__) do @if exist "%%d" rmdir /S /Q "%%d" 2>nul
cd /d "%~dp0"
echo    Done.

REM Start backend server
echo [3/5] Starting Backend Server (Port 5000)...
start "BACKEND SERVER" cmd /k "title BACKEND && cd backend && ..\venv\Scripts\python enhanced_portfolio_api.py"
echo    Backend starting... (wait 10 seconds)
timeout /t 10 >nul

REM Start frontend server
echo [4/5] Starting Frontend Server (Port 3000)...
start "FRONTEND SERVER" cmd /k "title FRONTEND && cd frontend && npm start"
echo    Frontend starting... (wait 15 seconds)
timeout /t 15 >nul

REM Open browser
echo [5/5] Opening browser...
start http://localhost:3000/upload
timeout /t 2 >nul

cls
echo ================================================================================
echo   APPLICATION READY!
echo ================================================================================
echo.
echo   Backend:  http://localhost:5000 (API)
echo   Frontend: http://localhost:3000 (Web UI)
echo.
echo   USAGE:
echo   1. Upload your portfolio Excel/CSV file (any broker)
echo   2. Click "My Portfolio"
echo   3. Click "Analyze" on any stock
echo   4. View recommendation popup
echo   5. Click "View Full Chart Analysis" for detailed charts
echo.
echo   KEEP BOTH TERMINAL WINDOWS OPEN!
echo   - Close "BACKEND" window = API stops working
echo   - Close "FRONTEND" window = Web UI stops working
echo.
echo   To stop: Close both terminal windows
echo   To restart: Run START.bat again
echo.
echo ================================================================================
echo.
pause
