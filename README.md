# 🎬 SyncWatch - Watch Together

A modern, real-time web application that allows up to 4 people to watch videos and listen to music together in synchronized playback rooms with integrated chat functionality.

![SyncWatch Screenshot](https://via.placeholder.com/800x400/0d1117/f0f6fc?text=SyncWatch+Demo)

## ✨ Features

- 🏠 **Room-based System**: Create or join rooms with unique 6-digit codes
- 👥 **Multi-user Support**: Up to 4 users per room
- 🎥 **Media Synchronization**: Real-time synchronized video/audio playback
- 💬 **Real-time Chat**: Integrated chat with color-coded users
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- 🌙 **Dark Theme**: Modern, eye-friendly dark interface
- 🔄 **Auto-reconnection**: Robust connection handling with automatic reconnection
- 🎯 **Media Controls**: Play, pause, seek with automatic synchronization
- 📋 **Easy Sharing**: One-click room code copying

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup with video/audio elements
- **CSS3** - Modern styling with CSS Grid, Flexbox, and custom properties
- **Vanilla JavaScript** - Clean, modular ES6+ code
- **Socket.IO Client** - Real-time WebSocket communication
- **Font Awesome** - Beautiful icons
- **Inter Font** - Modern typography

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.IO** - Real-time bidirectional communication
- **UUID** - Unique identifier generation
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
/
├── client/                 # Frontend files
│   ├── index.html         # Main HTML file
│   ├── style.css          # Styling and responsive design
│   ├── app.js             # Main application logic
│   ├── socket.js          # Socket.IO client management
│   └── .gitignore         # Client gitignore
├── server/                # Backend files
│   ├── server.js          # Main server file with Socket.IO
│   ├── package.json       # Dependencies and scripts
│   └── .gitignore         # Server gitignore
└── README.md              # This file
```

## 🚀 Local Development Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Modern web browser

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   Or for production:
   ```bash
   npm start
   ```

The server will start on `http://localhost:3000`

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Open with local server**
   - Use Live Server extension in VS Code, or
   - Use Python: `python -m http.server 8080`, or
   - Use Node.js: `npx http-server -p 8080`

3. **Update Socket.IO URL** (for development)
   In `client/socket.js`, the URL automatically detects localhost for development.

## 🌐 Production Deployment

### Backend Deployment (Render/Railway)

#### Option 1: Render

1. **Create account** at [render.com](https://render.com)

2. **Connect your Git repository**

3. **Create new Web Service**
   - **Environment**: Node
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && npm start`
   - **Port**: Uses `process.env.PORT`

4. **Set Environment Variables**
   ```
   CLIENT_URL=https://yourusername.github.io
   NODE_ENV=production
   ```

5. **Deploy**: Render will automatically deploy your app

#### Option 2: Railway

1. **Create account** at [railway.app](https://railway.app)

2. **Deploy from GitHub**
   - Connect your repository
   - Railway auto-detects Node.js

3. **Configure**
   - Root directory: `server`
   - Start command: `npm start`

4. **Set Environment Variables**
   ```
   CLIENT_URL=https://yourusername.github.io
   ```

### Frontend Deployment (GitHub Pages)

1. **Create GitHub repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/syncwatch.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**
   - Go to repository Settings
   - Scroll to Pages section
   - Source: Deploy from a branch
   - Branch: main
   - Folder: / (root) or /client if client is in subdirectory

3. **Update Backend URL**
   In `client/socket.js`, replace the placeholder URL:
   ```javascript
   // Replace this line:
   : 'https://your-backend-url.onrender.com';
   
   // With your actual backend URL:
   : 'https://your-app-name.onrender.com';
   ```

4. **Update CORS Settings**
   In `server/server.js`, update the CLIENT_URL:
   ```javascript
   origin: process.env.CLIENT_URL || "https://yourusername.github.io"
   ```

## 🎮 How to Use

### Creating a Room
1. Visit the application URL
2. Click "Create Room"
3. Enter your name
4. Share the generated room code with friends (up to 3 more people)

### Joining a Room
1. Get a room code from a friend
2. Click "Join Room"
3. Enter the room code and your name
4. You'll be connected to the room

### Watching Together
1. **Load Media**: Paste any video/audio URL in the media input
   - Supported: Direct MP4/MP3 links, YouTube, Vimeo, etc.
   - Select video or audio type
2. **Sync Playback**: Play/pause/seek controls are automatically synchronized
3. **Chat**: Use the integrated chat to communicate
4. **Manual Sync**: Click the sync button if you get out of sync

### Supported Media Formats
- **Video**: MP4, WebM, OGV, YouTube, Vimeo
- **Audio**: MP3, WAV, OGG, M4A, streaming radio

## 🔧 Configuration

### Environment Variables

#### Server (.env file)
```env
# Port for the server (auto-detected in most hosting platforms)
PORT=3000

# Frontend URL for CORS (required for production)
CLIENT_URL=https://yourusername.github.io

# Node environment
NODE_ENV=production
```

### Customization

#### Changing Room Capacity
In `server/server.js`, modify the `maxUsers` property:
```javascript
this.maxUsers = 6; // Change from 4 to 6 users
```

#### Adjusting Sync Threshold
In `client/app.js`, modify the sync threshold:
```javascript
this.mediaSync = {
    syncThreshold: 1 // Change from 2 to 1 second
};
```

#### Modifying Color Scheme
In `client/style.css`, update the CSS custom properties:
```css
:root {
    --accent-primary: #your-color;
    --bg-primary: #your-bg-color;
}
```

## 🐛 Troubleshooting

### Common Issues

**1. "Connection failed" error**
- Check if backend server is running
- Verify the server URL in `socket.js`
- Check browser console for CORS errors

**2. Media not loading**
- Ensure the URL is valid and accessible
- Some services block embedding (use direct links when possible)
- Check browser's media playback permissions

**3. Sync issues**
- Click the manual sync button
- Check internet connection stability
- Refresh the page and rejoin

**4. Chat not working**
- Verify WebSocket connection in browser dev tools
- Check for ad blockers blocking WebSocket connections

### Development Issues

**Backend not starting**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Frontend not connecting**
```bash
# Check if running on correct port
# Verify CORS settings in server
# Check browser console for errors
```

## 📊 Browser Support

- **Chrome/Chromium**: Full support
- **Firefox**: Full support  
- **Safari**: Full support (iOS 10+)
- **Edge**: Full support
- **Mobile browsers**: Responsive design support

## 🔒 Security Features

- Input sanitization to prevent XSS
- CORS protection
- Rate limiting on room creation
- Automatic cleanup of empty rooms
- No persistent data storage (privacy-focused)

## 🚧 Future Enhancements

- [ ] File upload support
- [ ] Screen sharing capability  
- [ ] Voice chat integration
- [ ] Room passwords/privacy settings
- [ ] User profiles and avatars
- [ ] Playlist management
- [ ] Mobile app version

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit: `git commit -m "Add feature-name"`
6. Push: `git push origin feature-name`
7. Create a Pull Request

## 📝 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- Socket.IO team for excellent real-time communication library
- Font Awesome for beautiful icons
- Google Fonts for Inter typeface
- GitHub for hosting and collaboration tools

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Search existing issues on GitHub
3. Create a new issue with detailed information
4. Include browser console logs if applicable

---

**Made with ❤️ for synchronized entertainment experiences**

🌟 **Star this repository if you find it useful!**