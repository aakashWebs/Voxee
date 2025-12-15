import React, { useState, useEffect } from 'react';
import EnhancedChatList from '../components/EnhancedChatList';
import EnhancedChatWindow from '../components/EnhancedChatWindow';
import StoryList from '../components/StoryList';
import StoryViewer from '../components/StoryViewer';

const Chat = ({ user, onLogout, onUserUpdate }) => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [currentUser, setCurrentUser] = useState(user);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [currentStories, setCurrentStories] = useState([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('chats');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) {
        setShowSidebar(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleUserUpdate = (updatedUser) => {
    setCurrentUser(updatedUser);
    if (onUserUpdate) {
      onUserUpdate(updatedUser);
    }
  };

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  const handleBackToChats = () => {
    setSelectedChat(null);
    setShowSidebar(true);
  };

  const handleStoryClick = (stories) => {
    setCurrentStories(stories);
    setCurrentStoryIndex(0);
    setShowStoryViewer(true);
  };

  const handleNextStory = () => {
    if (currentStoryIndex < currentStories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      setShowStoryViewer(false);
    }
  };

  const handlePrevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedChat(null);
    if (isMobile) {
      setShowSidebar(true);
    }
  };

  const handleSettingsToggle = () => {
    setShowSettings(!showSettings);
  };

  return (
    <>
      {isMobile && (
        <div className="mobile-nav">
          <div className="mobile-nav-title">
            {selectedChat ? (
              selectedChat.user1.id === currentUser.id ? selectedChat.user2.username : selectedChat.user1.username
            ) : (
              '💬 WhatsApp Clone'
            )}
          </div>
          <div className="mobile-nav-buttons">
            {selectedChat ? (
              <button 
                className="mobile-nav-btn"
                onClick={handleBackToChats}
                title="Back to chats"
              >
                ←
              </button>
            ) : (
              <button 
                className="mobile-nav-btn"
                onClick={() => setShowSidebar(!showSidebar)}
                title="Toggle menu"
              >
                ☰
              </button>
            )}
          </div>
        </div>
      )}
      
      <div className="chat-container">
        <div className="nav-strip">
          <div className="nav-strip-top">
            <div className="app-logo">
              <span>W</span>
            </div>
            <button 
              className={`nav-item ${activeTab === 'chats' ? 'active' : ''}`}
              onClick={() => handleTabChange('chats')}
              title="Chats"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
              </svg>
            </button>
            <button 
              className={`nav-item ${activeTab === 'stories' ? 'active' : ''}`}
              onClick={() => handleTabChange('stories')}
              title="Stories"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"/>
                <circle cx="12" cy="12" r="3" fill="currentColor"/>
              </svg>
            </button>
          </div>
          <div className="nav-strip-bottom">
            <button 
              className={`nav-item ${showSettings ? 'active' : ''}`}
              onClick={handleSettingsToggle}
              title="Settings"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97 0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1 0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z"/>
              </svg>
            </button>
            <button className="nav-item logout-btn" onClick={onLogout} title="Logout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div className={`chat-sidebar ${isMobile && showSidebar ? 'mobile-open' : ''}`}>
          {activeTab === 'stories' ? (
            <StoryList 
              currentUser={currentUser}
              onStoryClick={handleStoryClick}
            />
          ) : (
            <EnhancedChatList 
              onSelectChat={handleSelectChat} 
              selectedChat={selectedChat}
              currentUser={currentUser}
              onUserUpdate={handleUserUpdate}
              onLogout={onLogout}
            />
          )}
        </div>
        <div className="chat-main">
          {selectedChat || activeTab === 'stories' ? (
            <EnhancedChatWindow 
              selectedChat={selectedChat} 
              currentUser={currentUser}
              onBackClick={isMobile ? handleBackToChats : null}
              isMobile={isMobile}
            />
          ) : (
            <div className="welcome-screen">
              <div className="welcome-content">
                <div className="welcome-icon">💬</div>
                <h2>Welcome to WhatsApp Clone</h2>
                <p>Select a chat from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {showStoryViewer && (
        <StoryViewer
          stories={currentStories}
          currentStoryIndex={currentStoryIndex}
          onClose={() => setShowStoryViewer(false)}
          onNext={handleNextStory}
          onPrev={handlePrevStory}
          currentUser={currentUser}
        />
      )}
      
      {/* Settings Modal */}
      {showSettings && (
        <div className="settings-modal-overlay" onClick={handleSettingsToggle}>
          <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
            <div className="settings-modal-header">
              <h3>Settings</h3>
              <button 
                className="settings-close-btn"
                onClick={handleSettingsToggle}
                title="Close Settings"
              >
                ✕
              </button>
            </div>
            <div className="settings-modal-content">
              <div className="settings-item" onClick={() => { setShowSettings(false); handleUserUpdate(currentUser); }}>
                <span className="settings-icon">👤</span>
                <span>Profile</span>
                <span className="settings-arrow">›</span>
              </div>
              <div className="settings-item">
                <span className="settings-icon">🔔</span>
                <span>Notifications</span>
                <span className="settings-arrow">›</span>
              </div>
              <div className="settings-item">
                <span className="settings-icon">🎨</span>
                <span>Theme</span>
                <span className="settings-arrow">›</span>
              </div>
              <div className="settings-item">
                <span className="settings-icon">📱</span>
                <span>Privacy</span>
                <span className="settings-arrow">›</span>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {isMobile && showSidebar && (
        <div 
          className="mobile-overlay"
          onClick={() => setShowSidebar(false)}
        />
      )}
    </>
  );
};

export default Chat;