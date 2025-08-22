# 🐳 Docker Guide for FHIR AI Assistant

This guide covers how to containerize and run the FHIR AI Assistant using Docker.

## 📋 Prerequisites

- **Docker Desktop** installed and running
- **Docker Compose** (included with Docker Desktop)
- **Git** repository cloned locally

## 🏗️ Project Structure

```
FHIR-AI-Assistant/
├── backend/
│   ├── Dockerfile              ← Backend container
│   ├── .dockerignore
│   ├── requirements.txt
│   ├── flask_app.py
│   └── fhir_nlp_service.py
├── frontend/
│   ├── Dockerfile              ← Frontend container
│   ├── .dockerignore
│   ├── nginx.conf              ← Nginx configuration
│   ├── package.json
│   └── src/
├── docker-compose.yml          ← Development setup
└── docker-compose.prod.yml     ← Production setup
```

## 🚀 Quick Start

### Option 1: Full Application with Docker Compose (Recommended)

```bash
# Clone and navigate to project
git clone https://github.com/abduldattijo/FHIR-AI-Assistant.git
cd FHIR-AI-Assistant

# Build and run all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
# Health Check: http://localhost:5000/health
```

### Option 2: Individual Containers

```bash
# Build and run backend only
cd backend
docker build -t fhir-ai-backend .
docker run -p 5000:5000 --env ENVIRONMENT=development fhir-ai-backend

# Build and run frontend only (in new terminal)
cd frontend
docker build -t fhir-ai-frontend .
docker run -p 3000:80 fhir-ai-frontend
```

## 🔧 Docker Commands Reference

### Development Commands

```bash
# Start all services (development mode)
docker-compose up

# Start services in background
docker-compose up -d

# Build and start (rebuild images)
docker-compose up --build

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Production Commands

```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up --build -d

# View production logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop production
docker-compose -f docker-compose.prod.yml down
```

### Individual Service Commands

```bash
# Build specific service
docker-compose build backend
docker-compose build frontend

# Start specific service
docker-compose up backend
docker-compose up frontend

# Restart specific service
docker-compose restart backend

# View logs for specific service
docker-compose logs -f backend
```

## 🛠️ Development Workflow

### Hot Reload Development

The development setup includes volume mounting for hot reload:

```bash
# Start development environment
docker-compose up

# Make changes to your code
# - Backend: Edit files in ./backend/
# - Frontend: Edit files in ./frontend/src/

# Changes will be reflected automatically
```

### Debugging

```bash
# Access running container shell
docker-compose exec backend bash
docker-compose exec frontend sh

# View container processes
docker-compose ps

# Inspect container details
docker inspect fhir-ai-backend
docker inspect fhir-ai-frontend
```

## 🌐 Environment Configuration

### Development Environment

```bash
# Edit docker-compose.yml
services:
  backend:
    environment:
      - ENVIRONMENT=development
      - FRONTEND_URL=http://localhost:3000
  
  frontend:
    environment:
      - REACT_APP_API_URL=http://localhost:5000
      - REACT_APP_ENVIRONMENT=development
```

### Production Environment

```bash
# Edit docker-compose.prod.yml
services:
  backend:
    environment:
      - ENVIRONMENT=production
      - FRONTEND_URL=https://your-domain.com
  
  frontend:
    environment:
      - REACT_APP_API_URL=https://api.your-domain.com
      - REACT_APP_ENVIRONMENT=production
```

## 🔍 Health Checks and Monitoring

### Built-in Health Checks

Both containers include health checks:

```bash
# Check container health
docker-compose ps

# Manual health check
curl http://localhost:5000/health
curl http://localhost:3000/health
```

### Monitor Container Resources

```bash
# View resource usage
docker stats

# View specific container stats
docker stats fhir-ai-backend fhir-ai-frontend
```

## 🚀 Deployment Scenarios

### Scenario 1: Local Development

```bash
# Quick start for development
docker-compose up --build
```

**Access:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Scenario 2: Production Server

```bash
# Deploy to production server
docker-compose -f docker-compose.prod.yml up --build -d

# Set up reverse proxy (nginx/traefik) for HTTPS
# Configure domain and SSL certificates
```

### Scenario 3: Cloud Deployment

**AWS ECS/Fargate:**
```bash
# Use docker-compose.prod.yml as base
# Configure AWS ECS task definitions
# Set up Application Load Balancer
```

**Google Cloud Run:**
```bash
# Build and push images to Container Registry
docker build -t gcr.io/PROJECT_ID/fhir-ai-backend ./backend
docker build -t gcr.io/PROJECT_ID/fhir-ai-frontend ./frontend

# Deploy to Cloud Run
gcloud run deploy --image gcr.io/PROJECT_ID/fhir-ai-backend
gcloud run deploy --image gcr.io/PROJECT_ID/fhir-ai-frontend
```

## 🛡️ Security Best Practices

### Container Security

- ✅ **Non-root users** in both containers
- ✅ **Multi-stage builds** for minimal attack surface
- ✅ **Health checks** for container monitoring
- ✅ **.dockerignore** files to exclude sensitive data

### Network Security

```bash
# Custom network isolation
networks:
  fhir-network:
    driver: bridge
    name: fhir-ai-network

# Internal service communication
services:
  backend:
    networks:
      - fhir-network
  frontend:
    networks:
      - fhir-network
```

## 🐛 Troubleshooting

### Common Issues

**Port conflicts:**
```bash
# Check what's using ports
lsof -i :3000
lsof -i :5000

# Use different ports
docker-compose up --build -p 3001:80 frontend
```

**Build failures:**
```bash
# Clean rebuild
docker-compose down
docker system prune -a
docker-compose up --build
```

**Container won't start:**
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Debug container
docker-compose run --rm backend bash
```

**Connection issues:**
```bash
# Verify network
docker network ls
docker network inspect fhir-ai-network

# Test connectivity between containers
docker-compose exec frontend curl http://backend:5000/health
```

### Performance Optimization

```bash
# Optimize images
docker image prune
docker container prune
docker volume prune

# Multi-stage build optimization
# Use .dockerignore effectively
# Minimize layers in Dockerfile
```

## 📊 Monitoring and Logs

### Centralized Logging

```bash
# View all logs
docker-compose logs -f

# Filter by service
docker-compose logs -f backend
docker-compose logs -f frontend

# Save logs to file
docker-compose logs > application.log
```

### Log Rotation (Production)

```yaml
# In docker-compose.prod.yml
services:
  backend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

## 🔄 Backup and Restore

### Data Backup

```bash
# Backup volumes
docker run --rm -v fhir-data:/data -v $(pwd):/backup ubuntu tar czf /backup/backup.tar.gz -C /data .

# Restore volumes
docker run --rm -v fhir-data:/data -v $(pwd):/backup ubuntu tar xzf /backup/backup.tar.gz -C /data
```

## 📈 Scaling

### Horizontal Scaling

```bash
# Scale backend service
docker-compose up --scale backend=3

# With load balancer
# Add nginx/traefik for load balancing
```

---

## 🎯 Quick Reference

| Command | Description |
|---------|-------------|
| `docker-compose up` | Start development environment |
| `docker-compose up -d` | Start in background |
| `docker-compose down` | Stop and remove containers |
| `docker-compose logs -f` | Follow logs |
| `docker-compose ps` | List running containers |
| `docker-compose restart` | Restart services |
| `docker-compose exec <service> bash` | Access container shell |

---

**🚀 Your FHIR AI Assistant is now fully containerized and ready for any deployment scenario!**