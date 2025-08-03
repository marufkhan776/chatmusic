/**
 * Socket.IO Client Manager
 * Handles all WebSocket connections and events for the SyncWatch app
 */

class SocketManager {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.serverUrl = this.getServerUrl();
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.eventListeners = new Map();
    }

    /**
     * Get server URL from environment or use default
     */
    getServerUrl() {
        // In production, this should be your Render/Railway backend URL
        // For development, use localhost
        return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
            ? 'http://localhost:3000'
            : 'https://your-backend-url.onrender.com'; // Replace with your actual backend URL
    }

    /**
     * Initialize socket connection
     */
    async connect() {
        try {
            this.socket = io(this.serverUrl, {
                transports: ['websocket', 'polling'],
                timeout: 10000,
                forceNew: true
            });

            this.setupEventListeners();
            
            return new Promise((resolve, reject) => {
                this.socket.on('connect', () => {
                    console.log('✅ Connected to server');
                    this.isConnected = true;
                    this.reconnectAttempts = 0;
                    resolve(this.socket);
                });

                this.socket.on('connect_error', (error) => {
                    console.error('❌ Connection failed:', error);
                    this.isConnected = false;
                    reject(error);
                });
            });
        } catch (error) {
            console.error('❌ Socket initialization failed:', error);
            throw error;
        }
    }

    /**
     * Setup socket event listeners
     */
    setupEventListeners() {
        if (!this.socket) return;

        // Connection events
        this.socket.on('disconnect', (reason) => {
            console.log('🔌 Disconnected from server:', reason);
            this.isConnected = false;
            
            if (reason === 'io server disconnect') {
                // Server initiated disconnect
                this.showToast('Connection lost. Please refresh the page.', 'error');
            } else {
                // Client initiated or network issue
                this.attemptReconnect();
            }
        });

        this.socket.on('reconnect', (attemptNumber) => {
            console.log('🔄 Reconnected to server');
            this.isConnected = true;
            this.reconnectAttempts = 0;
            this.showToast('Reconnected to server!', 'success');
        });

        this.socket.on('reconnect_error', (error) => {
            console.error('🔄 Reconnection failed:', error);
            this.reconnectAttempts++;
            
            if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                this.showToast('Unable to reconnect. Please refresh the page.', 'error');
            }
        });

        // Room events
        this.socket.on('join-success', (data) => {
            this.emit('room:joined', data);
        });

        this.socket.on('join-error', (data) => {
            this.emit('room:join-error', data);
        });

        this.socket.on('user-joined', (data) => {
            this.emit('room:user-joined', data);
        });

        this.socket.on('user-left', (data) => {
            this.emit('room:user-left', data);
        });

        // Chat events
        this.socket.on('chat-message', (data) => {
            this.emit('chat:message', data);
        });

        // Media events
        this.socket.on('media-state-change', (data) => {
            this.emit('media:state-change', data);
        });

        this.socket.on('media-url-change', (data) => {
            this.emit('media:url-change', data);
        });

        this.socket.on('sync-response', (data) => {
            this.emit('media:sync-response', data);
        });
    }

    /**
     * Attempt to reconnect to server
     */
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            this.showToast(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`, 'info');
        }
    }

    /**
     * Join a room
     */
    joinRoom(roomId, username) {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to server');
        }
        
        this.socket.emit('join-room', { roomId, username });
    }

    /**
     * Send chat message
     */
    sendChatMessage(text) {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to server');
        }
        
        this.socket.emit('chat-message', { text });
    }

    /**
     * Send media state change
     */
    sendMediaStateChange(state) {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to server');
        }
        
        this.socket.emit('media-state-change', state);
    }

    /**
     * Send media URL change
     */
    sendMediaUrlChange(url, type) {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to server');
        }
        
        this.socket.emit('media-url-change', { url, type });
    }

    /**
     * Request sync from server
     */
    requestSync() {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to server');
        }
        
        this.socket.emit('request-sync');
    }

    /**
     * Disconnect from server
     */
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }

    /**
     * Add event listener
     */
    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    /**
     * Remove event listener
     */
    off(event, callback) {
        if (this.eventListeners.has(event)) {
            const listeners = this.eventListeners.get(event);
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }

    /**
     * Emit event to listeners
     */
    emit(event, data) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        // This will be implemented in app.js
        if (window.App && window.App.showToast) {
            window.App.showToast(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    /**
     * Get connection status
     */
    isConnectedToServer() {
        return this.isConnected && this.socket && this.socket.connected;
    }
}

// Create global socket manager instance
window.socketManager = new SocketManager();