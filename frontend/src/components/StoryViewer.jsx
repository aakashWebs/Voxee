import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StoryViewer = ({ stories, currentStoryIndex, onClose, onNext, onPrev, currentUser }) => {
  const [viewers, setViewers] = useState([]);
  const [showViewers, setShowViewers] = useState(false);
  
  const currentStory = stories[currentStoryIndex];

  useEffect(() => {
    if (currentStory) {
      markAsViewed();
      if (currentStory.username === currentUser.username) {
        fetchViewers();
      }
    }
  }, [currentStory]);

  const markAsViewed = async () => {
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(`http://localhost:8000/api/stories/${currentStory.id}/view/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Error marking story as viewed:', error);
    }
  };

  const fetchViewers = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`http://localhost:8000/api/stories/${currentStory.id}/viewers/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setViewers(response.data.viewers);
    } catch (error) {
      console.error('Error fetching viewers:', error);
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = Math.floor((now - time) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (!currentStory) return null;

  return (
    <div className="story-viewer-overlay" onClick={onClose}>
      <div className="story-viewer" onClick={e => e.stopPropagation()}>
        <div className="story-progress-container">
          {stories.map((_, index) => (
            <div 
              key={index}
              className={`progress-segment ${index <= currentStoryIndex ? 'completed' : ''} ${index === currentStoryIndex ? 'active' : ''}`}
            />
          ))}
        </div>
        
        <div className="story-header">
          <div className="story-user-info">
            <div className="story-user-avatar">
              {currentStory.username.charAt(0).toUpperCase()}
            </div>
            <div className="story-user-details">
              <div className="story-username">{currentStory.username}</div>
              <div className="story-timestamp">{formatTime(currentStory.created_at)}</div>
            </div>
          </div>
          <div className="story-header-actions">
            {currentStory.username === currentUser.username && (
              <button onClick={() => setShowViewers(true)} className="story-viewers-btn">
                <span className="eye-icon">👁</span>
                <span className="view-count">{currentStory.view_count}</span>
              </button>
            )}
            <button onClick={onClose} className="story-close-btn">
              <span>✕</span>
            </button>
          </div>
        </div>

        <div className="story-main-content">
          {currentStory.image ? (
            <div className="story-media-container">
              <img 
                src={currentStory.image.startsWith('http') ? currentStory.image : `http://localhost:8000${currentStory.image}`} 
                alt="Story" 
                className="story-media-image" 
              />
              {currentStory.content && (
                <div className="story-text-overlay">{currentStory.content}</div>
              )}
            </div>
          ) : (
            <div className="story-text-only">
              <div className="story-text-content">{currentStory.content}</div>
            </div>
          )}
        </div>

        <div className="story-nav-areas">
          <div 
            className="story-nav-area story-nav-prev" 
            onClick={onPrev}
            style={{ display: currentStoryIndex === 0 ? 'none' : 'block' }}
          />
          <div 
            className="story-nav-area story-nav-next" 
            onClick={onNext}
            style={{ display: currentStoryIndex === stories.length - 1 ? 'none' : 'block' }}
          />
        </div>
      </div>

      {showViewers && (
        <div className="viewers-modal">
          <div className="viewers-content">
            <div className="viewers-header">
              <h3>Viewed by {viewers.length}</h3>
              <button onClick={() => setShowViewers(false)}>✕</button>
            </div>
            <div className="viewers-list">
              {viewers.map((viewer, index) => (
                <div key={index} className="viewer-item">
                  <div className="viewer-avatar">
                    {viewer.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="viewer-info">
                    <div className="viewer-name">{viewer.username}</div>
                    <div className="viewer-time">{formatTime(viewer.viewed_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryViewer;