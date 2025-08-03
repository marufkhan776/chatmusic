/**
 * SyncWatch Main Application
 * Handles UI interactions, room management, chat, and media synchronization
 */

class SyncWatchApp {
    constructor() {
        this.currentUser = null;
        this.currentRoom = null;
        this.users = [];
        this.mediaSync = {
            isUpdating: false,
            lastSyncTime: 0,
            syncThreshold: 2 // seconds
        };
        
        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        this.bindEventListeners();
        this.setupSocketEvents();
        
        // Show landing page initially
        this.showPage('landing-page');
    }

    /**
     * Bind DOM event listeners
     */
    bindEventListeners() {
        // Landing page buttons
        document.getElementById('create-room-btn')?.addEventListener('click', () => {
            this.showModal('create-modal');
        });

        document.getElementById('join-room-btn')?.addEventListener('click', () => {
            this.showModal('join-modal');
        });

        // Modal controls
        document.getElementById('close-create-modal')?.addEventListener('click', () => {
            this.hideModal('create-modal');
        });

        document.getElementById('close-join-modal')?.addEventListener('click', () => {
            this.hideModal('join-modal');
        });

        document.getElementById('cancel-create')?.addEventListener('click', () => {
            this.hideModal('create-modal');
        });

        document.getElementById('cancel-join')?.addEventListener('click', () => {
            this.hideModal('join-modal');
        });

        // Room creation
        document.getElementById('create-room-submit')?.addEventListener('click', () => {
            this.createRoom();
        });

        // Room joining
        document.getElementById('join-room-submit')?.addEventListener('click', () => {
            this.joinRoom();
        });

        // Room controls
        document.getElementById('leave-room')?.addEventListener('click', () => {
            this.leaveRoom();
        });

        document.getElementById('copy-room-code')?.addEventListener('click', () => {
            this.copyRoomCode();
        });

        // Media controls
        document.getElementById('load-media')?.addEventListener('click', () => {
            this.loadMedia();
        });

        document.getElementById('sync-media')?.addEventListener('click', () => {
            this.syncMedia();
        });

        // Chat controls
        document.getElementById('send-message')?.addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('message-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Input validation
        document.getElementById('room-code')?.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        });

