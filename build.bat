@echo off
REM AI Meeting Summarizer - Build Script for Windows
REM This script builds all services and prepares for deployment

echo ========================================
echo AI Meeting Summarizer - Build Script
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running. Please start Docker Desktop.
    exit /b 1
)

echo [1/5] Building Frontend...
cd frontend
if exist "node_modules\" (
    echo Node modules found, skipping install...
) else (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Frontend dependency installation failed
        exit /b 1
    )
)

echo Building frontend...
call npm run build
if errorlevel 1 (
    echo ERROR: Frontend build failed
    exit /b 1
)
cd ..

echo.
echo [2/5] Building API Gateway...
cd backend\api-gateway
if exist "node_modules\" (
    echo Node modules found, skipping install...
) else (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: API Gateway dependency installation failed
        exit /b 1
    )
)
cd ..\..

echo.
echo [3/5] Building Python Services...
cd backend\transcription-service
if exist "venv\" (
    echo Virtual environment found...
) else (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Transcription service dependency installation failed
    exit /b 1
)
deactivate
cd ..\..

cd backend\ai-summarization-service
if exist "venv\" (
    echo Virtual environment found...
) else (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: AI summarization service dependency installation failed
    exit /b 1
)
deactivate
cd ..\..

echo.
echo [4/5] Building Docker Images...
cd infrastructure
docker-compose build
if errorlevel 1 (
    echo ERROR: Docker build failed
    exit /b 1
)
cd ..

echo.
echo [5/5] Running Tests...
cd frontend
call npm test -- --run
cd ..

echo.
echo ========================================
echo Build completed successfully!
echo ========================================
echo.
echo To start the application, run:
echo   cd infrastructure
echo   docker-compose up -d
echo.
