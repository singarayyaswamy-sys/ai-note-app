# Installation Guide

Complete installation instructions for the AI Meeting Summarizer platform.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Quick Installation](#quick-installation)
3. [Manual Installation](#manual-installation)
4. [Configuration](#configuration)
5. [Verification](#verification)
6. [Troubleshooting](#troubleshooting)

## System Requirements

### Minimum Requirements
- **OS**: Windows 10/11, macOS 10.15+, or Linux
- **RAM**: 8GB
- **Storage**: 10GB free space
- **CPU**: 4 cores recommended

### Software Requirements
- Docker Desktop 20.10+
- Docker Compose 2.0+
- Node.js 18+ (for manual setup)
- Python 3.10+ (for manual setup)
- Java 17+ (for manual setup)

## Quick Installation

### Windows

1. **Run Setup Script**
```cmd
setup.bat
```

This will:
- Check prerequisites
- Create environment files
- Start all services with Docker Compose
- Verify service health

2. **Access Application**
```
http://localhost:3000
```

### macOS/Linux

1. **Make script executable**
```bash
chmod +x setup.sh
```

2. **Run setup**
```bash
./setup.sh
```

3. **Access Application**
```
http://localhost:3000
```

## Manual Installation

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd ai-note-app
```

### Step 2: Environment Configuration

#### Frontend
```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=http://localhost:8080
```

#### API Gateway
```bash
cd backend/api-gateway
cp .env.example .env
```

Edit `.env`:
```
PORT=8080
JWT_SECRET=your-secret-key-change-this
USER_SERVICE_URL=http://localhost:8081
TRANSCRIPTION_SERVICE_URL=http://localhost:8082
AI_SERVICE_URL=http://localhost:8083
```

#### AI Summarization Service
```bash
cd backend/ai-summarization-service
cp .env.example .env
```

Edit `.env`:
```
OPENAI_API_KEY=your-openai-api-key-here
```

### Step 3: Start Infrastructure Services

```bash
cd infrastructure
docker-compose up -d mongodb redis elasticsearch
```

Wait for services to be ready (30 seconds).

### Step 4: Start Backend Services

#### Option A: Using Docker
```bash
docker-compose up -d api-gateway user-service transcription-service ai-summarization-service
```

#### Option B: Manual Start

**API Gateway**
```bash
cd backend/api-gateway
npm install
npm start
```

**User Service**
```bash
cd backend/user-service
mvn clean install
mvn spring-boot:run
```

**Transcription Service**
```bash
cd backend/transcription-service
pip install -r requirements.txt
python main.py
```

**AI Summarization Service**
```bash
cd backend/ai-summarization-service
pip install -r requirements.txt
python main.py
```

### Step 5: Start Frontend

#### Option A: Using Docker
```bash
docker-compose up -d frontend
```

#### Option B: Development Mode
```bash
cd frontend
npm install
npm run dev
```

## Configuration

### Database Configuration

**MongoDB Connection String**
```
mongodb://admin:password@localhost:27017/ai_meeting_summarizer?authSource=admin
```

**Change MongoDB Password**
Edit `infrastructure/docker-compose.yml`:
```yaml
environment:
  MONGO_INITDB_ROOT_PASSWORD: your-new-password
```

### API Keys

**OpenAI API Key** (Required for AI features)
1. Get key from https://platform.openai.com/api-keys
2. Add to `backend/ai-summarization-service/.env`:
```
OPENAI_API_KEY=sk-...
```

**Optional API Keys**
- Anthropic Claude: `ANTHROPIC_API_KEY`
- Google Gemini: `GOOGLE_API_KEY`

### Security Configuration

**JWT Secret** (Production)
Generate secure secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Add to `backend/api-gateway/.env`:
```
JWT_SECRET=generated-secret-here
```

### Port Configuration

Default ports:
- Frontend: 3000
- API Gateway: 8080
- User Service: 8081
- Transcription Service: 8082
- AI Service: 8083
- MongoDB: 27017
- Redis: 6379
- Elasticsearch: 9200

To change ports, edit `docker-compose.yml` or service configurations.

## Verification

### Check Service Status

**Docker Compose**
```bash
docker-compose ps
```

All services should show "Up" status.

### Health Checks

```bash
# API Gateway
curl http://localhost:8080/health

# User Service
curl http://localhost:8081/actuator/health

# Transcription Service
curl http://localhost:8082/health

# AI Service
curl http://localhost:8083/health
```

Expected response: `{"status":"healthy"}`

### Test Frontend

1. Open http://localhost:3000
2. Should see login page
3. Click "Sign up" to create account

### Test API

```bash
# Register user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Troubleshooting

### Services Won't Start

**Check Docker**
```bash
docker --version
docker-compose --version
```

**Check Logs**
```bash
docker-compose logs -f service-name
```

**Restart Services**
```bash
docker-compose restart
```

### Port Already in Use

**Windows**
```cmd
netstat -ano | findstr :8080
taskkill /PID <process-id> /F
```

**macOS/Linux**
```bash
lsof -ti:8080 | xargs kill -9
```

### MongoDB Connection Failed

**Check MongoDB Status**
```bash
docker-compose logs mongodb
```

**Restart MongoDB**
```bash
docker-compose restart mongodb
```

**Connect to MongoDB**
```bash
docker exec -it ai-meeting-mongodb mongosh -u admin -p password
```

### Frontend Build Errors

**Clear Cache**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Check Node Version**
```bash
node --version  # Should be 18+
```

### Python Service Errors

**Install Dependencies**
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

**Check Python Version**
```bash
python --version  # Should be 3.10+
```

### Java Service Errors

**Check Java Version**
```bash
java -version  # Should be 17+
```

**Clean Build**
```bash
cd backend/user-service
mvn clean install -U
```

### OpenAI API Errors

**Verify API Key**
```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

**Check Quota**
Visit https://platform.openai.com/account/usage

### Memory Issues

**Increase Docker Memory**
1. Open Docker Desktop
2. Settings → Resources
3. Increase Memory to 8GB+
4. Apply & Restart

### Network Issues

**Reset Docker Network**
```bash
docker-compose down
docker network prune
docker-compose up -d
```

## Uninstallation

### Stop Services
```bash
cd infrastructure
docker-compose down
```

### Remove Volumes (Delete Data)
```bash
docker-compose down -v
```

### Remove Images
```bash
docker-compose down --rmi all
```

### Complete Cleanup
```bash
docker system prune -a --volumes
```

## Next Steps

After successful installation:

1. Read [QUICKSTART.md](QUICKSTART.md) for usage guide
2. Review [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
3. Check [ARCHITECTURE.md](docs/ARCHITECTURE.md)
4. Explore integrations and features

## Support

- **Documentation**: Check `/docs` folder
- **Logs**: `docker-compose logs -f`
- **Issues**: Open GitHub issue
- **Email**: support@aimeetingsummarizer.com

## Updates

### Update Services
```bash
git pull
docker-compose pull
docker-compose up -d
```

### Update Dependencies
```bash
# Frontend
cd frontend && npm update

# Backend
cd backend/user-service && mvn clean install
```

---

**Installation complete! Enjoy your AI Meeting Summarizer! 🎉**
