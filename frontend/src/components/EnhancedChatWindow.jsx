import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../services/api';
import websocketService from '../services/websocket';
import MessageReactions from './MessageReactions';
import MediaPreview from './MediaPreview';
import ChatMenu from './ChatMenu';
import AttachmentMenu from './AttachmentMenu';
import FilePreviewList from './FilePreviewList';
import soundManager from '../utils/sounds';

const EnhancedChatWindow = ({ selectedChat, currentUser, onBackClick, isMobile }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [previewMedia, setPreviewMedia] = useState(null);
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (selectedChat) {
      loadMessages();
      connectWebSocket();
      soundManager.init();
    }

    return () => {
      websocketService.disconnect();
      setIsConnected(false);
    };
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      const handleScroll = () => {
        const { scrollTop, scrollHeight, clientHeight } = container;
        setShowScrollButton(scrollHeight - scrollTop - clientHeight > 100);
      };
      
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [selectedChat]);

  const connectWebSocket = () => {
    websocketService.disconnect();
    websocketService.connect(selectedChat.id);
    websocketService.onMessage(handleNewMessage);
    websocketService.onConnect(() => setIsConnected(true));
    websocketService.onTyping(handleTypingIndicator);
  };

  const handleTypingIndicator = (userId, isTypingStatus) => {
    if (userId !== currentUser.id) {
      setIsTyping(isTypingStatus);
    }
  };

  const loadMessages = async () => {
    try {
      const response = await chatAPI.getMessages(selectedChat.id);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleNewMessage = (message) => {
    setMessages(prev => {
      const exists = prev.some(msg => msg.id === message.id);
      if (exists) return prev;
      
      // Play receive sound for messages from others
      if (message.sender.id !== currentUser.id) {
        soundManager.playReceiveSound();
      }
      
      return [...prev, message];
    });
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (selectedFiles.length > 0) {
      await sendMultipleFiles();
    } else if (newMessage.trim() && isConnected) {
      websocketService.sendMessage(newMessage.trim(), currentUser.id);
      soundManager.playSendSound();
      setNewMessage('');
      setIsTyping(false);
    }
  };

  const sendMultipleFiles = async () => {
    console.log('sendMultipleFiles called with', selectedFiles.length, 'files');
    if (selectedFiles.length === 0) return;
    
    setUploading(true);
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        console.log(`Uploading file ${i + 1}:`, file.name);
        
        const formData = new FormData();
        formData.append('file', file);
        if (newMessage.trim() && i === 0) {
          formData.append('text', newMessage.trim());
        }
        
        const response = await chatAPI.sendFileMessage(selectedChat.id, formData);
        console.log('Upload response:', response.status);
      }
      
      // Play send sound for file messages
      soundManager.playSendSound();
      
      // Reload messages to show the new file messages
      await loadMessages();
      
      setSelectedFiles([]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send files:', error);
      alert('Failed to upload files: ' + error.message);
    }
    setUploading(false);
  };

  const handleFileSelect = (file) => {
    console.log('handleFileSelect called with:', file.name, file.type);
    setSelectedFiles(prev => {
      const newFiles = [...prev, file];
      console.log('Updated selectedFiles:', newFiles.map(f => f.name));
      return newFiles;
    });
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSendFiles = () => {
    sendMultipleFiles();
  };

  const openMediaPreview = (src, type, filename) => {
    setPreviewMedia({ src, type, filename });
  };

  const closeMediaPreview = () => {
    setPreviewMedia(null);
  };

  const handleViewProfile = () => {
    setShowChatMenu(false);
    // TODO: Open other user's profile modal
    alert(`View ${otherUser.username}'s profile`);
  };

  const handleClearChat = async () => {
    if (window.confirm('Are you sure you want to clear this chat?')) {
      try {
        // TODO: Add clear chat API
        setMessages([]);
        setShowChatMenu(false);
      } catch (error) {
        console.error('Failed to clear chat:', error);
      }
    }
  };

  const handleBlockUser = () => {
    if (window.confirm(`Are you sure you want to block ${otherUser.username}?`)) {
      // TODO: Add block user API
      setShowChatMenu(false);
      alert(`${otherUser.username} has been blocked`);
    }
  };



  const handleReaction = async (messageId, emoji) => {
    try {
      // Update local state immediately for better UX
      setMessages(prev => prev.map(msg => {
        if (msg.id === messageId) {
          const newReactions = { ...msg.reactions };
          if (newReactions[currentUser.id] === emoji) {
            delete newReactions[currentUser.id]; // Remove reaction if same emoji
          } else {
            newReactions[currentUser.id] = emoji; // Add/change reaction
          }
          return { ...msg, reactions: newReactions };
        }
        return msg;
      }));
      
      // TODO: Send to backend when reaction API is ready
    } catch (error) {
      console.error('Failed to react to message:', error);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Send typing indicator
    websocketService.sendTyping(currentUser.id, true);
    
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      websocketService.sendTyping(currentUser.id, false);
    }, 1000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  const getInitials = (username) => {
    return username.substring(0, 2).toUpperCase();
  };

  const getOtherUser = () => {
    return selectedChat.user1.id === currentUser.id ? selectedChat.user2 : selectedChat.user1;
  };

  if (!selectedChat) {
    return (
      <div className="chat-window-container">
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
        }}>
          <div style={{ textAlign: 'center', color: '#666' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>💬</div>
            <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Welcome to WhatsApp Clone</h3>
            <p style={{ margin: 0, fontSize: '16px' }}>Select a chat from the sidebar to start messaging</p>
          </div>
        </div>
      </div>
    );
  }

  const otherUser = getOtherUser();

  return (
    <div className="chat-window-container">
      <div className="chat-window-header">
        {isMobile && onBackClick && (
          <button 
            onClick={onBackClick}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '8px',
              marginRight: '8px',
              color: '#333'
            }}
          >
            ←
          </button>
        )}
        <div className="avatar" style={{ width: '40px', height: '40px', fontSize: '16px' }}>
          {getInitials(otherUser.username)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: '600', fontSize: '16px', color: '#333' }}>
            {otherUser.username}
          </div>
          <div style={{ fontSize: '12px', color: isConnected ? '#25D366' : '#ff6b6b' }}>
            {isConnected ? (
              otherUser.is_online ? '● Online' : 'Last seen recently'
            ) : '● Connecting...'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button style={{ 
            background: 'none', 
            border: 'none', 
            fontSize: '20px', 
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%',
            transition: 'background-color 0.2s ease'
          }}>
            📞
          </button>
          <button style={{ 
            background: 'none', 
            border: 'none', 
            fontSize: '20px', 
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%',
            transition: 'background-color 0.2s ease'
          }}>
            📹
          </button>
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowChatMenu(!showChatMenu)}
              style={{ 
                background: 'none', 
                border: 'none', 
                fontSize: '20px', 
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '50%',
                transition: 'background-color 0.2s ease'
              }}
            >
              ⋮
            </button>
            <ChatMenu
              isOpen={showChatMenu}
              onClose={() => setShowChatMenu(false)}
              otherUser={otherUser}
              onViewProfile={handleViewProfile}
              onClearChat={handleClearChat}
              onBlockUser={handleBlockUser}
            />
          </div>
        </div>
      </div>
      
      <div 
        ref={messagesContainerRef}
        className="messages-container"
        style={{ position: 'relative' }}
      >
        {messages.length === 0 ? (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100%',
            color: '#666'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>👋</div>
              <div>Start your conversation with {otherUser.username}</div>
            </div>
          </div>
        ) : (
          messages.map((message, index) => {
            const isSent = message.sender === currentUser.id || message.sender.id === currentUser.id;
            const showAvatar = index === 0 || messages[index - 1].sender !== message.sender && messages[index - 1].sender.id !== message.sender.id;
            
            return (
              <div 
                key={message.id}
                className={`message-group ${isSent ? 'sent' : 'received'}`}
              >
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                  {!isSent && showAvatar && (
                    <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
                      {getInitials(message.sender.username)}
                    </div>
                  )}
                  {!isSent && !showAvatar && (
                    <div style={{ width: '32px' }}></div>
                  )}
                  
                  <div className={`message-bubble ${isSent ? 'sent' : 'received'}`}>
                    {message.file_attachment && (
                      <div className="message-file">
                        {message.file_attachment.toLowerCase().includes('image') || 
                         message.file_attachment.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                          <img 
                            src={message.file_attachment.startsWith('http') ? message.file_attachment : `http://localhost:8000${message.file_attachment}`} 
                            alt="Attachment" 
                            className="message-image" 
                            onClick={() => openMediaPreview(
                              message.file_attachment.startsWith('http') ? message.file_attachment : `http://localhost:8000${message.file_attachment}`,
                              'image',
                              message.file_attachment.split('/').pop()
                            )}
                          />
                        ) : (
                          <div 
                            className="file-link"
                            onClick={() => openMediaPreview(
                              message.file_attachment.startsWith('http') ? message.file_attachment : `http://localhost:8000${message.file_attachment}`,
                              'file',
                              message.file_attachment.split('/').pop()
                            )}
                          >
                            <span className="file-icon">📎</span>
                            <span className="file-name">
                              {message.file_attachment.split('/').pop()}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                    {message.message_text && (
                      <div className="message-text">
                        {message.message_text}
                      </div>
                    )}
                    <MessageReactions 
                      message={message}
                      currentUser={currentUser}
                      onReact={handleReaction}
                    />
                    <div className="message-footer">
                      <span className="message-time">
                        {formatMessageTime(message.timestamp)}
                      </span>
                      {isSent && (
                        <div className="message-status">
                          {message.status === 'read' && <span>✓✓</span>}
                          {message.status === 'delivered' && <span>✓✓</span>}
                          {message.status === 'sent' && <span>✓</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        
        {isTyping && (
          <div className="typing-indicator">
            <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
              {getInitials(otherUser.username)}
            </div>
            <div>
              {otherUser.username} is typing
              <div className="typing-dots">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
        
        {showScrollButton && (
          <button 
            onClick={scrollToBottom}
            className="scroll-to-bottom"
          >
            ↓
          </button>
        )}
      </div>
      
      {selectedFiles.length > 0 && (
        <FilePreviewList
          files={selectedFiles}
          onRemoveFile={handleRemoveFile}
          onSendFiles={handleSendFiles}
        />
      )}

      
      <div className="message-input-container">
        <div style={{ position: 'relative' }}>
          <input
            type="file"
            multiple
            accept="image/*,video/*,.pdf,.doc,.docx,.txt"
            onChange={(e) => {
              const files = Array.from(e.target.files);
              files.forEach(file => handleFileSelect(file));
              e.target.value = '';
            }}
            style={{ display: 'none' }}
            id="file-input"
          />
          <button 
            className="attachment-button"
            onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
            disabled={!isConnected || uploading}
          >
            📎
          </button>
          <AttachmentMenu
            isOpen={showAttachmentMenu}
            onClose={() => setShowAttachmentMenu(false)}
            onFileSelect={handleFileSelect}
          />
        </div>
        
        <div style={{ position: 'relative' }}>
          <button 
            className="emoji-button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            disabled={!isConnected}
          >
            😊
          </button>
          {showEmojiPicker && (
            <div className="emoji-picker">
              <div className="emoji-grid">
                {['😀', '😂', '😍', '😊', '😎', '🤔', '😢', '😡', '👍', '👎', '👏', '🙏', '👌', '✌️', '🤟', '👊', '❤️', '🔥', '💯', '🎉', '✨', '🎆', '🎈', '🎁'].map(emoji => (
                  <button key={emoji} onClick={() => { setNewMessage(prev => prev + emoji); setShowEmojiPicker(false); }} className="emoji-option">{emoji}</button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="input-wrapper">
          <textarea
            value={newMessage}
            onChange={handleInputChange}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(e);
              }
            }}
            onFocus={() => setShowEmojiPicker(false)}
            placeholder="Type a message..."
            className="message-input"
            rows="1"
            style={{ 
              paddingLeft: '16px',
              paddingRight: '16px'
            }}
          />
        </div>
        
        <button 
          onClick={sendMessage}
          disabled={(!newMessage.trim() && selectedFiles.length === 0) || !isConnected || uploading}
          className="send-button"
        >
          {uploading ? '⏳' : '🚀'}
        </button>
      </div>
      
      <MediaPreview
        src={previewMedia?.src}
        type={previewMedia?.type}
        filename={previewMedia?.filename}
        isOpen={!!previewMedia}
        onClose={closeMediaPreview}
      />
    </div>
  );
};

export default EnhancedChatWindow;