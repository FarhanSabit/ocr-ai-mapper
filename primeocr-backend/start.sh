#!/bin/bash
# PrimeOCR Backend Startup Script

echo "Starting PrimeOCR Backend..."

# Create necessary directories
mkdir -p uploads results db

# Initialize database
echo "Initializing database..."
python -c "from app.database import init_db; init_db(); print('Database initialized')"

# Start the server
echo "Starting FastAPI server on port 8000..."
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
