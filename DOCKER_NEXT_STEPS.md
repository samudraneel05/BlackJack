# 🚀 Docker Deployment Next Steps

You've successfully verified your Docker setup! Here's what to do next:

## ✅ Current Status

- All Docker configuration files are present
- All Dockerfiles are ready
- docker-compose.yml is configured
- Management scripts are executable

## 📋 Next Steps

### Step 1: Install Docker (If Not Already Installed)

#### macOS
```bash
# Download Docker Desktop from:
# https://www.docker.com/products/docker-desktop

# Or install via Homebrew:
brew install --cask docker
```

#### Linux
```bash
# Install Docker Engine
curl -fsSL https://get.docker.com | sh

# Add your user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Step 2: Configure Environment Variables

Review and update your `.env` file:

```bash
# Already exists, but verify the values
cat .env

# For production, also update .env.prod
nano .env.prod
```

**Important values to update:**
- `DB_PASSWORD` - Change from default
- `VITE_API_URL` - Update with your backend URL
- `VITE_RPC_URL` - Add your Infura/Alchemy key
- `CORS_ORIGINS` - Set your frontend domain

### Step 3: Build Docker Images

```bash
# Build all services
./docker-manage.sh build

# This will create:
# - blackjack-frontend (React + Nginx)
# - blackjack-backend (Spring Boot)
# - blackjack-ml-service (Python Flask)
# - postgres:16-alpine (Database)
```

**Expected output:**
```
🏗️  Building Docker images...
Building postgres... ✓
Building backend... ✓
Building ml-service... ✓
Building frontend... ✓
✅ Build completed successfully!
```

### Step 4: Start the Services

```bash
# Start all services in development mode
./docker-manage.sh start

# Or manually:
docker-compose up -d
```

**What starts:**
- PostgreSQL database on port 5432
- Spring Boot backend on port 8080
- Python ML service on port 5000
- React frontend on port 3000

### Step 5: Verify Everything is Running

```bash
# Check service health
./docker-manage.sh health

# View logs
./docker-manage.sh logs

# Check specific service
docker-compose logs -f backend
```

### Step 6: Access Your Application

Open your browser and navigate to:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **ML Service**: http://localhost:5000/health
- **Database**: localhost:5432 (use DBeaver or psql)

### Step 7: Test the Application

```bash
# Test backend health
curl http://localhost:8080/api/health

# Test ML service
curl http://localhost:5000/health

# Test frontend
curl http://localhost:3000
```

## 🔄 Common Commands

```bash
# Start services
./docker-manage.sh start

# Stop services
./docker-manage.sh stop

# Restart services
./docker-manage.sh restart

# View logs
./docker-manage.sh logs

# Check status
./docker-manage.sh status

# Rebuild and restart
./docker-manage.sh build
./docker-manage.sh restart

# Clean up (removes containers and volumes)
./docker-manage.sh clean

# Complete cleanup (images too)
./docker-manage.sh clean-all
```

## 🐛 Troubleshooting

### Build Fails

```bash
# Clean build cache and try again
docker system prune -a
./docker-manage.sh build
```

### Port Already in Use

```bash
# Check what's using the port
lsof -i :8080
lsof -i :5000
lsof -i :3000

# Stop conflicting services or change ports in docker-compose.yml
```

### Database Connection Issues

```bash
# Check if postgres is healthy
docker-compose ps postgres

# View database logs
docker-compose logs postgres

# Verify credentials in .env match application.properties
```

### Frontend Can't Reach Backend

```bash
# Update VITE_API_URL in .env
VITE_API_URL=http://localhost:8080

# Rebuild frontend
docker-compose build frontend
docker-compose up -d frontend
```

## 🌐 Production Deployment

### Option 1: Deploy with Docker (Recommended)

```bash
# 1. Update production environment
cp .env.prod .env
nano .env  # Update with production values

# 2. Generate SSL certificates (see nginx/ssl/README.md)
# Follow Let's Encrypt or Cloudflare instructions

# 3. Update nginx.conf for SSL
# Uncomment SSL sections in nginx/nginx.conf

# 4. Start production stack
./docker-manage.sh start-prod

# 5. Verify deployment
./docker-manage.sh health
```

### Option 2: Deploy to Cloud (Railway/Render/Fly.io)

Railway configurations are already created in:
- `railway.json` (root)
- `frontend/railway.json`
- `backend-springboot/railway.json`
- `ML/railway.json`

**Railway Deployment:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create new project
railway init

# Deploy each service
railway up --service frontend
railway up --service backend
railway up --service ml-service
```

**Environment Variables on Railway:**
Add these in Railway dashboard:
- DATABASE_URL (provided by Railway Postgres)
- VITE_API_URL
- SPRING_PROFILES_ACTIVE=prod
- All other .env.prod variables

## 📊 Monitoring

### View Service Status

```bash
# Real-time status
watch -n 2 'docker-compose ps'

# Resource usage
docker stats
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100
```

### Database Access

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U blackjack -d blackjack

# Backup database
docker-compose exec postgres pg_dump -U blackjack blackjack > backup.sql

# Restore database
cat backup.sql | docker-compose exec -T postgres psql -U blackjack blackjack
```

## 🔐 Security Checklist

Before production:

- [ ] Change default database password
- [ ] Generate SSL certificates
- [ ] Update CORS_ORIGINS to your domain
- [ ] Set strong JWT_SECRET
- [ ] Enable firewall rules
- [ ] Set up monitoring/alerts
- [ ] Configure backups
- [ ] Review nginx security headers
- [ ] Enable rate limiting
- [ ] Set up log rotation

## 📚 Next Documentation to Read

1. **DOCKER_QUICKSTART.md** - Quick reference guide
2. **DOCKER_GUIDE.md** - Comprehensive Docker documentation
3. **nginx/ssl/README.md** - SSL certificate setup
4. **DOCKER_IMPLEMENTATION.md** - What was implemented

## 🎯 Quick Start Summary

```bash
# 1. Install Docker Desktop
# Download from: https://www.docker.com/products/docker-desktop

# 2. Verify installation
docker --version
docker-compose --version

# 3. Build images
./docker-manage.sh build

# 4. Start services
./docker-manage.sh start

# 5. Check health
./docker-manage.sh health

# 6. View logs
./docker-manage.sh logs

# 7. Access application
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
```

## ❓ Need Help?

- Check **DOCKER_GUIDE.md** for detailed troubleshooting
- Review logs: `./docker-manage.sh logs`
- Check service health: `./docker-manage.sh health`
- Verify .env configuration
- Ensure all ports are available

## 🎉 You're Ready!

Your application is fully containerized and ready to deploy. Choose your deployment method:

1. **Local Development**: Just run `./docker-manage.sh start`
2. **Production Server**: Follow production deployment steps above
3. **Cloud Platform**: Use Railway/Render with existing configs

Good luck with your deployment! 🚀
