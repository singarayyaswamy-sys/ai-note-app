import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect() {
    if (this.socket?.connected) {
      console.log('WebSocket already connected');
      return this.socket;
    }

    const token = useAuthStore.getState().token;
    
    if (!token) {
      console.error('Cannot connect WebSocket: No authentication token');
      return null;
    }
    
    try {
      this.socket = io(WS_URL, {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        timeout: 10000,
      });

      this.socket.on('connect', () => {
        console.log('WebSocket connected successfully');
        this.reconnectAttempts = 0;
      });

      this.socket.on('disconnect', (reason) => {
        console.log('WebSocket disconnected:', reason);
        if (reason === 'io server disconnect') {
          this.socket.connect();
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error.message);
        this.reconnectAttempts++;
        
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('Max reconnection attempts reached');
          this.disconnect();
        }
      });

      this.socket.on('error', (error) => {
        console.error('WebSocket error:', error);
      });

      return this.socket;
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      return null;
    }
  }

  disconnect() {
    if (this.socket) {
      try {
        this.listeners.forEach((callbacks, event) => {
          callbacks.forEach(callback => {
            this.socket.off(event, callback);
          });
        });
        this.listeners.clear();
        
        this.socket.disconnect();
        this.socket = null;
        console.log('WebSocket disconnected and cleaned up');
      } catch (error) {
        console.error('Error during WebSocket disconnect:', error);
      }
    }
  }

  on(event, callback) {
    if (!this.socket) {
      console.warn('Cannot add listener: WebSocket not connected');
      return;
    }
    
    if (typeof callback !== 'function') {
      console.error('Callback must be a function');
      return;
    }
    
    this.socket.on(event, callback);
    
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.socket) return;
    
    this.socket.off(event, callback);
    
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (!this.socket) {
      console.warn('Cannot emit: WebSocket not connected');
      return false;
    }
    
    if (!this.socket.connected) {
      console.warn('Cannot emit: WebSocket not in connected state');
      return false;
    }
    
    try {
      this.socket.emit(event, data);
      return true;
    } catch (error) {
      console.error('Error emitting event:', error);
      return false;
    }
  }

  joinMeeting(meetingId) {
    if (!meetingId) {
      console.error('Meeting ID is required');
      return false;
    }
    return this.emit('join-meeting', { meetingId });
  }

  leaveMeeting(meetingId) {
    if (!meetingId) {
      console.error('Meeting ID is required');
      return false;
    }
    return this.emit('leave-meeting', { meetingId });
  }

  sendTranscript(data) {
    if (!data || !data.meetingId) {
      console.error('Invalid transcript data');
      return false;
    }
    return this.emit('transcript', data);
  }
}

export default new WebSocketService();
