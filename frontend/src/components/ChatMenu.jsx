import React from 'react';

const ChatMenu = ({ isOpen, onClose, otherUser, onViewProfile, onClearChat, onBlockUser }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="chat-menu-overlay" onClick={onClose} />
      <div className="chat-menu">
        <div className="chat-menu-item" onClick={onViewProfile}>
          👤 View Profile
        </div>
        <div className="chat-menu-item" onClick={onClearChat}>
          🗑️ Clear Chat
        </div>
        <div className="chat-menu-item" onClick={onBlockUser}>
          🚫 Block User
        </div>
        <div className="chat-menu-item">
          🔇 Mute Notifications
        </div>
        <div className="chat-menu-item">
          📎 Media & Files
        </div>
      </div>
    </>
  );
};

export default ChatMenu;