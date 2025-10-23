# System Architecture

## Overview

The AI Meeting Summarizer platform follows a microservices architecture with event-driven communication, designed for scalability, reliability, and maintainability.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React + Vite Web App (Port 3000)                        │  │
│  │  - Real-time UI updates via WebSocket                    │  │
│  │  - State management with Zustand                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Node.js + Express (Port 8080)                           │  │
│  │  - Request routing & load balancing                      │  │
│  │  - JWT authentication & authorization                    │  │
│  │  - Rate limiting & circuit breakers                      │  │
│  │  - WebSocket server for real-time communication          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  User Service    │  │  Transcription   │  │  AI Summary      │
│  (Port 8081)     │  │  Service         │  │  Service         │
│                  │  │  (Port 8082)     │  │  (Port 8083)     │
│  Java Spring     │  │                  │  │                  │
│  Boot + MongoDB  │  │  Python FastAPI  │  │  Python FastAPI  │
│                  │  │  + Whisper AI    │  │  + GPT-4 API     │
│  - Auth & Users  │  │                  │  │                  │
│  - Meetings      │  │  - Speech-to-    │  │  - AI Summary    │
│  - Action Items  │  │    Text          │  │  - Key Points    │
│  - Integrations  │  │  - Speaker       │  │  - Action Items  │
│                  │  │    Diarization   │  │  - Sentiment     │
└──────────────────┘  └──────────────────┘  └──────────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Data Layer                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   MongoDB    │  │  Elasticsearch│  │    Redis     │         │
│  │              │  │               │  │              │         │
│  │  - Users     │  │  - Full-text  │  │  - Caching   │         │
│  │  - Meetings  │  │    search     │  │  - Sessions  │         │
│  │  - Transcripts│  │  - Indexing  │  │  - Rate      │         │
│  │              │  │               │  │    limiting  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Frontend (React + Vite)
- **Technology**: React 18, Vite, JavaScript
- **Features**:
  - Real-time transcription display
  - Meeting management dashboard
  - AI summary visualization
  - User authentication
  - Settings & integrations
- **Communication**: REST API + WebSocket

### 2. API Gateway (Node.js)
- **Technology**: Express.js, Socket.io
- **Responsibilities**:
  - Route requests to microservices
  - JWT token validation
  - Rate limiting (100 req/15min)
  - WebSocket connection management
  - Request/response logging
- **Patterns**: Circuit breaker, retry logic

### 3. User Service (Java Spring Boot)
- **Technology**: Spring Boot 3.2, MongoDB
- **Responsibilities**:
  - User registration & authentication
  - Meeting CRUD operations
  - Action item management
  - Integration management
  - User settings
- **Security**: BCrypt password hashing, JWT tokens

### 4. Transcription Service (Python)
- **Technology**: FastAPI, OpenAI Whisper
- **Responsibilities**:
  - Audio file processing
  - Speech-to-text conversion
  - Speaker diarization
  - Multi-language support
  - Timestamp generation
- **AI Models**: Whisper base/medium/large

### 5. AI Summarization Service (Python)
- **Technology**: FastAPI, OpenAI GPT-4
- **Responsibilities**:
  - Generate meeting summaries
  - Extract key points
  - Identify action items
  - Detect decisions
  - Sentiment analysis
- **AI Providers**: OpenAI, Anthropic Claude, Google Gemini

## Data Flow

### Meeting Recording Flow
```
1. User starts recording → Frontend
2. Audio captured → Browser MediaRecorder API
3. Audio chunks sent → API Gateway (WebSocket)
4. Audio stored → Cloud Storage (S3/GCS)
5. Transcription triggered → Transcription Service
6. Whisper processes audio → Text segments
7. Segments sent → Frontend (WebSocket)
8. Real-time display → User sees live transcription
```

### AI Summarization Flow
```
1. User requests summary → Frontend
2. Request routed → API Gateway → AI Service
3. Fetch transcript → Transcription Service
4. Generate summary → GPT-4 API
5. Extract insights → NLP processing
6. Store summary → MongoDB
7. Return to user → Frontend display
```

## Security Architecture

### Authentication Flow
```
1. User login → User Service
2. Validate credentials → BCrypt verification
3. Generate JWT → JwtUtil
4. Return token → Frontend stores in localStorage
5. Subsequent requests → Include Bearer token
6. API Gateway validates → JWT verification
7. Extract user ID → Pass to services
```

### Data Security
- **Encryption at Rest**: AES-256
- **Encryption in Transit**: TLS 1.3
- **Password Hashing**: BCrypt (cost factor 10)
- **Token Expiration**: 24 hours
- **CORS**: Configured for specific origins

## Scalability

### Horizontal Scaling
- **API Gateway**: 3-10 replicas (auto-scaling)
- **User Service**: 2-5 replicas
- **Transcription Service**: 2-8 replicas (CPU intensive)
- **AI Service**: 2-6 replicas (API rate limits)

### Database Scaling
- **MongoDB**: Replica set with 3 nodes
- **Redis**: Cluster mode with 6 nodes
- **Elasticsearch**: 3-node cluster

### Load Balancing
- **Kubernetes**: Service load balancing
- **Cloud**: AWS ALB / GCP Load Balancer
- **Strategy**: Round-robin with health checks

## Monitoring & Observability

### Metrics (Prometheus)
- Request rate, latency, error rate
- CPU, memory, disk usage
- Database connection pool
- Cache hit/miss ratio

### Logging (ELK Stack)
- Centralized log aggregation
- Structured JSON logging
- Log levels: ERROR, WARN, INFO, DEBUG
- Retention: 30 days

### Tracing (Jaeger)
- Distributed request tracing
- Service dependency mapping
- Performance bottleneck identification

## Disaster Recovery

### Backup Strategy
- **MongoDB**: Daily automated backups
- **Files**: Replicated across regions
- **Retention**: 30 days

### High Availability
- **Multi-AZ deployment**: 3 availability zones
- **Database replication**: Primary + 2 replicas
- **Failover**: Automatic with health checks
- **RTO**: < 5 minutes
- **RPO**: < 1 hour

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React + Vite | User interface |
| API Gateway | Node.js + Express | Request routing |
| User Service | Java Spring Boot | Business logic |
| Transcription | Python + FastAPI | Speech-to-text |
| AI Service | Python + FastAPI | Summarization |
| Database | MongoDB | Document storage |
| Search | Elasticsearch | Full-text search |
| Cache | Redis | Session & caching |
| Container | Docker | Containerization |
| Orchestration | Kubernetes | Container management |
| CI/CD | GitHub Actions | Automation |
| Monitoring | Prometheus + Grafana | Metrics & dashboards |
| Logging | ELK Stack | Log management |
