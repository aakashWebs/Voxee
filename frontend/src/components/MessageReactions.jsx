import React, { useState } from 'react';

const MessageReactions = ({ message, currentUser, onReact }) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const emojis = ['👍', '❤️', '😂', '😮', '😢', '😡'];
  
  const handleReact = (emoji) => {
    onReact(message.id, emoji);
    setShowEmojiPicker(false);
  };

  const getReactionCounts = () => {
    const counts = {};
    Object.values(message.reactions || {}).forEach(emoji => {
      counts[emoji] = (counts[emoji] || 0) + 1;
    });
    return counts;
  };

  const reactionCounts = getReactionCounts();
  const userReaction = message.reactions?.[currentUser.id];

  return (
    <div className="message-reactions">
      {Object.keys(reactionCounts).length > 0 && (
        <div className="reaction-display">
          {Object.entries(reactionCounts).map(([emoji, count]) => (
            <span 
              key={emoji} 
              className={`reaction-item ${userReaction === emoji ? 'user-reacted' : ''}`}
              onClick={() => handleReact(emoji)}
            >
              {emoji} {count}
            </span>
          ))}
        </div>
      )}
      
      <div className="reaction-controls">
        <button 
          className="react-btn"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        >
          😊
        </button>
        
        {showEmojiPicker && (
          <div className="emoji-picker">
            {emojis.map(emoji => (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className="emoji-option"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageReactions;