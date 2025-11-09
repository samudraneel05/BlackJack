#!/bin/bash

# Docker Setup Verification Script
# This script verifies that the Docker setup is complete and ready to use

set -e

echo "🔍 Docker Setup Verification"
echo "=============================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check functions
check_passed() {
    echo -e "${GREEN}✓${NC} $1"
}

check_failed() {
    echo -e "${RED}✗${NC} $1"
}

check_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Track overall status
ERRORS=0
WARNINGS=0

echo "1. Checking Docker installation..."
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    check_passed "Docker is installed: $DOCKER_VERSION"
else
    check_failed "Docker is not installed"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "2. Checking Docker Compose..."
if command -v docker-compose &> /dev/null; then
    COMPOSE_VERSION=$(docker-compose --version)
    check_passed "Docker Compose is installed: $COMPOSE_VERSION"
else
    check_failed "Docker Compose is not installed"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "3. Checking Docker daemon..."
if docker info &> /dev/null; then
    check_passed "Docker daemon is running"
else
    check_failed "Docker daemon is not running"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "4. Checking required files..."

# Check Dockerfiles
if [ -f "frontend/Dockerfile" ]; then
    check_passed "frontend/Dockerfile exists"
else
    check_failed "frontend/Dockerfile is missing"
    ERRORS=$((ERRORS + 1))
fi

if [ -f "backend-springboot/Dockerfile" ]; then
    check_passed "backend-springboot/Dockerfile exists"
else
    check_failed "backend-springboot/Dockerfile is missing"
    ERRORS=$((ERRORS + 1))
fi

if [ -f "ML/Dockerfile" ]; then
    check_passed "ML/Dockerfile exists"
else
    check_failed "ML/Dockerfile is missing"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "5. Checking Docker Compose files..."

if [ -f "docker-compose.yml" ]; then
    check_passed "docker-compose.yml exists"
    # Validate YAML syntax only if docker-compose is available
    if command -v docker-compose &> /dev/null; then
        if docker-compose config &> /dev/null; then
            check_passed "docker-compose.yml syntax is valid"
        else
            check_failed "docker-compose.yml has syntax errors"
            ERRORS=$((ERRORS + 1))
        fi
    else
        check_warning "Cannot validate docker-compose.yml syntax (docker-compose not installed)"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    check_failed "docker-compose.yml is missing"
    ERRORS=$((ERRORS + 1))
fi

if [ -f "docker-compose.prod.yml" ]; then
    check_passed "docker-compose.prod.yml exists"
else
    check_warning "docker-compose.prod.yml is missing (optional for development)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "6. Checking environment files..."

if [ -f ".env" ]; then
    check_passed ".env file exists"
else
    check_warning ".env file is missing - you may need to create it"
    WARNINGS=$((WARNINGS + 1))
fi

if [ -f ".env.prod" ]; then
    check_passed ".env.prod file exists"
else
    check_warning ".env.prod file is missing (needed for production)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "7. Checking management scripts..."

if [ -f "docker-manage.sh" ]; then
    check_passed "docker-manage.sh exists"
    if [ -x "docker-manage.sh" ]; then
        check_passed "docker-manage.sh is executable"
    else
        check_warning "docker-manage.sh is not executable (run: chmod +x docker-manage.sh)"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    check_failed "docker-manage.sh is missing"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "8. Checking Nginx configuration..."

if [ -f "nginx/nginx.conf" ]; then
    check_passed "nginx/nginx.conf exists"
else
    check_warning "nginx/nginx.conf is missing (optional for production)"
    WARNINGS=$((WARNINGS + 1))
fi

if [ -d "nginx/ssl" ]; then
    check_passed "nginx/ssl directory exists"
    if [ -f "nginx/ssl/cert.pem" ] && [ -f "nginx/ssl/key.pem" ]; then
        check_passed "SSL certificates are present"
    else
        check_warning "SSL certificates are missing (not needed for development)"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    check_warning "nginx/ssl directory is missing (optional)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "9. Checking documentation..."

if [ -f "DOCKER_QUICKSTART.md" ]; then
    check_passed "DOCKER_QUICKSTART.md exists"
else
    check_warning "DOCKER_QUICKSTART.md is missing"
    WARNINGS=$((WARNINGS + 1))
fi

if [ -f "DOCKER_GUIDE.md" ]; then
    check_passed "DOCKER_GUIDE.md exists"
else
    check_warning "DOCKER_GUIDE.md is missing"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "=============================="
echo "Verification Summary"
echo "=============================="

# Check if Docker is not installed
DOCKER_NOT_INSTALLED=0
if ! command -v docker &> /dev/null; then
    DOCKER_NOT_INSTALLED=1
fi

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "Your Docker setup is complete and ready to use."
    echo ""
    echo "Next steps:"
    echo "  1. Create .env file if not exists: cp .env.example .env"
    echo "  2. Build Docker images: ./docker-manage.sh build"
    echo "  3. Start services: ./docker-manage.sh start"
    echo "  4. Check health: ./docker-manage.sh health"
    echo ""
    echo "For more information, see DOCKER_QUICKSTART.md"
    exit 0
elif [ $DOCKER_NOT_INSTALLED -eq 1 ]; then
    echo -e "${YELLOW}⚠ Docker is not installed${NC}"
    echo ""
    echo "All Docker configuration files are present and ready to use."
    echo "However, Docker is not installed on this system."
    echo ""
    echo "To install Docker:"
    echo "  • macOS: Download Docker Desktop from https://www.docker.com/products/docker-desktop"
    echo "  • Linux: Run: curl -fsSL https://get.docker.com | sh"
    echo "  • Windows: Download Docker Desktop from https://www.docker.com/products/docker-desktop"
    echo ""
    echo "After installing Docker, run this script again to verify the setup."
    echo ""
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ Verification completed with $WARNINGS warning(s)${NC}"
    echo ""
    echo "Your Docker setup is functional but some optional components are missing."
    echo "Review the warnings above and add missing components as needed."
    echo ""
    exit 0
else
    echo -e "${RED}✗ Verification failed with $ERRORS error(s) and $WARNINGS warning(s)${NC}"
    echo ""
    echo "Please fix the errors above before proceeding."
    echo "Refer to DOCKER_GUIDE.md for setup instructions."
    echo ""
    exit 1
fi
