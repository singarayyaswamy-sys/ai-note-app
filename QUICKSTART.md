# Quick Start Guide

Get the AI Meeting Summarizer platform running in 5 minutes!

## Prerequisites

- Docker Desktop installed
- 8GB RAM minimum
- OpenAI API key (optional, for AI features)

## Step 1: Clone Repository

```bash
git clone <repository-url>
cd ai-note-app
```

## Step 2: Set Environment Variables

Create `.env` file in `backend/ai-summarization-service/`:

```bash
OPENAI_API_KEY=your-openai-api-key-here
```

## Step 3: Start All Services

```bash
cd infrastructure
docker-compose up -d
```

This command will:
- Pull all required Docker images
- Start MongoDB, Redis, Elasticsearch
- Build and start all microservices
- Start the frontend application

## Step 4: Wait for Services to Start

Check service status:
```bash
docker-compose ps
```

All services should show "Up" status.

## Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Step 6: Create an Account

1. Click "Sign up"
2. Enter your name, email, and password
3. Click "Sign Up"

## Step 7: Start Your First Meeting

1. Click "New Meeting" button
2. Click "Start Recording"
3. Speak into your microphone
4. Watch real-time transcription appear
5. Click "Stop Recording"
6. Click "Generate AI Summary" to get insights

## Service URLs

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **User Service**: http://localhost:8081
- **Transcription Service**: http://localhost:8082
- **AI Service**: http://localhost:8083
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379
- **Elasticsearch**: http://localhost:9200

## Health Checks

Verify all services are running:

```bash
curl http://localhost:8080/health
curl http://localhost:8081/actuator/health
curl http://localhost:8082/health
curl http://localhost:8083/health
```

## Stop Services

```bash
cd infrastructure
docker-compose down
```

## Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs -f

# Restart specific service
docker-compose restart service-name
```

### Port already in use
```bash
# Find process using port
netstat -ano | findstr :8080

# Kill process (Windows)
taskkill /PID <process-id> /F
```

### MongoDB connection issues
```bash
# Restart MongoDB
docker-compose restart mongodb

# Check MongoDB logs
docker-compose logs mongodb
```

## Next Steps

- Read [API Documentation](docs/API_DOCUMENTATION.md)
- Review [Architecture](docs/ARCHITECTURE.md)
- Check [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- Explore integrations (Zoom, Slack, etc.)

## Support

For issues or questions:
- Check documentation in `/docs` folder
- Review logs: `docker-compose logs -f`
- Open an issue on GitHub

## Features to Try

1. **Real-time Transcription**: Start a meeting and see live transcription
2. **AI Summary**: Generate intelligent meeting summaries
3. **Action Items**: Automatically extract tasks and decisions
4. **Multi-language**: Try transcription in different languages
5. **Export**: Download transcripts in various formats
6. **Integrations**: Connect with Slack, Notion, etc.

Enjoy your AI Meeting Summarizer! 🎉
