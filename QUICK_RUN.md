# Quick Run Guide - Development Mode

Since Docker build is taking time, here's how to run the services locally for development:

## Step 1: Start Infrastructure (MongoDB, Redis, Elasticsearch)

```bash
docker-compose -f docker-compose-simple.yml up -d
```

This starts only the databases and takes ~30 seconds.

## Step 2: Start Backend Services Manually

### Terminal 1 - API Gateway
```bash
cd backend/api-gateway
npm install
npm start
```
Runs on: http://localhost:8080

### Terminal 2 - Transcription Service
```bash
cd backend/transcription-service
pip install -r requirements.txt
python main.py
```
Runs on: http://localhost:8082

### Terminal 3 - AI Summarization Service
```bash
cd backend/ai-summarization-service
pip install -r requirements.txt
python main.py
```
Runs on: http://localhost:8083

### Terminal 4 - User Service (Java)
```bash
cd backend/user-service
mvn spring-boot:run
```
Runs on: http://localhost:8081

## Step 3: Start Frontend

### Terminal 5 - Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on: http://localhost:3000

## Access Application

Open browser: **http://localhost:3000**

## Quick Test

1. Click "Sign up"
2. Create account
3. Click "New Meeting"
4. Start recording

## Stop Services

Press `Ctrl+C` in each terminal, then:

```bash
docker-compose -f docker-compose-simple.yml down
```

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :8080
taskkill /PID <pid> /F
```

### MongoDB Connection Failed
```bash
docker-compose -f docker-compose-simple.yml restart mongodb
```

### Python Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

## Environment Variables

Make sure these files exist:
- `backend/api-gateway/.env`
- `backend/ai-summarization-service/.env` (with OPENAI_API_KEY)
- `frontend/.env`

## Service Health Checks

```bash
curl http://localhost:8080/health
curl http://localhost:8082/health
curl http://localhost:8083/health
```

---

**This is the fastest way to get started for development!**
