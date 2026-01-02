# System Architecture

## Overview

Hostel Assist demonstrates a **Shared Memory Model** in distributed systems using Java's memory-mapped files (MappedByteBuffer) with proper synchronization mechanisms.

## System Components

### 1. Frontend (React.js)
- **Location**: `frontend/`
- **Port**: 3000
- **Responsibilities**:
  - User authentication UI
  - Feedback submission interface
  - Live dashboard with real-time counters
  - Polling mechanism for updates (every 2 seconds)

### 2. Backend API (Node.js/Express)
- **Location**: `backend/`
- **Port**: 5000
- **Responsibilities**:
  - Session management (in-memory)
  - Authentication handling
  - One-vote enforcement
  - Proxy to Java service
  - RESTful API endpoints

### 3. Core Processing Service (Java)
- **Location**: `java-service/`
- **Port**: 8080
- **Responsibilities**:
  - Shared memory management using MappedByteBuffer
  - Thread-safe counter updates
  - Synchronization using ReentrantReadWriteLock
  - HTTP API for counter operations

## Data Flow

```
User → React Frontend → Node.js Backend → Java Service → Memory-Mapped File
                                                              ↓
User ← React Frontend ← Node.js Backend ← Java Service ← (Shared Memory)
```

## Shared Memory Implementation

### Memory-Mapped File
- **File**: `feedback_counters.dat`
- **Size**: 64 bytes
- **Structure**:
  - Bytes 0-3: Good counter (int)
  - Bytes 4-7: Average counter (int)
  - Bytes 8-11: Poor counter (int)
  - Bytes 12-15: Total counter (int)

### Synchronization
- **Lock Type**: `ReentrantReadWriteLock`
- **Read Operations**: Shared lock (multiple readers)
- **Write Operations**: Exclusive lock (single writer)
- **Persistence**: `force()` method ensures disk writes

## API Endpoints

### Backend API (Node.js)
- `POST /api/auth/login` - User authentication
- `GET /api/feedback/status` - Check vote status
- `POST /api/feedback/submit` - Submit feedback
- `GET /api/feedback/counters` - Get live counters

### Java Service
- `POST /api/feedback` - Update shared memory counter
- `GET /api/counters` - Read current counters

## Concurrency Model

1. **Multiple Users**: Each user gets a unique session ID
2. **One Vote Per User**: Enforced at backend level
3. **Concurrent Updates**: Java service handles multiple simultaneous feedback submissions
4. **Thread Safety**: ReentrantReadWriteLock ensures atomic operations

## Educational Concepts Demonstrated

1. **Shared Memory**: Memory-mapped files allow multiple processes to share data
2. **Synchronization**: Locks prevent race conditions
3. **Distributed Systems**: Multiple services communicating via HTTP
4. **Real-time Updates**: Polling mechanism for live data
5. **State Management**: In-memory session storage

## Security Considerations

- Session-based authentication
- One-vote enforcement per session
- Input validation on all endpoints
- CORS enabled for development

## Scalability Notes

- Current implementation uses in-memory sessions (not persistent)
- Memory-mapped file persists across service restarts
- Can be extended to support multiple Java service instances
- Frontend polling can be replaced with WebSockets for better performance
