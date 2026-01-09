#!/bin/bash
# Script to kill process using a specific port

PORT=${1:-57679}

if [ -z "$PORT" ]; then
  echo "Usage: $0 <port>"
  echo "Example: $0 57679"
  exit 1
fi

echo "Finding process using port $PORT..."

# Windows (Git Bash)
if command -v netstat &> /dev/null; then
  PID=$(netstat -ano | grep ":$PORT" | grep LISTENING | awk '{print $5}' | head -1)
  if [ ! -z "$PID" ]; then
    echo "Found process with PID $PID on port $PORT"
    echo "Killing process $PID..."
    taskkill //F //PID $PID 2>/dev/null || kill -9 $PID 2>/dev/null
    if [ $? -eq 0 ]; then
      echo "✅ Process killed successfully"
    else
      echo "❌ Failed to kill process"
      exit 1
    fi
  else
    echo "No process found using port $PORT"
  fi
# Linux/macOS
elif command -v lsof &> /dev/null; then
  PID=$(lsof -ti:$PORT)
  if [ ! -z "$PID" ]; then
    echo "Found process with PID $PID on port $PORT"
    echo "Killing process $PID..."
    kill -9 $PID 2>/dev/null
    if [ $? -eq 0 ]; then
      echo "✅ Process killed successfully"
    else
      echo "❌ Failed to kill process"
      exit 1
    fi
  else
    echo "No process found using port $PORT"
  fi
else
  echo "❌ Neither netstat nor lsof found. Cannot determine process using port $PORT"
  exit 1
fi

