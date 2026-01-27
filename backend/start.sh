#!/bin/sh

# Start the Celery worker in the background
echo "🚀 Starting Celery Worker..."
celery -A app.worker.celery_app worker --loglevel=info &

# Start the FastAPI server in the foreground
echo "🌌 Starting FastAPI App..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
