import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FeedbackCards from './FeedbackCards';
import LiveCounters from './LiveCounters';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const [feedbackData, setFeedbackData] = useState({
    good: 0,
    average: 0,
    poor: 0,
    total: 0
  });
  const [hasVoted, setHasVoted] = useState(false);
  const [voteStatus, setVoteStatus] = useState('');
  const [loading, setLoading] = useState(true);

  // Check if user has already voted
  useEffect(() => {
    checkVoteStatus();
    fetchCounters();
    
    // Set up polling for live updates (every 2 seconds)
    const pollInterval = setInterval(() => {
      fetchCounters();
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [user]);

  const checkVoteStatus = async () => {
    try {
      const response = await axios.get('/api/feedback/status', {
        params: { sessionId: user.sessionId }
      });
      setHasVoted(response.data.hasVoted);
      if (response.data.hasVoted) {
        setVoteStatus('Thank you for your feedback!');
      }
    } catch (err) {
      console.error('Error checking vote status:', err);
    }
  };

  const fetchCounters = async () => {
    try {
      const response = await axios.get('/api/feedback/counters');
      if (response.data.success) {
        setFeedbackData(response.data.data);
        setLoading(false);
      }
    } catch (err) {
      console.error('Error fetching counters:', err);
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (feedbackType) => {
    if (hasVoted) {
      setVoteStatus('Feedback already submitted');
      return;
    }

    try {
      const response = await axios.post('/api/feedback/submit', {
        sessionId: user.sessionId,
        identifier: user.identifier,
        feedbackType: feedbackType
      });

      if (response.data.success) {
        setHasVoted(true);
        setVoteStatus('Thank you for your feedback!');
        // Immediately update counters
        fetchCounters();
      } else {
        setVoteStatus(response.data.message || 'Submission failed');
      }
    } catch (err) {
      setVoteStatus(err.response?.data?.message || 'Error submitting feedback');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Mess Feedback Dashboard</h1>
          <p className="dashboard-subtitle">Live feedback counter and submission</p>
        </div>
        <div className="user-info">
          <span className="user-identifier">{user.identifier}</span>
          <button onClick={onLogout} className="logout-button">
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        <LiveCounters data={feedbackData} loading={loading} />
        
        <div className="feedback-section">
          <h2 className="section-title">Submit Your Feedback</h2>
          {voteStatus && (
            <div className={`vote-status ${hasVoted ? 'success' : 'info'}`}>
              {voteStatus}
            </div>
          )}
          <FeedbackCards
            onSubmit={handleFeedbackSubmit}
            disabled={hasVoted}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

