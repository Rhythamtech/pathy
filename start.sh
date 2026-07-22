#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

# Display help message
show_help() {
    echo "Pathy Roadmap AI Starter Script"
    echo ""
    echo "Usage: ./start.sh [command]"
    echo ""
    echo "Commands:"
    echo "  dev         Start backend server for development"
    echo "  docker      Build and start backend in Docker"
    echo "  docker-dev  Build and start backend in Docker with Hot-Reloading"
    echo "  stop        Stop Docker containers"
    echo "  help        Show this help message"
    echo ""
}

# Run backend server in dev mode
run_dev() {
    echo "Starting development server..."

    # Check for .env file
    if [ ! -f .env ]; then
        echo ".env file not found! Copying .env.example..."
        cp .env.example .env
        echo "Please fill in your API keys in the .env file."
    fi

    # Start backend
    echo "Starting Python backend..."
    uv run python server.py
}

# Run services in Docker
run_docker() {
    echo "Starting Pathy Roadmap AI in Docker..."
    
    # Check for .env file
    if [ ! -f .env ]; then
        echo "Error: .env file is required to run Docker!"
        echo "Copy .env.example to .env and fill in your API keys first."
        exit 1
    fi

    docker compose up --build
}

# Run services in Docker Dev Mode
run_docker_dev() {
    echo "Starting Pathy Roadmap AI in Docker (Development Mode)..."
    
    # Check for .env file
    if [ ! -f .env ]; then
        echo "Error: .env file is required to run Docker!"
        echo "Copy .env.example to .env and fill in your API keys first."
        exit 1
    fi

    docker compose -f docker-compose.dev.yml up --build
}

# Stop Docker containers
stop_docker() {
    echo "Stopping Docker containers..."
    docker compose down
    docker compose -f docker-compose.dev.yml down 2>/dev/null || true
}

# Parse command line arguments
case "$1" in
    dev)
        run_dev
        ;;
    docker)
        run_docker
        ;;
    docker-dev)
        run_docker_dev
        ;;
    stop)
        stop_docker
        ;;
    *)
        show_help
        ;;
esac