        // Enter key handlers for modals
        document.getElementById('creator-username')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.createRoom();
        });

        document.getElementById('username')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });

        document.getElementById('room-code')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });

        // Media player events
        this.setupMediaEvents();

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }

    /**
     * Setup Socket.IO event listeners
     */
    setupSocketEvents() {
        if (!window.socketManager) return;

        // Room events
        window.socketManager.on('room:joined', (data) => {
            this.handleRoomJoined(data);
        });

        window.socketManager.on('room:join-error', (data) => {
            this.handleJoinError(data);
        });

        window.socketManager.on('room:user-joined', (data) => {
            this.handleUserJoined(data);
        });

        window.socketManager.on('room:user-left', (data) => {
            this.handleUserLeft(data);
        });

        // Chat events
        window.socketManager.on('chat:message', (data) => {
            this.handleChatMessage(data);
        });

        // Media events
        window.socketManager.on('media:state-change', (data) => {
            this.handleMediaStateChange(data);
        });

        window.socketManager.on('media:url-change', (data) => {
            this.handleMediaUrlChange(data);
        });

        window.socketManager.on('media:sync-response', (data) => {
            this.handleSyncResponse(data);
        });
    }

    /**
     * Create a new room
     */
    async createRoom() {
        const username = document.getElementById('creator-username')?.value.trim();
        
        if (!username) {
            this.showToast('Please enter your name', 'error');
            return;
        }

        this.showLoading('Creating room...');

        try {
            // Create room via API
            const response = await fetch(`${window.socketManager.serverUrl}/create-room`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || 'Failed to create room');
            }

            // Connect to socket and join room
            await window.socketManager.connect();
            window.socketManager.joinRoom(data.roomId, username);

        } catch (error) {
            this.hideLoading();
            this.showToast(`Failed to create room: ${error.message}`, 'error');
        }
    }

    /**
     * Join an existing room
     */
    async joinRoom() {
        const roomCode = document.getElementById('room-code')?.value.trim();
        const username = document.getElementById('username')?.value.trim();

        if (!roomCode || !username) {
            this.showToast('Please enter both room code and your name', 'error');
            return;
        }

        if (roomCode.length !== 6) {
            this.showToast('Room code must be 6 characters long', 'error');
            return;
        }

        this.showLoading('Joining room...');

        try {
            // Connect to socket and join room
            await window.socketManager.connect();
            window.socketManager.joinRoom(roomCode, username);

        } catch (error) {
            this.hideLoading();
            this.showToast(`Failed to join room: ${error.message}`, 'error');
        }
    }

    /**
     * Handle successful room join
     */
    handleRoomJoined(data) {
        this.hideLoading();
        this.hideModal('create-modal');
        this.hideModal('join-modal');

        this.currentUser = data.user;
        this.currentRoom = data.room;
        this.users = data.room.users;

        // Update UI
        document.getElementById('room-id-display').textContent = data.room.id;
        this.updateUsersList();
        this.updateUserCount();

        // Load existing chat messages
        if (data.room.chat && data.room.chat.length > 0) {
            data.room.chat.forEach(message => {
                this.displayChatMessage(message);
            });
        }

        // Load existing media if any
        if (data.room.mediaState && data.room.mediaState.url) {
            this.loadMediaFromState(data.room.mediaState);
        }

        this.showPage('room-page');
        this.showToast(`Welcome to room ${data.room.id}!`, 'success');
    }

    /**
     * Handle room join error
     */
    handleJoinError(data) {
        this.hideLoading();
        this.showToast(data.message, 'error');
    }

    /**
     * Handle user joined
     */
    handleUserJoined(data) {
        this.users = data.users;
        this.updateUsersList();
        this.updateUserCount();
        this.addSystemMessage(`${data.user.username} joined the room`);
        this.showToast(`${data.user.username} joined the room`, 'info');
    }

    /**
     * Handle user left
     */
    handleUserLeft(data) {
        this.users = data.users;
        this.updateUsersList();
        this.updateUserCount();
        this.addSystemMessage(`${data.user.username} left the room`);
        this.showToast(`${data.user.username} left the room`, 'info');
    }

    /**
     * Leave the current room
     */
    leaveRoom() {
        if (window.socketManager) {
            window.socketManager.disconnect();
        }

        this.currentUser = null;
        this.currentRoom = null;
        this.users = [];

        // Clear media
        this.clearMedia();

        // Clear chat
        document.getElementById('chat-messages').innerHTML = '';

        this.showPage('landing-page');
        this.showToast('Left the room', 'info');
    }

    /**
     * Copy room code to clipboard
     */
    async copyRoomCode() {
        if (!this.currentRoom) return;

        try {
            await navigator.clipboard.writeText(this.currentRoom.id);
            this.showToast('Room code copied to clipboard!', 'success');
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = this.currentRoom.id;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Room code copied to clipboard!', 'success');
        }
    }

    /**
     * Load media from URL
     */
    loadMedia() {
        const url = document.getElementById('media-url')?.value.trim();
        const type = document.getElementById('media-type')?.value;

        if (!url) {
            this.showToast('Please enter a media URL', 'error');
            return;
        }

        // Validate URL
        try {
            new URL(url);
        } catch {
            this.showToast('Please enter a valid URL', 'error');
            return;
        }

        // Send to other users
        if (window.socketManager) {
            window.socketManager.sendMediaUrlChange(url, type);
        }

        // Load locally
        this.setMediaSource(url, type);
        this.showToast('Media loaded successfully', 'success');
    }

    /**
     * Set media source
     */
    setMediaSource(url, type) {
        const videoPlayer = document.getElementById('video-player');
        const audioPlayer = document.getElementById('audio-player');
        const noMedia = document.querySelector('.no-media');

        // Hide all players
        videoPlayer.style.display = 'none';
        audioPlayer.style.display = 'none';
        noMedia.style.display = 'none';

        if (type === 'video') {
            videoPlayer.src = url;
            videoPlayer.style.display = 'block';
            videoPlayer.load();
        } else {
            audioPlayer.src = url;
            audioPlayer.style.display = 'block';
            audioPlayer.load();
        }

        // Update input
        document.getElementById('media-url').value = url;
        document.getElementById('media-type').value = type;
    }

    /**
     * Clear media
     */
    clearMedia() {
        const videoPlayer = document.getElementById('video-player');
        const audioPlayer = document.getElementById('audio-player');
        const noMedia = document.querySelector('.no-media');

        videoPlayer.src = '';
        audioPlayer.src = '';
        videoPlayer.style.display = 'none';
        audioPlayer.style.display = 'none';
        noMedia.style.display = 'flex';

        document.getElementById('media-url').value = '';
    }

    /**
     * Setup media player events
     */
    setupMediaEvents() {
        const videoPlayer = document.getElementById('video-player');
        const audioPlayer = document.getElementById('audio-player');

        [videoPlayer, audioPlayer].forEach(player => {
            if (!player) return;

            player.addEventListener('play', () => {
                if (!this.mediaSync.isUpdating) {
                    this.sendMediaUpdate({
                        isPlaying: true,
                        currentTime: player.currentTime
                    });
                }
            });

            player.addEventListener('pause', () => {
                if (!this.mediaSync.isUpdating) {
                    this.sendMediaUpdate({
                        isPlaying: false,
                        currentTime: player.currentTime
                    });
                }
            });

            player.addEventListener('seeked', () => {
                if (!this.mediaSync.isUpdating) {
                    this.sendMediaUpdate({
                        currentTime: player.currentTime,
                        isPlaying: !player.paused
                    });
                }
            });
        });
    }

    /**
     * Send media update to other users
     */
    sendMediaUpdate(state) {
        if (window.socketManager && this.currentRoom) {
            window.socketManager.sendMediaStateChange(state);
        }
    }

    /**
     * Handle media state change from other users
     */
    handleMediaStateChange(data) {
        this.applyMediaState(data);
        this.showToast(`${data.fromUser} ${data.isPlaying ? 'played' : 'paused'} the media`, 'info');
    }

    /**
     * Handle media URL change from other users
     */
    handleMediaUrlChange(data) {
        this.setMediaSource(data.url, data.type);
        this.showToast(`${data.fromUser} loaded new media`, 'info');
    }

    /**
     * Apply media state
     */
    applyMediaState(state) {
        const videoPlayer = document.getElementById('video-player');
        const audioPlayer = document.getElementById('audio-player');
        const activePlayer = videoPlayer.style.display !== 'none' ? videoPlayer : audioPlayer;

        if (!activePlayer.src) return;

        this.mediaSync.isUpdating = true;

        // Sync time if difference is significant
        const timeDiff = Math.abs(activePlayer.currentTime - state.currentTime);
        if (timeDiff > this.mediaSync.syncThreshold) {
            activePlayer.currentTime = state.currentTime;
        }

        // Sync play/pause state
        if (state.isPlaying && activePlayer.paused) {
            activePlayer.play().catch(e => console.warn('Auto-play failed:', e));
        } else if (!state.isPlaying && !activePlayer.paused) {
            activePlayer.pause();
        }

        setTimeout(() => {
            this.mediaSync.isUpdating = false;
        }, 1000);
    }

    /**
     * Sync media with other users
     */
    syncMedia() {
        if (window.socketManager) {
            window.socketManager.requestSync();
            this.showToast('Sync requested', 'info');
        }
    }

    /**
     * Handle sync response
     */
    handleSyncResponse(state) {
        if (state.url) {
            this.loadMediaFromState(state);
            this.applyMediaState(state);
        }
    }

    /**
     * Load media from state
     */
    loadMediaFromState(state) {
        if (state.url) {
            this.setMediaSource(state.url, state.type);
        }
    }

    /**
     * Send chat message
     */
    sendMessage() {
        const input = document.getElementById('message-input');
        const text = input?.value.trim();

        if (!text) return;

        if (window.socketManager) {
            window.socketManager.sendChatMessage(text);
        }

        input.value = '';
    }

    /**
     * Handle incoming chat message
     */
    handleChatMessage(message) {
        this.displayChatMessage(message);
    }

    /**
     * Display chat message
     */
    displayChatMessage(message) {
        const chatMessages = document.getElementById('chat-messages');
        const messageEl = document.createElement('div');
        messageEl.className = 'message';

        const isOwnMessage = this.currentUser && message.userId === this.currentUser.id;

        messageEl.innerHTML = `
            <div class="message-header">
                <div class="user-color" style="background-color: ${message.color}"></div>
                <span class="message-username" style="color: ${message.color}">
                    ${isOwnMessage ? 'You' : message.username}
                </span>
                <span class="message-time">${this.formatTime(message.timestamp)}</span>
            </div>
            <div class="message-text">${this.escapeHtml(message.text)}</div>
        `;

        chatMessages.appendChild(messageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    /**
     * Add system message
     */
    addSystemMessage(text) {
        const chatMessages = document.getElementById('chat-messages');
        const messageEl = document.createElement('div');
        messageEl.className = 'system-message';
        messageEl.textContent = text;

        chatMessages.appendChild(messageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    /**
     * Update users list
     */
    updateUsersList() {
        const usersList = document.getElementById('users-list');
        usersList.innerHTML = '';

        this.users.forEach(user => {
            const userBadge = document.createElement('div');
            userBadge.className = 'user-badge';
            
            const isCurrentUser = this.currentUser && user.id === this.currentUser.id;
            userBadge.innerHTML = `
                <div class="user-color" style="background-color: ${user.color}"></div>
                <span>${isCurrentUser ? 'You' : user.username}</span>
            `;

            usersList.appendChild(userBadge);
        });
    }

    /**
     * Update user count
     */
    updateUserCount() {
        const userCount = document.getElementById('user-count');
        userCount.textContent = `${this.users.length}/4 users`;
    }

    /**
     * Show page
     */
    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId)?.classList.add('active');
    }

    /**
     * Show modal
     */
    showModal(modalId) {
        document.getElementById(modalId)?.classList.add('active');
        
        // Focus first input
        setTimeout(() => {
            const firstInput = document.querySelector(`#${modalId} input`);
            firstInput?.focus();
        }, 100);
    }

    /**
     * Hide modal
     */
    hideModal(modalId) {
        document.getElementById(modalId)?.classList.remove('active');
        
        // Clear inputs
        document.querySelectorAll(`#${modalId} input`).forEach(input => {
            input.value = '';
        });
    }

    /**
     * Show loading overlay
     */
    showLoading(text = 'Loading...') {
        const overlay = document.getElementById('loading-overlay');
        const loadingText = document.getElementById('loading-text');
        
        loadingText.textContent = text;
        overlay.classList.add('active');
    }

    /**
     * Hide loading overlay
     */
    hideLoading() {
        document.getElementById('loading-overlay')?.classList.remove('active');
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        // Auto remove after 4 seconds
        setTimeout(() => {
            toast.remove();
        }, 4000);
    }

    /**
     * Format timestamp
     */
    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.App = new SyncWatchApp();
});