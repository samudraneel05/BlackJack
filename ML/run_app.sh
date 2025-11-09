#!/bin/bash

# Simple script to run Flask API using uv
# Usage: ./run_app.sh

echo "Starting Flask ML Bot Detection API..."

# Navigate to ML directory
cd "$(dirname "$0")"

# Activate virtual environment and run the Flask app
source .venv/bin/activate
cd api
python app.py
