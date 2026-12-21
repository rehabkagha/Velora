
@echo off
setlocal
title VELORA Launcher

set "BACKEND_DIR=E:\asp1\Velora.Api\Velora.Api"
set "FRONTEND_DIR=C:\Users\hp\my-shop-frontend"
set "API_URL=http://localhost:5188/api/products"
set "WEB_URL=http://localhost:5173"

echo ======================================
echo          STARTING VELORA
echo ======================================

if not exist "%BACKEND_DIR%\Velora.Api.csproj" (
    echo ERROR: Backend project not found!
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\package.json" (
    echo ERROR: Frontend project not found!
    pause
    exit /b 1
)

REM Start Backend if it is not already responding
echo Checking Backend...

curl.exe -fsSL "%API_URL%" -o nul >nul 2>&1

if errorlevel 1 (
    echo Starting Backend...
    start "VELORA Backend" cmd /k "cd /d "%BACKEND_DIR%" && dotnet run --launch-profile http"
) else (
    echo Backend is already running.
)

REM Wait for Backend
echo Waiting for Backend...

set "API_READY=0"

for /L %%i in (1,1,40) do (
    curl.exe -fsSL "%API_URL%" -o nul >nul 2>&1
    if not errorlevel 1 (
        set "API_READY=1"
        goto BACKEND_READY
    )
    timeout /t 2 /nobreak >nul
)

:BACKEND_READY

if "%API_READY%"=="0" (
    echo ERROR: Backend did not start.
    echo Please check the Backend window.
    pause
    exit /b 1
)

echo Backend is READY!

REM Start React if it is not already responding
echo Checking React...

curl.exe -fsS "%WEB_URL%" -o nul >nul 2>&1

if errorlevel 1 (
    echo Starting React...
    start "VELORA Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort"
) else (
    echo React is already running.
)

REM Wait for React
echo Waiting for React...

set "WEB_READY=0"

for /L %%i in (1,1,30) do (
    curl.exe -fsS "%WEB_URL%" -o nul >nul 2>&1
    if not errorlevel 1 (
        set "WEB_READY=1"
        goto FRONTEND_READY
    )
    timeout /t 2 /nobreak >nul
)

:FRONTEND_READY

if "%WEB_READY%"=="0" (
    echo ERROR: React did not start.
    echo Please check the Frontend window.
    pause
    exit /b 1
)

echo.
echo ======================================
echo       VELORA IS READY!
echo ======================================

start "" "%WEB_URL%"

pause
endlocal
