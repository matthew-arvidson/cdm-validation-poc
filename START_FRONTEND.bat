@echo off
echo ========================================
echo Starting CDM Accelerator Frontend
echo ========================================
echo.
echo Node Version:
node -v
echo.
echo Installing dependencies (if needed)...
cd frontend
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
)
echo.
echo Starting Vite dev server on port 5173...
echo.
call npm run dev

