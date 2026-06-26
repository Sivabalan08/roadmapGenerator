@echo off
echo =========================================
echo Setting up Study Planner Application...
echo =========================================
echo.
echo Installing dependencies (this may take a minute)...
call npm install
echo.
echo Starting development server...
call npm run dev
pause
