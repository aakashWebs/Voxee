class WebSocketService {
  constructor() {
    this.socket = null;
    this.callbacks = {};
  }

  connect(roomId) {
    console.log('Attempting to connect to room:', roomId);
    const wsUrl = `ws://localhost:8000/ws/chat/${roomId}/`;
    console.log('WebSocket URL:', wsUrl);
    
    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('✅ WebSocket connected successfully to room:', roomId);
        if (this.callbacks.onConnect) {
          this.callbacks.onConnect();
        }
      };

      this.socket.onmessage = (event) => {
        try {
          console.log('📨 Received message:', event.data);
          const data = JSON.parse(event.data);
          
          if (data.type === 'message' && this.callbacks.onMessage && data.message) {
            this.callbacks.onMessage(data.message);
          } else if (data.type === 'typing' && this.callbacks.onTyping) {
            this.callbacks.onTyping(data.user_id, data.is_typing);
          } else if (this.callbacks.onMessage && data.message) {
            // Fallback for old format
            this.callbacks.onMessage(data.message);
          }
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };

      this.socket.onclose = (event) => {
        console.log('🔌 WebSocket disconnected:', event.code, event.reason);
        if (event.code === 1006) {
          console.error('Connection closed abnormally - check if Django server is running');
        }
      };

      this.socket.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        console.error('Make sure Django server is running on port 8000');
      };
    } catch (error) {
      console.error('❌ Failed to create WebSocket:', error);
    }
  }

  sendMessage(message, userId = 1) {
    console.log('📤 Attempting to send message:', message, 'from user:', userId);
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      const payload = { type: 'message', message, user_id: userId };
      console.log('📤 Sending payload:', payload);
      this.socket.send(JSON.stringify(payload));
    } else {
      console.error('❌ WebSocket is not connected. ReadyState:', this.socket?.readyState);
      console.error('WebSocket states: CONNECTING=0, OPEN=1, CLOSING=2, CLOSED=3');
    }
  }

  sendTyping(userId, isTyping) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      const payload = { type: 'typing', user_id: userId, is_typing: isTyping };
      this.socket.send(JSON.stringify(payload));
    }
  }

  onMessage(callback) {
    this.callbacks.onMessage = callback;
  }

  onConnect(callback) {
    this.callbacks.onConnect = callback;
  }

  onTyping(callback) {
    this.callbacks.onTyping = callback;
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export default new WebSocketService();