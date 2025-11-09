# 🐳 BlackJack Docker Deployment Guide

This guide provides comprehensive instructions for deploying the BlackJack Bot Detection System using Docker.

## 📋 Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Development Deployment](#development-deployment)
- [Production Deployment](#production-deployment)
- [Management Commands](#management-commands)
- [Troubleshooting](#troubleshooting)
- [Monitoring](#monitoring)

## 🎯 Overview

The BlackJack application is containerized into 4 main services:

1. **Frontend** - React/Vite application with Nginx
2. **Backend** - Spring Boot API server
3. **ML Service** - Python Flask ML detection service
4. **Database** - PostgreSQL database

## ✅ Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum (8GB recommended)
- 20GB free disk space

### Install Docker

**macOS:**
```bash
brew install --cask docker
```

**Linux:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

**Windows:**
Download and install [Docker Desktop](https://www.docker.com/products/docker-desktop)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/samudraneel05/Blackjack.git
cd Blackjack
```

### 2. Configure Environment

```bash
cp .env.docker .env
# Edit .env if needed
```

### 3. Build and Start

```bash
./docker-manage.sh build
./docker-manage.sh start
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **ML Service**: http://localhost:5000
- **Database**: localhost:5432

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                   Internet                      │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
          ┌──────────────────────┐
          │   Nginx (Port 80)    │  ◄── Production Only
          │   Reverse Proxy      │
          └──────────┬───────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│ Frontend │  │ Backend  │  │ML Service│
│  :3000   │  │  :8080   │  │  :5000   │
│  Nginx   │  │  Spring  │  │  Flask   │
└──────────┘  └────┬─────┘  └──────────┘
                   │
                   ▼
            ┌──────────────┐
            │  PostgreSQL  │
            │    :5432     │
            └──────────────┘
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file based on `.env.docker`:

```bash
# Database
DB_PASSWORD=your_secure_password

# Backend
SPRING_PROFILES_ACTIVE=docker
ML_API_URL=http://ml-service:5000

# Frontend
VITE_API_URL=http://localhost:8080

# Pyth Network
PYTH_NETWORK_ENDPOINT=https://xc-mainnet.pyth.network

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Service Configuration

#### Frontend (Nginx)
- Configuration: `frontend/nginx.conf`
- Build-time args in `docker-compose.yml`

#### Backend (Spring Boot)
- Configuration: `backend-springboot/src/main/resources/application.properties`
- Override via environment variables

#### ML Service
- Configuration: Environment variables in `docker-compose.yml`

## 🔧 Development Deployment

### Start All Services

```bash
./docker-manage.sh start
```

Or manually:

```bash
docker-compose --env-file .env.docker up -d
```

### View Logs

```bash
# All services
./docker-manage.sh logs

# Specific service
./docker-manage.sh logs backend
docker-compose logs -f backend
```

### Rebuild After Code Changes

```bash
# Rebuild specific service
docker-compose build backend
docker-compose up -d backend

# Rebuild all
./docker-manage.sh build
./docker-manage.sh restart
```

### Access Database

```bash
docker-compose exec postgres psql -U blackjack -d blackjack
```

### Execute Commands in Containers

```bash
# Backend shell
docker-compose exec backend sh

# Frontend shell
docker-compose exec frontend sh

# Python shell in ML service
docker-compose exec ml-service python
```

## 🚀 Production Deployment

### 1. Prepare Environment

```bash
cp .env.prod.template .env.prod
# Edit .env.prod with production values
```

### 2. Update Production Configuration

Edit `.env.prod`:

```bash
DB_PASSWORD=STRONG_RANDOM_PASSWORD
FRONTEND_URL=https://your-domain.com
VITE_API_URL=https://api.your-domain.com
PYTH_NETWORK_ENDPOINT=https://xc-mainnet.pyth.network
```

### 3. Build Production Images

```bash
docker-compose -f docker-compose.prod.yml build
```

### 4. Start Production Services

```bash
./docker-manage.sh start-prod
```

Or manually:

```bash
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

### 5. Set Up SSL (Optional but Recommended)

Create `nginx/ssl` directory and add certificates:

```bash
mkdir -p nginx/ssl
# Copy your SSL certificates
cp /path/to/cert.pem nginx/ssl/
cp /path/to/key.pem nginx/ssl/
```

## 🛠️ Management Commands

The `docker-manage.sh` script provides easy management:

```bash
# Build all images
./docker-manage.sh build

# Start services (development)
./docker-manage.sh start

# Start services (production)
./docker-manage.sh start-prod

# Stop all services
./docker-manage.sh stop

# Restart services
./docker-manage.sh restart

# View logs
./docker-manage.sh logs [service-name]

# Check service status
./docker-manage.sh status

# Health check
./docker-manage.sh health

# Clean up (remove containers, volumes)
./docker-manage.sh clean

# Deep clean (remove images too)
./docker-manage.sh clean-all
```

## 🔍 Troubleshooting

### Services Won't Start

```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs [service-name]

# Check resource usage
docker stats
```

### Database Connection Issues

```bash
# Check if PostgreSQL is healthy
docker-compose exec postgres pg_isready -U blackjack

# View database logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Frontend Build Failures

```bash
# Rebuild with no cache
docker-compose build --no-cache frontend

# Check build logs
docker-compose build frontend 2>&1 | tee build.log
```

### Port Conflicts

If ports are already in use, edit `docker-compose.yml`:

```yaml
services:
  frontend:
    ports:
      - "8000:80"  # Changed from 3000:80
```

### Memory Issues

Increase Docker memory limits in Docker Desktop settings or edit service resources:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 4G  # Increase from 2G
```

## 📊 Monitoring

### Health Checks

```bash
# Quick health check
./docker-manage.sh health

# Detailed health
curl http://localhost:8080/actuator/health
curl http://localhost:5000/health
curl http://localhost:3000
```

### Resource Usage

```bash
# Real-time stats
docker stats

# Disk usage
docker system df
```

### Logs

```bash
# Follow logs for all services
docker-compose logs -f

# Last 100 lines for specific service
docker-compose logs --tail=100 backend

# Save logs to file
docker-compose logs > application.log
```

## 🔐 Security Best Practices

1. **Change Default Passwords**: Always use strong, unique passwords in `.env.prod`
2. **Use SSL/TLS**: Enable HTTPS in production
3. **Regular Updates**: Keep base images updated
4. **Limit Resources**: Set appropriate resource limits
5. **Non-Root Users**: All containers run as non-root users
6. **Network Isolation**: Services communicate via private network

## 🔄 Backup and Restore

### Backup Database

```bash
docker-compose exec postgres pg_dump -U blackjack blackjack > backup.sql
```

### Restore Database

```bash
cat backup.sql | docker-compose exec -T postgres psql -U blackjack blackjack
```

### Backup Volumes

```bash
docker run --rm \
  -v blackjack-postgres-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/postgres-backup.tar.gz /data
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Spring Boot Docker Guide](https://spring.io/guides/gs/spring-boot-docker/)
- [React Production Build](https://create-react-app.dev/docs/deployment/)

## 🆘 Support

For issues or questions:
- Create an issue on [GitHub](https://github.com/samudraneel05/Blackjack/issues)
- Check existing documentation in `/docs`

---

**Last Updated**: November 2025
