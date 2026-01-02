import java.io.*;
import java.nio.*;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

/**
 * SharedMemoryService - Demonstrates shared memory using MappedByteBuffer
 * with proper synchronization for concurrent updates in a distributed system.
 * 
 * This service maintains feedback counters in a memory-mapped file that can
 * be accessed by multiple processes concurrently.
 */
public class SharedMemoryService {
    private static final String SHARED_MEMORY_FILE = "feedback_counters.dat";
    private static final int BUFFER_SIZE = 64; // 64 bytes for counters (16 bytes each for 4 integers)
    private static final int PORT = 8080;
    
    private FileChannel fileChannel;
    private MappedByteBuffer mappedBuffer;
    private ReentrantReadWriteLock lock = new ReentrantReadWriteLock();
    
    // Counter positions in the buffer (each integer is 4 bytes)
    private static final int GOOD_POS = 0;
    private static final int AVERAGE_POS = 4;
    private static final int POOR_POS = 8;
    private static final int TOTAL_POS = 12;
    
    public SharedMemoryService() {
        initializeSharedMemory();
    }
    
    /**
     * Initialize the memory-mapped file for shared memory
     */
    private void initializeSharedMemory() {
        try {
            Path filePath = Paths.get(SHARED_MEMORY_FILE);
            
            // Create file if it doesn't exist
            if (!Files.exists(filePath)) {
                Files.createFile(filePath);
                // Initialize with zeros
                try (RandomAccessFile raf = new RandomAccessFile(SHARED_MEMORY_FILE, "rw")) {
                    raf.setLength(BUFFER_SIZE);
                }
            }
            
            // Open file channel
            RandomAccessFile raf = new RandomAccessFile(SHARED_MEMORY_FILE, "rw");
            fileChannel = raf.getChannel();
            
            // Map the file to memory
            mappedBuffer = fileChannel.map(FileChannel.MapMode.READ_WRITE, 0, BUFFER_SIZE);
            
            // Initialize counters if file is new or empty
            if (mappedBuffer.getInt(GOOD_POS) == 0 && 
                mappedBuffer.getInt(AVERAGE_POS) == 0 && 
                mappedBuffer.getInt(POOR_POS) == 0) {
                resetCounters();
            }
            
            System.out.println("Shared memory initialized successfully");
            System.out.println("Memory-mapped file: " + filePath.toAbsolutePath());
            
        } catch (IOException e) {
            System.err.println("Error initializing shared memory: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }
    }
    
    /**
     * Reset all counters to zero (thread-safe)
     */
    private void resetCounters() {
        lock.writeLock().lock();
        try {
            mappedBuffer.putInt(GOOD_POS, 0);
            mappedBuffer.putInt(AVERAGE_POS, 0);
            mappedBuffer.putInt(POOR_POS, 0);
            mappedBuffer.putInt(TOTAL_POS, 0);
            mappedBuffer.force(); // Force write to disk
        } finally {
            lock.writeLock().unlock();
        }
    }
    
    /**
     * Increment a feedback counter (thread-safe with proper synchronization)
     */
    public synchronized void incrementCounter(String feedbackType) {
        lock.writeLock().lock();
        try {
            int position;
            switch (feedbackType.toLowerCase()) {
                case "good":
                    position = GOOD_POS;
                    break;
                case "average":
                    position = AVERAGE_POS;
                    break;
                case "poor":
                    position = POOR_POS;
                    break;
                default:
                    throw new IllegalArgumentException("Invalid feedback type: " + feedbackType);
            }
            
            // Read current value
            int currentValue = mappedBuffer.getInt(position);
            
            // Increment
            int newValue = currentValue + 1;
            
            // Write back
            mappedBuffer.putInt(position, newValue);
            
            // Update total
            int total = mappedBuffer.getInt(TOTAL_POS);
            mappedBuffer.putInt(TOTAL_POS, total + 1);
            
            // Force write to ensure persistence
            mappedBuffer.force();
            
            System.out.println("Counter updated: " + feedbackType + " = " + newValue);
            
        } finally {
            lock.writeLock().unlock();
        }
    }
    
    /**
     * Get current counter values (thread-safe read)
     */
    public CounterData getCounters() {
        lock.readLock().lock();
        try {
            int good = mappedBuffer.getInt(GOOD_POS);
            int average = mappedBuffer.getInt(AVERAGE_POS);
            int poor = mappedBuffer.getInt(POOR_POS);
            int total = mappedBuffer.getInt(TOTAL_POS);
            
            return new CounterData(good, average, poor, total);
        } finally {
            lock.readLock().unlock();
        }
    }
    
    /**
     * Counter data structure
     */
    public static class CounterData {
        public int good;
        public int average;
        public int poor;
        public int total;
        
        public CounterData(int good, int average, int poor, int total) {
            this.good = good;
            this.average = average;
            this.poor = poor;
            this.total = total;
        }
    }
    
    /**
     * Start HTTP server to expose API endpoints
     */
    public void startServer() {
        try {
            HttpServer server = HttpServer.create(new java.net.InetSocketAddress(PORT), 0);
            
            // Feedback submission endpoint
            server.createContext("/api/feedback", exchange -> {
                if ("POST".equals(exchange.getRequestMethod())) {
                    handleFeedbackSubmission(exchange);
                } else {
                    sendResponse(exchange, 405, "{\"success\":false,\"message\":\"Method not allowed\"}");
                }
            });
            
            // Get counters endpoint
            server.createContext("/api/counters", exchange -> {
                if ("GET".equals(exchange.getRequestMethod())) {
                    handleGetCounters(exchange);
                } else {
                    sendResponse(exchange, 405, "{\"success\":false,\"message\":\"Method not allowed\"}");
                }
            });
            
            server.setExecutor(null);
            server.start();
            System.out.println("Java Shared Memory Service started on port " + PORT);
            System.out.println("Endpoints:");
            System.out.println("  POST /api/feedback - Submit feedback");
            System.out.println("  GET  /api/counters - Get live counters");
            
        } catch (IOException e) {
            System.err.println("Error starting server: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    /**
     * Handle feedback submission
     */
    private void handleFeedbackSubmission(HttpExchange exchange) {
        try {
            // Read request body
            InputStream is = exchange.getRequestBody();
            StringBuilder requestBody = new StringBuilder();
            int ch;
            while ((ch = is.read()) != -1) {
                requestBody.append((char) ch);
            }
            
            // Parse JSON (simple parsing for demo)
            String body = requestBody.toString();
            String feedbackType = extractFeedbackType(body);
            
            if (feedbackType != null) {
                incrementCounter(feedbackType);
                sendResponse(exchange, 200, "{\"success\":true,\"message\":\"Feedback recorded\"}");
            } else {
                sendResponse(exchange, 400, "{\"success\":false,\"message\":\"Invalid request\"}");
            }
            
        } catch (Exception e) {
            System.err.println("Error handling feedback: " + e.getMessage());
            sendResponse(exchange, 500, "{\"success\":false,\"message\":\"Internal server error\"}");
        }
    }
    
    /**
     * Handle get counters request
     */
    private void handleGetCounters(HttpExchange exchange) {
        try {
            CounterData data = getCounters();
            String json = String.format(
                "{\"success\":true,\"data\":{\"good\":%d,\"average\":%d,\"poor\":%d,\"total\":%d}}",
                data.good, data.average, data.poor, data.total
            );
            sendResponse(exchange, 200, json);
        } catch (Exception e) {
            System.err.println("Error getting counters: " + e.getMessage());
            sendResponse(exchange, 500, "{\"success\":false,\"message\":\"Internal server error\"}");
        }
    }
    
    /**
     * Simple JSON parsing to extract feedbackType
     */
    private String extractFeedbackType(String json) {
        if (json.contains("\"feedbackType\":\"good\"")) return "good";
        if (json.contains("\"feedbackType\":\"average\"")) return "average";
        if (json.contains("\"feedbackType\":\"poor\"")) return "poor";
        return null;
    }
    
    /**
     * Send HTTP response
     */
    private void sendResponse(HttpExchange exchange, int statusCode, String response) {
        try {
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
            exchange.sendResponseHeaders(statusCode, response.getBytes().length);
            OutputStream os = exchange.getResponseBody();
            os.write(response.getBytes());
            os.close();
        } catch (IOException e) {
            System.err.println("Error sending response: " + e.getMessage());
        }
    }
    
    /**
     * Cleanup resources
     */
    public void cleanup() {
        try {
            if (mappedBuffer != null) {
                mappedBuffer.force();
            }
            if (fileChannel != null) {
                fileChannel.close();
            }
        } catch (IOException e) {
            System.err.println("Error during cleanup: " + e.getMessage());
        }
    }
    
    /**
     * Main method
     */
    public static void main(String[] args) {
        SharedMemoryService service = new SharedMemoryService();
        
        // Add shutdown hook for cleanup
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            System.out.println("\nShutting down...");
            service.cleanup();
        }));
        
        // Start HTTP server
        service.startServer();
        
        // Keep the service running
        System.out.println("\nService is running. Press Ctrl+C to stop.");
        try {
            Thread.sleep(Long.MAX_VALUE);
        } catch (InterruptedException e) {
            System.out.println("Service interrupted");
        }
    }
}

