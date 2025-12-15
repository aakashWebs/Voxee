import React, { useState } from 'react';
import { authAPI } from '../services/api';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = isRegister 
        ? await authAPI.register(formData)
        : await authAPI.login(formData);
      
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      onLogin(response.data.user);
    } catch (error) {
      setError(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleModeSwitch = () => {
    setIsRegister(!isRegister);
    setError('');
    setFormData({ username: '', password: '', email: '' });
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">
          {isRegister ? '🚀 Create Account' : '👋 Welcome Back'}
        </h2>
        
        {error && (
          <div style={{ 
            background: '#fee', 
            color: '#c33', 
            padding: '12px', 
            borderRadius: '8px', 
            marginBottom: '20px',
            textAlign: 'center',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="form-input"
              required
            />
          </div>
          
          {isRegister && (
            <div className="form-group">
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="form-input"
                required
              />
            </div>
          )}
          
          <div className="form-group">
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="form-input"
                style={{ paddingRight: '50px' }}
                required
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="password-toggle"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          
          <button 
            type="submit" 
            className="btn-primary"
            disabled={isLoading}
          >
            {isLoading ? (
              <span>⏳ {isRegister ? 'Creating Account...' : 'Signing In...'}</span>
            ) : (
              <span>{isRegister ? '✨ Create Account' : '🔐 Sign In'}</span>
            )}
          </button>
        </form>
        
        <div className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button 
            onClick={handleModeSwitch}
            className="auth-switch-btn"
            type="button"
          >
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </div>
        
        <div style={{ 
          marginTop: '30px', 
          padding: '15px', 
          background: '#f8f9fa', 
          borderRadius: '8px',
          fontSize: '12px',
          color: '#666'
        }}>
          <div style={{ fontWeight: '600', marginBottom: '8px' }}>💡 Demo Credentials:</div>
          <div>Username: <code>john_doe</code> | Password: <code>password123</code></div>
          <div>Username: <code>jane_smith</code> | Password: <code>password123</code></div>
        </div>
      </div>
    </div>
  );
};

export default Login;