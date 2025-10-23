# Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.10+
- Java 17+
- Docker & Docker Compose
- MongoDB
- Redis

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd ai-note-app
```

### Step 2: Environment Setup

Create `.env` files in each service:

**API Gateway (.env)**
```
PORT=8080
JWT_SECRET=your-secret-key
USER_SERVICE_URL=http://localhost:8081
TRANSCRIPTION_SERVICE_URL=http://localhost:8082
AI_SERVICE_URL=http://localhost:8083
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=http://localhost:8080
```

**AI Summarization Service (.env)**
```
OPENAI_API_KEY=your-openai-api-key
```

### Step 3: Start with Docker Compose
```bash
cd infrastructure
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Redis on port 6379
- Elasticsearch on port 9200
- API Gateway on port 8080
- User Service on port 8081
- Transcription Service on port 8082
- AI Summarization Service on port 8083
- Frontend on port 3000

### Step 4: Access Application
Open browser: http://localhost:3000

## Manual Service Setup

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### API Gateway
```bash
cd backend/api-gateway
npm install
npm start
```

### User Service
```bash
cd backend/user-service
mvn clean install
mvn spring-boot:run
```

### Transcription Service
```bash
cd backend/transcription-service
pip install -r requirements.txt
python main.py
```

### AI Summarization Service
```bash
cd backend/ai-summarization-service
pip install -r requirements.txt
python main.py
```

## Production Deployment

### Kubernetes Deployment

#### Step 1: Build Docker Images
```bash
docker build -t ai-meeting/api-gateway:latest ./backend/api-gateway
docker build -t ai-meeting/user-service:latest ./backend/user-service
docker build -t ai-meeting/transcription-service:latest ./backend/transcription-service
docker build -t ai-meeting/ai-service:latest ./backend/ai-summarization-service
docker build -t ai-meeting/frontend:latest ./frontend
```

#### Step 2: Push to Registry
```bash
docker push ai-meeting/api-gateway:latest
docker push ai-meeting/user-service:latest
docker push ai-meeting/transcription-service:latest
docker push ai-meeting/ai-service:latest
docker push ai-meeting/frontend:latest
```

#### Step 3: Create Secrets
```bash
kubectl create secret generic app-secrets \
  --from-literal=jwt-secret=your-secret-key \
  --from-literal=openai-api-key=your-openai-key \
  -n ai-meeting-summarizer

kubectl create secret generic mongodb-secret \
  --from-literal=password=your-mongodb-password \
  -n ai-meeting-summarizer
```

#### Step 4: Deploy to Kubernetes
```bash
kubectl apply -f infrastructure/kubernetes/namespace.yaml
kubectl apply -f infrastructure/kubernetes/mongodb-deployment.yaml
kubectl apply -f infrastructure/kubernetes/api-gateway-deployment.yaml
```

#### Step 5: Verify Deployment
```bash
kubectl get pods -n ai-meeting-summarizer
kubectl get services -n ai-meeting-summarizer
```

### AWS Deployment

#### Using EKS
```bash
# Create EKS cluster
eksctl create cluster --name ai-meeting-cluster --region us-east-1

# Configure kubectl
aws eks update-kubeconfig --name ai-meeting-cluster --region us-east-1

# Deploy application
kubectl apply -f infrastructure/kubernetes/
```

#### Using EC2
1. Launch EC2 instances
2. Install Docker and Docker Compose
3. Clone repository
4. Run `docker-compose up -d`

### Google Cloud Deployment

#### Using GKE
```bash
# Create GKE cluster
gcloud container clusters create ai-meeting-cluster --zone us-central1-a

# Get credentials
gcloud container clusters get-credentials ai-meeting-cluster --zone us-central1-a

# Deploy application
kubectl apply -f infrastructure/kubernetes/
```

## Monitoring & Logging

### Prometheus Setup
```bash
kubectl apply -f infrastructure/monitoring/prometheus.yaml
```

### Grafana Setup
```bash
kubectl apply -f infrastructure/monitoring/grafana.yaml
```

### Access Dashboards
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

## Scaling

### Horizontal Pod Autoscaling
```bash
kubectl autoscale deployment api-gateway \
  --cpu-percent=70 \
  --min=3 \
  --max=10 \
  -n ai-meeting-summarizer
```

### Manual Scaling
```bash
kubectl scale deployment api-gateway --replicas=5 -n ai-meeting-summarizer
```

## Backup & Recovery

### MongoDB Backup
```bash
mongodump --uri="mongodb://admin:password@localhost:27017" --out=/backup
```

### Restore
```bash
mongorestore --uri="mongodb://admin:password@localhost:27017" /backup
```

## Troubleshooting

### Check Logs
```bash
# Docker Compose
docker-compose logs -f service-name

# Kubernetes
kubectl logs -f deployment/api-gateway -n ai-meeting-summarizer
```

### Debug Pod
```bash
kubectl exec -it pod-name -n ai-meeting-summarizer -- /bin/sh
```

### Check Service Health
```bash
curl http://localhost:8080/health
curl http://localhost:8081/actuator/health
curl http://localhost:8082/health
curl http://localhost:8083/health
```
