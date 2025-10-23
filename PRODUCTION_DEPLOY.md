# 🚀 Production Deployment Guide

## Quick Start

### 1. **Configure Environment**
```bash
cp .env.production .env
# Edit .env with your actual values
```

### 2. **Start Production Stack**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 3. **Verify Services**
```bash
docker-compose -f docker-compose.prod.yml ps
```

### 4. **Access Application**
- Frontend: http://localhost
- API: http://localhost/api
- Metrics: http://localhost:9090

---

## 📋 Pre-Deployment Checklist

- [ ] Update `.env` with secure passwords
- [ ] Set JWT_SECRET to random string
- [ ] Add OpenAI API key
- [ ] Configure domain name
- [ ] Set up SSL certificates
- [ ] Configure firewall rules
- [ ] Set up backups
- [ ] Configure monitoring alerts

---

## 🔧 Service URLs

| Service | URL | Port |
|---------|-----|------|
| Frontend | http://localhost | 80 |
| API Gateway | http://localhost/api | 8080 |
| Transcription | Internal | 8082 |
| AI Service | Internal | 8083 |
| PostgreSQL | Internal | 5432 |
| Redis | Internal | 6379 |
| Nginx | http://localhost | 80/443 |

---

## 📊 Monitoring

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Check health
curl http://localhost/api/health

# View metrics
curl http://localhost:8080/metrics
```

---

## 🔄 Updates

```bash
# Pull latest
git pull

# Rebuild
docker-compose -f docker-compose.prod.yml build

# Restart
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🛑 Shutdown

```bash
docker-compose -f docker-compose.prod.yml down
```

---

**Status**: ✅ Ready for Production
