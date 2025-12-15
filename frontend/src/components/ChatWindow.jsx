import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../services/api';
import websocketService from '../services/websocket';

const ChatWindow = ({ selectedChat, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (selectedChat) {
      loadMessages();
      connectWebSocket();
    }

    return () => {
      websocketService.disconnect();
      setIsConnected(false);
    };
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connectWebSocket = () => {
    websocketService.disconnect(); // Disconnect any existing connection
    websocketService.connect(selectedChat.id);
    websocketService.onMessage(handleNewMessage);
    websocketService.onConnect(() => setIsConnected(true));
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
      // Check if message already exists to avoid duplicates
      const exists = prev.some(msg => msg.id === message.id);
      if (exists) return prev;
      return [...prev, message];
    });
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && isConnected) {
      websocketService.sendMessage(newMessage.trim(), currentUser.id);
      setNewMessage('');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!selectedChat) {
    return (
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
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        padding: '20px', 
        borderBottom: '1px solid #ddd', 
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h3 style={{ margin: 0, color: '#333', fontSize: '18px' }}>
            💬 {selectedChat.user1.username} & {selectedChat.user2.username}
          </h3>
          <div style={{ 
            fontSize: '12px', 
            color: isConnected ? '#25D366' : '#ff6b6b',
            marginTop: '4px',
            fontWeight: '500'
          }}>
            {isConnected ? '● Connected' : '● Disconnected'}
          </div>
        </div>
        <div style={{ fontSize: '24px' }}>
          😊
        </div>
      </div>
      
      <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
        {messages.map(message => (
          <div 
            key={message.id}
            style={{ 
              marginBottom: '10px',
              display: 'flex',
              justifyContent: message.sender.id === currentUser.id ? 'flex-end' : 'flex-start'
            }}
          >
            <div style={{
              maxWidth: '70%',
              padding: '12px 16px',
              borderRadius: message.sender.id === currentUser.id ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              backgroundColor: message.sender.id === currentUser.id ? '#25D366' : 'white',
              color: message.sender.id === currentUser.id ? 'white' : '#333',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              position: 'relative',
              wordBreak: 'break-word'
            }}>
              <div style={{ 
                fontSize: '11px', 
                opacity: 0.8,
                marginBottom: '4px',
                fontWeight: '600'
              }}>
                {message.sender.username}
              </div>
              <div style={{ fontSize: '15px', lineHeight: '1.4' }}>
                {message.message_text}
              </div>
              <div style={{ 
                fontSize: '10px', 
                opacity: 0.7, 
                marginTop: '6px',
                textAlign: 'right'
              }}>
                {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                {message.sender.id === currentUser.id && (
                  <span style={{ marginLeft: '4px' }}>✓</span>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <form onSubmit={sendMessage} style={{ 
        padding: '20px', 
        borderTop: '1px solid #ddd', 
        display: 'flex',
        gap: '12px',
        background: 'white'
      }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          style={{ 
            flex: 1, 
            padding: '12px 20px', 
            border: '2px solid #e1e5e9', 
            borderRadius: '25px',
            fontSize: '15px',
            outline: 'none',
            transition: 'border-color 0.2s ease'
          }}
          onFocus={(e) => e.target.style.borderColor = '#25D366'}
          onBlur={(e) => e.target.style.borderColor = '#e1e5e9'}
        />
        <button 
          type="submit"
          disabled={!newMessage.trim() || !isConnected}
          style={{ 
            padding: '12px 24px', 
            background: newMessage.trim() && isConnected 
              ? 'linear-gradient(135deg, #25D366 0%, #20b358 100%)' 
              : '#ccc', 
            color: 'white', 
            border: 'none', 
            borderRadius: '25px',
            cursor: newMessage.trim() && isConnected ? 'pointer' : 'not-allowed',
            fontSize: '15px',
            fontWeight: '600',
            transition: 'all 0.2s ease',
            minWidth: '80px'
          }}
        >
          🚀 Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;