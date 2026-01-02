const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Java service endpoint (assuming it runs on port 8080)
const JAVA_SERVICE_URL = process.env.JAVA_SERVICE_URL || 'http://localhost:8080';

// In-memory session storage (for demo purposes)
const sessions = new Map(); // sessionId -> { identifier, hasVoted, feedbackType }

// Generate unique session ID
const generateSessionId = () => {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Backend API is running' });
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, type } = req.body;

    if (!identifier || !identifier.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Identifier is required'
      });
    }

    // Generate session
    const sessionId = generateSessionId();
    sessions.set(sessionId, {
      identifier: identifier.trim(),
      type: type || 'hostelId',
      hasVoted: false,
      feedbackType: null,
      createdAt: Date.now()
    });

    res.json({
      success: true,
      sessionId: sessionId,
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Check vote status
app.get('/api/feedback/status', (req, res) => {
  try {
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      hasVoted: session.hasVoted,
      feedbackType: session.feedbackType
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Submit feedback
app.post('/api/feedback/submit', async (req, res) => {
  try {
    const { sessionId, identifier, feedbackType } = req.body;

    if (!sessionId || !feedbackType) {
      return res.status(400).json({
        success: false,
        message: 'Session ID and feedback type are required'
      });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (session.hasVoted) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already submitted'
      });
    }

    // Validate feedback type
    const validTypes = ['good', 'average', 'poor'];
    if (!validTypes.includes(feedbackType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid feedback type'
      });
    }

    // Update session
    session.hasVoted = true;
    session.feedbackType = feedbackType;

    // Forward to Java service for shared memory update
    try {
      const javaResponse = await axios.post(`${JAVA_SERVICE_URL}/api/feedback`, {
        feedbackType: feedbackType
      }, {
        timeout: 5000
      });

      if (javaResponse.data.success) {
        res.json({
          success: true,
          message: 'Feedback submitted successfully'
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to update shared memory'
        });
      }
    } catch (javaError) {
      console.error('Java service error:', javaError.message);
      // Even if Java service fails, mark as voted to prevent duplicate submissions
      res.json({
        success: true,
        message: 'Feedback recorded (Java service unavailable)',
        warning: 'Shared memory update may have failed'
      });
    }
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get live counters
app.get('/api/feedback/counters', async (req, res) => {
  try {
    // Fetch from Java service
    try {
      const javaResponse = await axios.get(`${JAVA_SERVICE_URL}/api/counters`, {
        timeout: 5000
      });

      if (javaResponse.data.success) {
        res.json({
          success: true,
          data: javaResponse.data.data
        });
      } else {
        // Fallback to default values
        res.json({
          success: true,
          data: {
            good: 0,
            average: 0,
            poor: 0,
            total: 0
          }
        });
      }
    } catch (javaError) {
      console.error('Java service error:', javaError.message);
      // Return default values if Java service is unavailable
      res.json({
        success: true,
        data: {
          good: 0,
          average: 0,
          poor: 0,
          total: 0
        }
      });
    }
  } catch (error) {
    console.error('Get counters error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend API server running on port ${PORT}`);
  console.log(`Java service expected at: ${JAVA_SERVICE_URL}`);
});

