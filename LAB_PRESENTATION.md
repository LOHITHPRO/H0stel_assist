# Lab Presentation Guide

## Key Points to Explain

### 1. System Overview (2-3 minutes)
- **Purpose**: Demonstrate shared memory model in distributed systems
- **Tech Stack**: React (Frontend), Node.js (Backend), Java (Core Service)
- **Architecture**: Three-tier system with HTTP communication

### 2. Shared Memory Implementation (5-7 minutes)
- **Technology**: Java `MappedByteBuffer`
- **File**: `feedback_counters.dat` (64 bytes)
- **Structure**: Four 4-byte integers (Good, Average, Poor, Total)
- **Location**: `java-service/SharedMemoryService.java`

**Key Code Sections to Show**:
```java
// Memory mapping
mappedBuffer = fileChannel.map(FileChannel.MapMode.READ_WRITE, 0, BUFFER_SIZE);

// Synchronization
ReentrantReadWriteLock lock = new ReentrantReadWriteLock();
```

### 3. Synchronization Mechanism (3-4 minutes)
- **Lock Type**: `ReentrantReadWriteLock`
- **Read Operations**: Shared lock (multiple concurrent readers)
- **Write Operations**: Exclusive lock (single writer at a time)
- **Why Important**: Prevents race conditions in concurrent updates

**Demonstration**:
- Show how multiple users can submit feedback simultaneously
- Explain how the lock ensures atomic counter increments
- Mention `force()` for persistence

### 4. System Flow (2-3 minutes)
1. User logs in → Backend creates session
2. User submits feedback → Backend validates → Java service updates shared memory
3. Dashboard polls → Backend queries Java service → Updates UI

### 5. UI/UX Features (2-3 minutes)
- **Modern Design**: Card-based layout, gradients, animations
- **Real-time Updates**: Polling every 2 seconds
- **One-Vote Enforcement**: Visual feedback after submission
- **Responsive**: Works on desktop and mobile

### 6. Concurrency Demonstration (3-4 minutes)
**Live Demo**:
1. Open multiple browser windows/tabs
2. Login with different users
3. Submit feedback simultaneously
4. Show counters updating in real-time
5. Explain how shared memory handles concurrent access

## Expected Questions & Answers

### Q: Why use memory-mapped files instead of a database?
**A**: 
- Demonstrates shared memory concept in distributed systems
- Shows low-level memory management
- Educational focus on synchronization mechanisms
- Faster for simple counter operations

### Q: How does the system handle concurrent writes?
**A**: 
- `ReentrantReadWriteLock` ensures only one write at a time
- Read operations can happen concurrently
- Atomic operations prevent race conditions
- `force()` ensures data persistence

### Q: What happens if the Java service crashes?
**A**: 
- Memory-mapped file persists on disk
- Counters are preserved in `feedback_counters.dat`
- Service can restart and read existing values
- Backend handles service unavailability gracefully

### Q: Why polling instead of WebSockets?
**A**: 
- Simpler implementation for educational purposes
- Demonstrates HTTP-based communication
- Easy to understand and explain
- Can be upgraded to WebSockets for production

### Q: How is one-vote enforcement implemented?
**A**: 
- Backend maintains session state in memory
- `hasVoted` flag prevents duplicate submissions
- Frontend disables buttons after voting
- Visual feedback confirms submission

## Code Highlights

### Java Service - Shared Memory
- Lines 37-70: Memory initialization
- Lines 72-100: Thread-safe counter increment
- Lines 102-115: Thread-safe counter read
- Lines 173-200: HTTP server setup

### Backend - Session Management
- Lines 25-50: Session creation
- Lines 52-75: Vote status check
- Lines 77-130: Feedback submission with Java service call

### Frontend - Real-time Updates
- `Dashboard.js` lines 23-28: Polling setup
- `LiveCounters.js`: Counter display with animations
- `FeedbackCards.js`: Interactive feedback submission

## Demo Checklist

- [ ] Start Java service
- [ ] Start Backend API
- [ ] Start Frontend
- [ ] Show login page
- [ ] Login with test user
- [ ] Show dashboard with live counters
- [ ] Submit feedback
- [ ] Show one-vote enforcement
- [ ] Open second browser window
- [ ] Login with different user
- [ ] Submit feedback simultaneously
- [ ] Show real-time counter updates
- [ ] Explain shared memory synchronization

## Technical Deep Dive (If Asked)

### Memory-Mapped Files
- Direct memory access to file contents
- OS handles paging and caching
- Faster than traditional file I/O
- Shared across processes

### ReentrantReadWriteLock
- Allows multiple readers OR one writer
- Prevents writer starvation
- Reentrant: same thread can acquire lock multiple times
- Fairness option available

### Polling vs Push
- Polling: Client requests updates periodically
- Push: Server sends updates when available
- Trade-off: Latency vs complexity

## Conclusion Points

1. Successfully demonstrated shared memory using MappedByteBuffer
2. Proper synchronization prevents race conditions
3. System handles concurrent access correctly
4. Modern UI enhances user experience
5. Architecture is scalable and maintainable

