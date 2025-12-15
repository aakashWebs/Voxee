import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StoryList = ({ currentUser, onStoryClick }) => {
  const [stories, setStories] = useState([]);
  const [showAddStory, setShowAddStory] = useState(false);
  const [newStory, setNewStory] = useState({ content: '', image: null });

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get('http://localhost:8000/api/stories/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStories(response.data);
    } catch (error) {
      console.error('Error fetching stories:', error);
    }
  };

  const handleAddStory = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('access_token');
      const formData = new FormData();
      if (newStory.content) formData.append('content', newStory.content);
      if (newStory.image) formData.append('image', newStory.image);

      await axios.post('http://localhost:8000/api/stories/', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setNewStory({ content: '', image: null });
      setShowAddStory(false);
      fetchStories();
    } catch (error) {
      console.error('Error adding story:', error);
    }
  };

  const groupedStories = stories.reduce((acc, story) => {
    if (!acc[story.username]) {
      acc[story.username] = [];
    }
    acc[story.username].push(story);
    return acc;
  }, {});

  return (
    <div className="story-tab-content">
      <div className="story-header">
        <h3>📖 Stories</h3>
        <button onClick={() => setShowAddStory(true)} className="add-story-btn">
          <span className="plus-icon">+</span>
        </button>
      </div>
      
      <div className="story-list">
        <div 
          className="add-story-item"
          onClick={() => setShowAddStory(true)}
        >
          <div className="add-story-preview">
            <div className="add-story-plus">+</div>
          </div>
          <div className="add-story-info">
            <div className="add-story-title">My Story</div>
            <div className="add-story-subtitle">Add to story</div>
          </div>
        </div>
        
        {Object.entries(groupedStories).map(([username, userStories]) => {
          const latestStory = userStories[0];
          return (
            <div 
              key={username}
              className="story-preview-item"
              onClick={() => onStoryClick(userStories)}
            >
              <div className="story-preview-container">
                {latestStory.image ? (
                  <img 
                    src={latestStory.image.startsWith('http') ? latestStory.image : `http://localhost:8000${latestStory.image}`}
                    alt="Story preview"
                    className="story-preview-image"
                  />
                ) : (
                  <div className="story-preview-text">
                    <span>{latestStory.content.substring(0, 20)}...</span>
                  </div>
                )}
                <div className="story-ring"></div>
                <div className="story-avatar-small">
                  {username.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="story-preview-info">
                <div className="story-preview-username">{username}</div>
                <div className="story-preview-time">{userStories.length} story{userStories.length > 1 ? 's' : ''}</div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddStory && (
        <div className="story-modal-overlay" onClick={() => setShowAddStory(false)}>
          <div className="create-story-modal" onClick={e => e.stopPropagation()}>
            <div className="create-story-header">
              <h3><span className="story-emoji">📖</span> Create Story</h3>
              <button onClick={() => setShowAddStory(false)} className="create-story-close">✕</button>
            </div>
            <form onSubmit={handleAddStory}>
              <div className="create-story-body">
                {newStory.image && (
                  <div className="story-preview-section">
                    <img 
                      src={URL.createObjectURL(newStory.image)} 
                      alt="Preview" 
                      className="story-image-preview"
                    />
                    <button 
                      type="button" 
                      onClick={() => setNewStory({...newStory, image: null})}
                      className="remove-image-btn"
                    >✕</button>
                  </div>
                )}
                <textarea
                  placeholder="Share what's on your mind..."
                  value={newStory.content}
                  onChange={(e) => setNewStory({...newStory, content: e.target.value})}
                  className="create-story-input"
                  rows={newStory.image ? 3 : 6}
                />
                <div className="story-upload-section">
                  <label className="story-upload-btn">
                    <span className="camera-emoji">📷</span>
                    <span>Add Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setNewStory({...newStory, image: e.target.files[0]})}
                      className="story-file-hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="create-story-footer">
                <button type="button" onClick={() => setShowAddStory(false)} className="story-btn-cancel">
                  Cancel
                </button>
                <button type="submit" className="story-btn-share" disabled={!newStory.content && !newStory.image}>
                  <span className="rocket-emoji">🚀</span> Share
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryList;