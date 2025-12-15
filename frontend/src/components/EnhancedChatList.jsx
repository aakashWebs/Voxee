import React, { useState, useEffect } from 'react';
import { chatAPI, authAPI } from '../services/api';
import ProfileModal from './ProfileModal';

const EnhancedChatList = ({ onSelectChat, selectedChat, currentUser, onUserUpdate, onLogout, className }) => {
  const [chatRooms, setChatRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredChats, setFilteredChats] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({});

  useEffect(() => {
    loadChatRooms();
    loadUsers();
  }, []);

  useEffect(() => {
    if (chatRooms.length > 0) {
      loadUnreadCounts();
    }
  }, [chatRooms]);

  // Update unread count when new messages arrive
  useEffect(() => {
    if (selectedChat) {
      // Reset count for currently open chat
      setUnreadCounts(prev => ({ ...prev, [selectedChat.id]: 0 }));
    }
  }, [selectedChat]);

  useEffect(() => {
    filterChats();
  }, [chatRooms, searchTerm]);

  const loadChatRooms = async () => {
    try {
      const response = await chatAPI.getRooms();
      setChatRooms(response.data);
    } catch (error) {
      console.error('Failed to load chat rooms');
    }
  };

  const loadUsers = async () => {
    try {
      const response = await authAPI.getUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to load users');
    }
  };

  const loadUnreadCounts = async () => {
    try {
      const counts = {};
      for (const room of chatRooms) {
        try {
          const response = await chatAPI.getMessages(room.id);
          const unreadCount = response.data.filter(msg => 
            !msg.is_read && msg.sender.id !== currentUser.id
          ).length;
          counts[room.id] = unreadCount;
        } catch (error) {
          counts[room.id] = 0;
        }
      }
      setUnreadCounts(counts);
    } catch (error) {
      console.error('Failed to load unread counts');
    }
  };

  const filterChats = () => {
    if (!searchTerm) {
      setFilteredChats(chatRooms);
      return;
    }
    
    const filtered = chatRooms.filter(room => {
      const otherUser = room.user1.id === currentUser.id ? room.user2 : room.user1;
      return otherUser.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
             (room.last_message && room.last_message.message_text.toLowerCase().includes(searchTerm.toLowerCase()));
    });
    setFilteredChats(filtered);
  };

  const startNewChat = async (userId) => {
    try {
      const response = await chatAPI.createChat(userId);
      setChatRooms([response.data, ...chatRooms]);
      setShowUsers(false);
      onSelectChat(response.data);
      setUnreadCounts(prev => ({ ...prev, [response.data.id]: 0 }));
    } catch (error) {
      console.error('Failed to create chat');
    }
  };

  const handleSelectChat = async (room) => {
    onSelectChat(room);
    // Mark messages as read when opening chat
    try {
      await chatAPI.markAsRead(room.id);
      setUnreadCounts(prev => ({ ...prev, [room.id]: 0 }));
    } catch (error) {
      console.error('Failed to mark messages as read');
    }
  };

  const getInitials = (username) => {
    return username.substring(0, 2).toUpperCase();
  };

  const getOtherUser = (room) => {
    return room.user1.id === currentUser.id ? room.user2 : room.user1;
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    } else if (diffInHours < 168) {
      return date.toLocaleDateString([], {weekday: 'short'});
    } else {
      return date.toLocaleDateString([], {month: 'short', day: 'numeric'});
    }
  };

  return (
    <div className={`chat-sidebar ${className || ''}`}>
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            className="profile-button"
            onClick={() => setShowProfile(true)}
            title="View Profile"
          >
            {currentUser.avatar ? (
              <img src={currentUser.avatar.startsWith('http') ? currentUser.avatar : `http://localhost:8000${currentUser.avatar}`} alt="Profile" />
            ) : (
              getInitials(currentUser.username)
            )}
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: '600', fontSize: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              💬 WhatsApp Clone
            </div>
            <div style={{ fontSize: '12px', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentUser.username}
            </div>
          </div>
        </div>
        <button 
          onClick={() => setShowUsers(!showUsers)}
          style={{ 
            background: 'rgba(255,255,255,0.2)', 
            color: 'white', 
            border: '1px solid rgba(255,255,255,0.3)', 
            padding: '8px 16px', 
            borderRadius: '20px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s ease'
          }}
        >
          {showUsers ? '✖' : '➕'}
        </button>
      </div>
      
      <div className="search-container">
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>
      
      {showUsers && (
        <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0', background: '#f0f8ff' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#333', fontSize: '14px' }}>👥 Start New Chat:</h4>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {users.map(user => (
              <div 
                key={user.id}
                onClick={() => startNewChat(user.id)}
                className="chat-item"
                style={{ padding: '8px 12px', margin: '4px 0', borderRadius: '8px' }}
              >
                <div className="avatar" style={{ width: '36px', height: '36px', fontSize: '14px' }}>
                  {getInitials(user.username)}
                </div>
                <div className="chat-info">
                  <div className="chat-name" style={{ fontSize: '14px' }}>{user.username}</div>
                  <div style={{ fontSize: '12px', color: user.is_online ? '#25D366' : '#999' }}>
                    {user.is_online ? '● Online' : '○ Offline'}
                  </div>
                </div>
                {user.role !== 'user' && (
                  <span style={{ 
                    fontSize: '10px', 
                    background: user.role === 'admin' ? '#ff6b6b' : '#4ecdc4',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    textTransform: 'uppercase'
                  }}>
                    {user.role}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="chat-list-container">
        {filteredChats.length === 0 && searchTerm ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#666' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
            <div>No chats found</div>
            <div style={{ fontSize: '14px', marginTop: '8px' }}>Try a different search term</div>
          </div>
        ) : filteredChats.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#666' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
            <div>No chats yet</div>
            <div style={{ fontSize: '14px', marginTop: '8px' }}>Start a new conversation</div>
          </div>
        ) : (
          filteredChats.map(room => {
            const otherUser = getOtherUser(room);
            const isActive = selectedChat && selectedChat.id === room.id;
            
            return (
              <div 
                key={room.id}
                onClick={() => handleSelectChat(room)}
                className={`chat-item ${isActive ? 'active' : ''}`}
              >
                <div className="avatar">
                  {getInitials(otherUser.username)}
                </div>
                <div className="chat-info">
                  <div className="chat-name">{otherUser.username}</div>
                  <div className="chat-preview">
                    {room.last_message ? (
                      <>
                        {room.last_message.sender.id === currentUser.id && '✓ '}
                        {room.last_message.message_text}
                      </>
                    ) : (
                      <span style={{ fontStyle: 'italic' }}>No messages yet</span>
                    )}
                  </div>
                </div>
                <div className="chat-meta">
                  {room.last_message && (
                    <div className="chat-time">
                      {formatTime(room.last_message.timestamp)}
                    </div>
                  )}
                  {unreadCounts[room.id] > 0 && (
                    <div className="unread-badge">
                      {unreadCounts[room.id]}
                    </div>
                  )}
                  {otherUser.is_online && (
                    <div style={{ width: '8px', height: '8px', background: '#25D366', borderRadius: '50%', marginTop: '4px' }}></div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      
      <ProfileModal
        user={currentUser}
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        onUserUpdate={onUserUpdate}
        onLogout={onLogout}
      />
    </div>
  );
};

export default EnhancedChatList;