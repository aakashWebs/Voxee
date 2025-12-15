import React, { useState, useEffect } from 'react';
import { chatAPI, authAPI } from '../services/api';

const ChatList = ({ onSelectChat }) => {
  const [chatRooms, setChatRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);

  useEffect(() => {
    loadChatRooms();
    loadUsers();
  }, []);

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

  const startNewChat = async (userId) => {
    try {
      const response = await chatAPI.createChat(userId);
      setChatRooms([response.data, ...chatRooms]);
      setShowUsers(false);
      onSelectChat(response.data);
    } catch (error) {
      console.error('Failed to create chat');
    }
  };

  return (
    <div style={{ width: '300px', borderRight: '1px solid #ddd', height: '100vh' }}>
      <div style={{ 
        padding: '20px', 
        borderBottom: '1px solid #ddd', 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#f8f9fa'
      }}>
        <h3 style={{ margin: 0, color: '#333', fontSize: '18px' }}>💬 Chats</h3>
        <button 
          onClick={() => setShowUsers(!showUsers)}
          style={{ 
            background: 'linear-gradient(135deg, #25D366 0%, #20b358 100%)', 
            color: 'white', 
            border: 'none', 
            padding: '8px 16px', 
            borderRadius: '20px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s ease'
          }}
        >
          {showUsers ? '✖ Cancel' : '➕ New Chat'}
        </button>
      </div>
      
      {showUsers && (
        <div style={{ padding: '15px', borderBottom: '1px solid #ddd', background: '#f0f8ff' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#333', fontSize: '14px' }}>👥 Select User to Chat:</h4>
          {users.map(user => (
            <div 
              key={user.id}
              onClick={() => startNewChat(user.id)}
              style={{ 
                padding: '12px 15px', 
                cursor: 'pointer', 
                borderBottom: '1px solid #eee',
                borderRadius: '8px',
                margin: '5px 0',
                background: 'white',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
              onMouseOver={(e) => e.target.style.background = '#f5f5f5'}
              onMouseOut={(e) => e.target.style.background = 'white'}
            >
              <span style={{ fontWeight: '500' }}>{user.username}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                {user.is_online ? (
                  <span style={{ color: '#25D366', fontSize: '12px' }}>● Online</span>
                ) : (
                  <span style={{ color: '#999', fontSize: '12px' }}>○ Offline</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        {chatRooms.map(room => (
          <div 
            key={room.id}
            onClick={() => onSelectChat(room)}
            style={{ 
              padding: '15px 20px', 
              cursor: 'pointer', 
              borderBottom: '1px solid #eee',
              transition: 'all 0.2s ease',
              background: 'white'
            }}
            onMouseOver={(e) => e.target.style.background = '#f8f9fa'}
            onMouseOut={(e) => e.target.style.background = 'white'}
          >
            <div style={{ 
              fontWeight: '600', 
              marginBottom: '5px',
              color: '#333',
              fontSize: '15px'
            }}>
              💬 {room.user1.username} & {room.user2.username}
            </div>
            {room.last_message ? (
              <div style={{ 
                color: '#666', 
                fontSize: '13px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{room.last_message.message_text.substring(0, 40)}...</span>
                <span style={{ fontSize: '11px', color: '#999' }}>
                  {new Date(room.last_message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            ) : (
              <div style={{ color: '#999', fontSize: '13px', fontStyle: 'italic' }}>
                No messages yet
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatList;