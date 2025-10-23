@echo off
REM AI Meeting Summarizer - Start Script for Windows
REM This script starts all services using Docker Compose

echo ========================================
echo AI Meeting Summarizer - Starting Services
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running. Please start Docker Desktop.
    exit /b 1
)

REM Check if .env file exists
if not exist ".env" (
    echo WARNING: .env file not found. Creating from template...
    copy .env.example .env
    echo Please edit .env file with your configuration before running again.
    exit /b 1
)

echo Starting services with Docker Compose...
cd infrastructure
docker-compose up -d

if errorlevel 1 (
    echo ERROR: Failed to start services
    exit /b 1
)

echo.
echo ========================================
echo Services started successfully!
echo ========================================
echo.
echo Services are running at:
echo   Frontend:              http://localhost:3000
echo   API Gateway:           http://localhost:8080
echo   User Service:          http://localhost:8081
echo   Transcription Service: http://localhost:8082
echo   AI Service:            http://localhost:8083
echo   MongoDB:               mongodb://localhost:27017
echo   Redis:                 redis://localhost:6379
echo   Elasticsearch:         http://localhost:9200
echo.
echo To view logs:    docker-compose -f infrastructure/docker-compose.yml logs -f
echo To stop:         docker-compose -f infrastructure/docker-compose.yml down
echo.
