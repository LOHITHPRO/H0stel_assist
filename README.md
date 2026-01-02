# Hostel Assist – Mess Feedback Live Counter

A professional web application demonstrating a Shared Memory model using Java memory-mapped files (MappedByteBuffer) with proper synchronization for concurrent updates.

## Tech Stack

- **Frontend**: React.js
- **Backend API**: Node.js (Express)
- **Core Processing Service**: Java
- **Data Storage**: In-memory only (no database)
- **Communication**: HTTP-based APIs

## Project Structure

```
dsproject/
├── frontend/          # React.js application
├── backend/           # Node.js Express API
├── java-service/      # Java shared memory service
└── README.md
```

## Features

- Simple authentication with Hostel ID / Roll Number
- One-vote enforcement per user
- Real-time feedback counters (Good/Average/Poor)
- Live dashboard with polling updates
- Modern, professional UI/UX
- Shared memory synchronization using Java MappedByteBuffer

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- Java JDK (v8 or higher)
- npm or yarn

### Quick Start (Windows)
```bash
start-services.bat
```

### Quick Start (Linux/Mac)
```bash
chmod +x start-services.sh
./start-services.sh
```

### Manual Setup

1. Install all dependencies:
```bash
npm run install-all
```

2. Start the Java service (Terminal 1):
```bash
cd java-service
javac SharedMemoryService.java
java SharedMemoryService
```

3. Start the backend API (Terminal 2):
```bash
cd backend
npm install
npm run dev
```

4. Start the frontend (Terminal 3):
```bash
cd frontend
npm install
npm start
```

The application will be available at `http://localhost:3000`

### Service Ports
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Java Service**: http://localhost:8080

## System Architecture

The system demonstrates a distributed shared memory model:
- **Frontend**: React UI with polling for live updates
- **Backend API**: Express server handling authentication and feedback submission
- **Java Service**: Manages shared memory using MappedByteBuffer with synchronization

## Educational Focus

This project demonstrates:
- Shared memory concepts using memory-mapped files
- Concurrent access synchronization
- Real-time data updates in distributed systems
- HTTP-based communication patterns

