# Java Shared Memory Service

This service demonstrates shared memory using Java's `MappedByteBuffer` with proper synchronization for concurrent updates.

## Features

- Memory-mapped file for shared memory
- Thread-safe counter updates using `ReentrantReadWriteLock`
- HTTP API endpoints for feedback submission and counter retrieval
- Proper synchronization to handle concurrent access

## Compilation and Execution

```bash
# Compile
javac SharedMemoryService.java

# Run
java SharedMemoryService
```

The service will:
- Create a memory-mapped file `feedback_counters.dat`
- Start an HTTP server on port 8080
- Expose API endpoints for the Node.js backend

## API Endpoints

- `POST /api/feedback` - Submit feedback (expects JSON with `feedbackType`)
- `GET /api/counters` - Get current counter values

## Technical Details

- Uses `MappedByteBuffer` for memory-mapped file I/O
- Implements `ReentrantReadWriteLock` for thread-safe concurrent access
- Counters are stored as 4-byte integers in the mapped buffer
- Force writes ensure data persistence

