@echo off
echo ========================================
echo AI Meeting Summarizer - Setup Script
echo ========================================
echo.

echo Checking prerequisites...
echo.

where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker is not installed. Please install Docker Desktop.
    pause
    exit /b 1
)
echo [OK] Docker is installed

where docker-compose >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker Compose is not installed.
    pause
    exit /b 1
)
echo [OK] Docker Compose is installed

echo.
echo ========================================
echo Setting up environment files...
echo ========================================
echo.

if not exist "frontend\.env" (
    copy "frontend\.env.example" "frontend\.env"
    echo [OK] Created frontend\.env
) else (
    echo [SKIP] frontend\.env already exists
)

if not exist "backend\api-gateway\.env" (
    copy "backend\api-gateway\.env.example" "backend\api-gateway\.env"
    echo [OK] Created backend\api-gateway\.env
) else (
    echo [SKIP] backend\api-gateway\.env already exists
)

if not exist "backend\ai-summarization-service\.env" (
    copy "backend\ai-summarization-service\.env.example" "backend\ai-summarization-service\.env"
    echo [OK] Created backend\ai-summarization-service\.env
    echo.
    echo [IMPORTANT] Please add your OpenAI API key to:
    echo backend\ai-summarization-service\.env
    echo.
) else (
    echo [SKIP] backend\ai-summarization-service\.env already exists
)

echo.
echo ========================================
echo Starting services with Docker Compose...
echo ========================================
echo.

cd infrastructure
docker-compose up -d

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to start services
    pause
    exit /b 1
)

echo.
echo ========================================
echo Waiting for services to be ready...
echo ========================================
echo.

timeout /t 10 /nobreak >nul

echo Checking service health...
echo.

curl -s http://localhost:8080/health >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] API Gateway is running
) else (
    echo [WARN] API Gateway is starting...
)

curl -s http://localhost:8082/health >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Transcription Service is running
) else (
    echo [WARN] Transcription Service is starting...
)

curl -s http://localhost:8083/health >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] AI Service is running
) else (
    echo [WARN] AI Service is starting...
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Services are starting up. Please wait 1-2 minutes for all services to be ready.
echo.
echo Access the application at:
echo   http://localhost:3000
echo.
echo API Gateway:
echo   http://localhost:8080
echo.
echo To view logs:
echo   docker-compose logs -f
echo.
echo To stop services:
echo   docker-compose down
echo.
echo For more information, see QUICKSTART.md
echo.
pause
