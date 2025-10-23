# AI Meeting Summarizer - Deployment Guide

## Prerequisites

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- Node.js 18+
- Python 3.10+
- Java 17+ (for user-service)
- Git

## Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd ai-note-app
```

### 2. Configure Environment

```bash
# Copy environment template
copy .env.example .env

# Edit .env with your configuration
# IMPORTANT: Change JWT_SECRET and add your API keys
```

### 3. Build (Windows)

```bash
build.bat
```

### 4. Start Services (Windows)

```bash
start.bat
```

## Manual Setup

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend Services

#### API Gateway
```bash
cd backend/api-gateway
npm install
npm start
```

#### Transcription Service
```bash
cd backend/transcription-service
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
python main.py
```

#### AI Summarization Service
```bash
cd backend/ai-summarization-service
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
python main.py
```

## Docker Deployment

### Development (Simple)

```bash
cd infrastructure
docker-compose -f ../docker-compose-simple.yml up -d
```

### Full Stack

```bash
cd infrastructure
docker-compose up -d
```

### Check Status

```bash
docker-compose ps
docker-compose logs -f
```

### Stop Services

```bash
docker-compose down
```

## Kubernetes Deployment

### Prerequisites

- kubectl configured
- Kubernetes cluster running
- Docker images pushed to registry

### Deploy

```bash
# Create namespace
kubectl create namespace ai-meeting-summarizer

# Create secrets
kubectl create secret generic app-secrets \
  --from-literal=jwt-secret=your-secret-key \
  --from-literal=openai-api-key=your-openai-key \
  -n ai-meeting-summarizer

# Deploy services
kubectl apply -f infrastructure/kubernetes/

# Check status
kubectl get pods -n ai-meeting-summarizer
kubectl get services -n ai-meeting-summarizer
```

## Production Checklist

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET
- [ ] Configure ALLOWED_ORIGINS properly
- [ ] Add SSL/TLS certificates
- [ ] Enable authentication on MongoDB
- [ ] Configure backup strategy
- [ ] Set up monitoring (Prometheus/Grafana)
- [ ] Configure log aggregation (ELK)
- [ ] Set resource limits
- [ ] Enable auto-scaling
- [ ] Configure CDN for frontend
- [ ] Set up CI/CD pipeline

## Security Best Practices

1. **Environment Variables**: Never commit .env files
2. **Secrets Management**: Use Kubernetes secrets or AWS Secrets Manager
3. **Network Security**: Use VPC and security groups
4. **API Security**: Implement rate limiting and API keys
5. **Data Encryption**: Enable encryption at rest and in transit
6. **Regular Updates**: Keep dependencies updated
7. **Audit Logging**: Enable comprehensive logging
8. **Access Control**: Implement RBAC

## Troubleshooting

### Services Not Starting

```bash
# Check Docker logs
docker-compose logs <service-name>

# Check container status
docker ps -a

# Restart specific service
docker-compose restart <service-name>
```

### Database Connection Issues

```bash
# Check MongoDB
docker exec -it ai-meeting-mongodb mongosh

# Check Redis
docker exec -it ai-meeting-redis redis-cli ping
```

### Port Conflicts

```bash
# Check what's using a port (Windows)
netstat -ano | findstr :8080

# Kill process (Windows)
taskkill /PID <pid> /F
```

## Monitoring

### Health Checks

- API Gateway: http://localhost:8080/health
- User Service: http://localhost:8081/health
- Transcription: http://localhost:8082/health
- AI Service: http://localhost:8083/health

### Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api-gateway

# Last 100 lines
docker-compose logs --tail=100
```

## Scaling

### Docker Compose

```bash
# Scale specific service
docker-compose up -d --scale api-gateway=3
```

### Kubernetes

```bash
# Scale deployment
kubectl scale deployment api-gateway --replicas=5 -n ai-meeting-summarizer

# Auto-scaling
kubectl autoscale deployment api-gateway \
  --cpu-percent=70 \
  --min=2 \
  --max=10 \
  -n ai-meeting-summarizer
```

## Backup and Recovery

### MongoDB Backup

```bash
docker exec ai-meeting-mongodb mongodump \
  --out /backup \
  --username admin \
  --password password
```

### Restore

```bash
docker exec ai-meeting-mongodb mongorestore \
  /backup \
  --username admin \
  --password password
```

## Support

For issues and questions:
- GitHub Issues: <repository-url>/issues
- Documentation: <docs-url>
- Email: support@aimeetingsummarizer.com
