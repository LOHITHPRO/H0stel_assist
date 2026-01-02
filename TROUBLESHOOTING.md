# Troubleshooting Guide

## Common Issues and Solutions

### Java Service Won't Start

**Issue**: `javac: command not found` or compilation errors

**Solution**:
- Ensure Java JDK (not just JRE) is installed
- Verify Java version: `java -version` and `javac -version`
- Required: Java 8 or higher
- The `com.sun.net.httpserver` package is part of the JDK (not JRE)

**Issue**: Port 8080 already in use

**Solution**:
- Change the port in `SharedMemoryService.java` (line 18)
- Update `JAVA_SERVICE_URL` in `backend/server.js` accordingly

### Backend API Issues

**Issue**: Cannot connect to Java service

**Solution**:
- Ensure Java service is running first
- Check if Java service is on port 8080
- Verify `JAVA_SERVICE_URL` in `backend/server.js` matches your Java service URL

**Issue**: Port 5000 already in use

**Solution**:
- Change PORT in `backend/server.js` (line 7)
- Update proxy in `frontend/package.json` if needed

### Frontend Issues

**Issue**: Cannot connect to backend API

**Solution**:
- Check proxy setting in `frontend/package.json`
- Ensure backend is running on port 5000
- Check browser console for CORS errors

**Issue**: Polling not updating

**Solution**:
- Check browser console for errors
- Verify backend API is responding
- Check network tab for failed requests

### Memory-Mapped File Issues

**Issue**: `feedback_counters.dat` permission errors

**Solution**:
- Ensure write permissions in `java-service/` directory
- Delete `feedback_counters.dat` and restart Java service
- Check if file is locked by another process

**Issue**: Counters reset on restart

**Solution**:
- This is expected behavior if file is deleted
- Counters persist in `feedback_counters.dat` file
- File is created in the `java-service/` directory

### Session Issues

**Issue**: Users can vote multiple times

**Solution**:
- Check if session storage is working
- Verify backend session management
- Clear browser session storage and try again

### Build Issues

**Issue**: `npm install` fails

**Solution**:
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Check Node.js version (v14+ required)

## Verification Steps

1. **Java Service**:
   ```bash
   cd java-service
   javac SharedMemoryService.java
   java SharedMemoryService
   ```
   Should see: "Java Shared Memory Service started on port 8080"

2. **Backend API**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   Should see: "Backend API server running on port 5000"

3. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```
   Should open browser at `http://localhost:3000`

4. **Test Endpoints**:
   - Java: `curl http://localhost:8080/api/counters`
   - Backend: `curl http://localhost:5000/api/health`

## Development Tips

- Start services in order: Java → Backend → Frontend
- Check all three terminal windows for errors
- Use browser DevTools to inspect network requests
- Check Java service console for shared memory operations

## Reset Everything

To completely reset the system:

1. Stop all services (Ctrl+C)
2. Delete `java-service/feedback_counters.dat`
3. Clear browser session storage
4. Restart all services

