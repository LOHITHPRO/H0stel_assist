import React, { useState } from 'react';
import './FeedbackCards.css';

const FeedbackCards = ({ onSubmit, disabled }) => {
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const feedbackTypes = [
    {
      type: 'good',
      label: 'Good',
      icon: '✓',
      description: 'Satisfied with the mess service',
      color: 'green'
    },
    {
      type: 'average',
      label: 'Average',
      icon: '~',
      description: 'Neutral about the mess service',
      color: 'amber'
    },
    {
      type: 'poor',
      label: 'Poor',
      icon: '✗',
      description: 'Not satisfied with the mess service',
      color: 'red'
    }
  ];

  const handleClick = async (type) => {
    if (disabled || submitting) return;

    setSelected(type);
    setSubmitting(true);

    // Add a small delay for visual feedback
    setTimeout(async () => {
      await onSubmit(type);
      setSubmitting(false);
    }, 300);
  };

  return (
    <div className="feedback-cards-container">
      {feedbackTypes.map((feedback) => {
        const isSelected = selected === feedback.type;
        const isDisabled = disabled || submitting;

        return (
          <button
            key={feedback.type}
            className={`feedback-card ${feedback.color} ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
            onClick={() => handleClick(feedback.type)}
            disabled={isDisabled}
            type="button"
          >
            <div className="card-icon-wrapper">
              <div className="card-icon-large">{feedback.icon}</div>
            </div>
            <div className="card-text">
              <h3 className="card-title">{feedback.label}</h3>
              <p className="card-description">{feedback.description}</p>
            </div>
            {isSelected && submitting && (
              <div className="submission-overlay">
                <div className="spinner"></div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default FeedbackCards;

