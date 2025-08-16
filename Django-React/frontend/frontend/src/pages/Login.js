import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: null
      });
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setIsSubmitting(true);
  setErrors({});

  try {
    const response = await axios.post('http://localhost:8000/api/api-token-auth/', formData);
    const userData = await onLogin(response.data);
    
    // Small delay to ensure state updates
    setTimeout(() => {
      if (userData.user_type === 'officer') {
        navigate('/officer-dashboard', { replace: true });
      } else {
        navigate('/citizen-dashboard', { replace: true });
      }
    }, 100);
    
  } catch (err) {
    if (err.response) {
      // Handle server validation errors
      if (err.response.data.non_field_errors) {
        setErrors({ non_field_errors: err.response.data.non_field_errors });
      } else {
        setErrors(err.response.data);
      }
    } else {
      setErrors({ non_field_errors: ['Unable to connect to server'] });
    }
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="login-container">
      <h2>Login to Government Services</h2>
      
      {errors.non_field_errors && (
        <div className="alert alert-error">
          {errors.non_field_errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Username*</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={errors.username ? 'error' : ''}
            required
          />
          {errors.username && <span className="error-text">{errors.username}</span>}
        </div>

        <div className="form-group">
          <label>Password*</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={errors.password ? 'error' : ''}
            required
          />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>

        <button 
          type="submit" 
          className="login-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
      
      <p className="register-link">
        Don't have an account? <a href="/register">Register here</a>
      </p>
    </div>
  );
}

export default Login;