import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    identifier: '',
    type: 'hostelId' // 'hostelId' or 'rollNumber'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.identifier.trim()) {
      setError('Please enter your Hostel ID or Roll Number');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/login', {
        identifier: formData.identifier.trim(),
        type: formData.type
      });

      if (response.data.success) {
        onLogin({
          identifier: formData.identifier,
          type: formData.type,
          sessionId: response.data.sessionId
        });
      } else {
        setError(response.data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Connection error. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">Hostel Assist</h1>
          <p className="login-subtitle">Mess Feedback System</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="identifier" className="form-label">
              {formData.type === 'hostelId' ? 'Hostel ID' : 'Roll Number'}
            </label>
            <input
              type="text"
              id="identifier"
              name="identifier"
              value={formData.identifier}
              onChange={handleChange}
              className="form-input"
              placeholder={`Enter your ${formData.type === 'hostelId' ? 'Hostel ID' : 'Roll Number'}`}
              autoComplete="off"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Login Type</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="type"
                  value="hostelId"
                  checked={formData.type === 'hostelId'}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span>Hostel ID</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="type"
                  value="rollNumber"
                  checked={formData.type === 'rollNumber'}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span>Roll Number</span>
              </label>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

