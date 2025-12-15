import React, { useState, useRef } from 'react';
import { authAPI } from '../services/api';

const ProfileModal = ({ user, isOpen, onClose, onUserUpdate, onLogout }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: user.username,
    email: user.email,
    first_name: user.first_name || '',
    last_name: user.last_name || ''
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onload = (e) => setAvatarPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const updateData = new FormData();
      updateData.append('username', formData.username);
      updateData.append('email', formData.email);
      updateData.append('first_name', formData.first_name);
      updateData.append('last_name', formData.last_name);
      
      if (avatar) {
        updateData.append('avatar', avatar);
      }

      const response = await authAPI.updateProfile(updateData);
      onUserUpdate(response.data);
      setIsEditing(false);
      setAvatar(null);
      setAvatarPreview(null);
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    }
    setLoading(false);
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      await authAPI.changePassword(passwordData);
      setShowPasswordChange(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      alert('Password changed successfully');
    } catch (error) {
      console.error('Failed to change password:', error);
      alert('Failed to change password');
    }
    setLoading(false);
  };

  const getInitials = (username) => {
    return username.substring(0, 2).toUpperCase();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h2>👤 Profile</h2>
          <button className="close-button" onClick={onClose}>✖</button>
        </div>

        <div className="profile-modal-content">
          {/* Avatar Section */}
          <div className="profile-avatar-section">
            <div className="profile-avatar-container">
              {avatarPreview || user.avatar ? (
                <img 
                  src={avatarPreview || (user.avatar.startsWith('http') ? user.avatar : `http://localhost:8000${user.avatar}`)} 
                  alt="Profile" 
                  className="profile-avatar-image"
                />
              ) : (
                <div className="profile-avatar-placeholder">
                  {getInitials(user.username)}
                </div>
              )}
              {isEditing && (
                <button 
                  className="avatar-upload-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📷
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* Profile Info */}
          <div className="profile-info-section">
            {isEditing ? (
              <div className="profile-form">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="profile-input"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="profile-input"
                  />
                </div>
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className="profile-input"
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    className="profile-input"
                  />
                </div>
              </div>
            ) : (
              <div className="profile-display">
                <div className="profile-field">
                  <label>Username</label>
                  <div className="profile-value">{user.username}</div>
                </div>
                <div className="profile-field">
                  <label>Email</label>
                  <div className="profile-value">{user.email}</div>
                </div>
                <div className="profile-field">
                  <label>Full Name</label>
                  <div className="profile-value">
                    {user.first_name || user.last_name 
                      ? `${user.first_name} ${user.last_name}`.trim()
                      : 'Not set'
                    }
                  </div>
                </div>
                <div className="profile-field">
                  <label>Role</label>
                  <div className="profile-value">
                    <span className={`role-badge ${user.role}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="profile-field">
                  <label>Status</label>
                  <div className="profile-value">
                    <span className={`status-indicator ${user.is_online ? 'online' : 'offline'}`}>
                      {user.is_online ? '● Online' : '○ Offline'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Password Change Section */}
          {showPasswordChange && (
            <div className="password-change-section">
              <h3>🔒 Change Password</h3>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className="profile-input"
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  className="profile-input"
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  className="profile-input"
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="profile-modal-actions">
          {isEditing ? (
            <div className="edit-actions">
              <button 
                className="btn-secondary" 
                onClick={() => {
                  setIsEditing(false);
                  setAvatar(null);
                  setAvatarPreview(null);
                  setFormData({
                    username: user.username,
                    email: user.email,
                    first_name: user.first_name || '',
                    last_name: user.last_name || ''
                  });
                }}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleSaveProfile}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          ) : showPasswordChange ? (
            <div className="password-actions">
              <button 
                className="btn-secondary" 
                onClick={() => {
                  setShowPasswordChange(false);
                  setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                }}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleChangePassword}
                disabled={loading}
              >
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          ) : (
            <div className="main-actions">
              <button 
                className="btn-secondary" 
                onClick={() => setIsEditing(true)}
              >
                ✏️ Edit
              </button>
              <button 
                className="btn-secondary" 
                onClick={() => setShowPasswordChange(true)}
              >
                🔒 Password
              </button>
              <button 
                className="btn-danger" 
                onClick={onLogout}
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;