# 🐳 Quick Start with Docker

Get BlackJack running in 3 commands!

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed
- 4GB RAM available

## Start the Application

```bash
# 1. Build the containers
./docker-manage.sh build

# 2. Start all services
./docker-manage.sh start

# 3. Wait ~60 seconds for services to initialize
```

## Access the Application

- **Frontend**: http://localhost:3000
- **API**: http://localhost:8080
- **ML Service**: http://localhost:5000

## View Logs

```bash
./docker-manage.sh logs
```

## Stop the Application

```bash
./docker-manage.sh stop
```

## Need Help?

See the full [Docker Guide](./DOCKER_GUIDE.md) for detailed documentation.

## Common Commands

```bash
# Check service health
./docker-manage.sh health

# View service status  
./docker-manage.sh status

# Restart services
./docker-manage.sh restart

# View logs for specific service
./docker-manage.sh logs backend
```

## Troubleshooting

**Port already in use?**
- Stop other applications using ports 3000, 8080, 5000, or 5432

**Out of memory?**
- Increase Docker Desktop memory allocation (Settings > Resources)

**Build errors?**
- Try: `./docker-manage.sh clean-all` then rebuild

For more help, see [DOCKER_GUIDE.md](./DOCKER_GUIDE.md)
