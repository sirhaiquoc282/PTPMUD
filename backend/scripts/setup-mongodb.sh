#!/bin/bash
# Script to setup MongoDB with replica set

echo "🚀 Setting up MongoDB..."

# Start MongoDB
echo "Starting MongoDB container..."
docker-compose up -d mongodb

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to start (30 seconds)..."
sleep 30

# Initialize replica set
echo "Initializing replica set..."
docker exec hotel_management_mongodb mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})" 2>/dev/null

if [ $? -eq 0 ]; then
  echo "✅ Replica set initialized successfully"
  echo "✅ MongoDB is ready!"
else
  echo "⚠️  Replica set might already be initialized"
  echo "Checking status..."
  docker exec hotel_management_mongodb mongosh --eval "rs.status()" 2>/dev/null
fi

