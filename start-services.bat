@echo off
echo Starting Hostel Assist Services...
echo.

echo [1/3] Starting Java Shared Memory Service...
start "Java Service" cmd /k "cd java-service && javac SharedMemoryService.java && java SharedMemoryService"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Node.js Backend API...
start "Backend API" cmd /k "cd backend && npm install && npm run dev"
timeout /t 5 /nobreak >nul

echo [3/3] Starting React Frontend...
start "Frontend" cmd /k "cd frontend && npm install && npm start"
timeout /t 3 /nobreak >nul

echo.
echo All services are starting...
echo - Java Service: http://localhost:8080
echo - Backend API: http://localhost:5000
echo - Frontend: http://localhost:3000
echo.
echo Press any key to exit this window (services will continue running)...
pause >nul

