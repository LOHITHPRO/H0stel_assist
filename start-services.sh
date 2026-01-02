#!/bin/bash

echo "Starting Hostel Assist Services..."
echo ""

echo "[1/3] Starting Java Shared Memory Service..."
cd java-service
javac SharedMemoryService.java
java SharedMemoryService &
JAVA_PID=$!
cd ..
sleep 3

echo "[2/3] Starting Node.js Backend API..."
cd backend
npm install
npm run dev &
BACKEND_PID=$!
cd ..
sleep 5

echo "[3/3] Starting React Frontend..."
cd frontend
npm install
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "All services are starting..."
echo "- Java Service: http://localhost:8080"
echo "- Backend API: http://localhost:5000"
echo "- Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services..."

# Wait for interrupt
trap "kill $JAVA_PID $BACKEND_PID $FRONTEND_PID; exit" INT
wait

