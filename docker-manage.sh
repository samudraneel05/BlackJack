#!/bin/bash

# BlackJack Docker Management Script

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_info "Docker and Docker Compose are installed."
}

# Build all services
build() {
    print_info "Building all Docker images..."
    docker-compose build --no-cache
    print_info "Build completed successfully!"
}

# Start all services (development)
start_dev() {
    print_info "Starting BlackJack in development mode..."
    docker-compose --env-file .env.docker up -d
    print_info "Services started! Access the application at:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend API: http://localhost:8080"
    echo "  ML Service: http://localhost:5000"
    echo "  Database: localhost:5432"
}

# Start all services (production)
start_prod() {
    print_info "Starting BlackJack in production mode..."
    if [ ! -f .env.prod ]; then
        print_error ".env.prod file not found! Please create it from .env.prod.template"
        exit 1
    fi
    docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d
    print_info "Production services started!"
}

# Stop all services
stop() {
    print_info "Stopping all services..."
    docker-compose down
    docker-compose -f docker-compose.prod.yml down 2>/dev/null || true
    print_info "All services stopped."
}

# Restart all services
restart() {
    print_info "Restarting all services..."
    stop
    start_dev
}

# View logs
logs() {
    local service=$1
    if [ -z "$service" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$service"
    fi
}

# Show status of all services
status() {
    print_info "Service Status:"
    docker-compose ps
}

# Clean up (remove containers, networks, volumes)
clean() {
    print_warn "This will remove all containers, networks, and volumes. Are you sure? (y/N)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        print_info "Cleaning up..."
        docker-compose down -v --remove-orphans
        docker-compose -f docker-compose.prod.yml down -v --remove-orphans 2>/dev/null || true
        print_info "Cleanup completed!"
    else
        print_info "Cleanup cancelled."
    fi
}

# Clean build (remove images as well)
clean_all() {
    print_warn "This will remove all containers, networks, volumes, AND images. Are you sure? (y/N)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        print_info "Performing deep clean..."
        docker-compose down -v --rmi all --remove-orphans
        docker-compose -f docker-compose.prod.yml down -v --rmi all --remove-orphans 2>/dev/null || true
        print_info "Deep cleanup completed!"
    else
        print_info "Deep cleanup cancelled."
    fi
}

# Health check
health() {
    print_info "Checking service health..."
    
    echo ""
    echo "Frontend:"
    curl -f http://localhost:3000 >/dev/null 2>&1 && echo "  ✓ Healthy" || echo "  ✗ Unhealthy"
    
    echo "Backend:"
    curl -f http://localhost:8080/actuator/health >/dev/null 2>&1 && echo "  ✓ Healthy" || echo "  ✗ Unhealthy"
    
    echo "ML Service:"
    curl -f http://localhost:5000/health >/dev/null 2>&1 && echo "  ✓ Healthy" || echo "  ✗ Unhealthy"
    
    echo "Database:"
    docker-compose exec postgres pg_isready -U blackjack >/dev/null 2>&1 && echo "  ✓ Healthy" || echo "  ✗ Unhealthy"
}

# Show help
show_help() {
    cat << EOF
BlackJack Docker Management Script

Usage: $0 [COMMAND]

Commands:
    build           Build all Docker images
    start           Start all services in development mode
    start-prod      Start all services in production mode
    stop            Stop all services
    restart         Restart all services
    logs [SERVICE]  View logs (optionally for specific service)
    status          Show status of all services
    health          Check health of all services
    clean           Remove containers, networks, and volumes
    clean-all       Remove everything including images
    help            Show this help message

Examples:
    $0 build                # Build all images
    $0 start                # Start in dev mode
    $0 logs backend         # View backend logs
    $0 health               # Check all services

EOF
}

# Main script logic
main() {
    check_docker
    
    case "${1:-}" in
        build)
            build
            ;;
        start)
            start_dev
            ;;
        start-prod)
            start_prod
            ;;
        stop)
            stop
            ;;
        restart)
            restart
            ;;
        logs)
            logs "$2"
            ;;
        status)
            status
            ;;
        health)
            health
            ;;
        clean)
            clean
            ;;
        clean-all)
            clean_all
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_error "Unknown command: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

main "$@"
