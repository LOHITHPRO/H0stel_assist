import React from 'react';
import './LiveCounters.css';

const LiveCounters = ({ data, loading }) => {
  const { good, average, poor, total } = data;

  const cards = [
    {
      label: 'Good',
      value: good,
      color: 'green',
      icon: '✓',
      percentage: total > 0 ? ((good / total) * 100).toFixed(1) : 0
    },
    {
      label: 'Average',
      value: average,
      color: 'amber',
      icon: '~',
      percentage: total > 0 ? ((average / total) * 100).toFixed(1) : 0
    },
    {
      label: 'Poor',
      value: poor,
      color: 'red',
      icon: '✗',
      percentage: total > 0 ? ((poor / total) * 100).toFixed(1) : 0
    },
    {
      label: 'Total Votes',
      value: total,
      color: 'blue',
      icon: '📊',
      percentage: null
    }
  ];

  return (
    <div className="counters-container">
      <div className="counters-header">
        <h2 className="counters-title">Live Feedback Counters</h2>
        <div className="live-indicator">
          <span className="live-dot"></span>
          <span>Live</span>
        </div>
      </div>
      <div className="counters-grid">
        {cards.map((card, index) => (
          <div key={index} className={`counter-card ${card.color}`}>
            <div className="card-icon">{card.icon}</div>
            <div className="card-content">
              <div className="card-label">{card.label}</div>
              <div className="card-value">
                {loading ? (
                  <span className="loading-spinner">...</span>
                ) : (
                  <span className="value-number">{card.value}</span>
                )}
              </div>
              {card.percentage !== null && (
                <div className="card-percentage">{card.percentage}%</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveCounters;

