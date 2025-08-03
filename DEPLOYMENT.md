# 🚀 Deployment Guide

This guide will walk you through deploying SyncWatch to production using GitHub Pages (frontend) and Render (backend).

## 📋 Prerequisites

- GitHub account
- Render or Railway account (free tier available)
- Git installed on your computer
- Basic familiarity with command line

## 🌐 Frontend Deployment (GitHub Pages)

### Step 1: Create GitHub Repository

1. **Create a new repository** on GitHub:
   - Go to [github.com](https://github.com)
   - Click "+" → "New repository"
   - Name it `syncwatch` (or your preferred name)
   - Make it **Public** (required for free GitHub Pages)
   - ✅ Initialize with README

### Step 2: Upload Your Code

1. **Clone the repository locally**:
   ```bash
   git clone https://github.com/yourusername/syncwatch.git
   cd syncwatch
   ```

2. **Copy the client files** to the root of your repository:
   ```bash
   # Copy all files from the client folder to the root
   cp client/* .
   
   # Or if you prefer to keep the client folder structure:
   # Just copy client folder as-is
   ```

3. **Commit and push**:
   ```bash
   git add .
   git commit -m "Add SyncWatch application"
   git push origin main
   ```

### Step 3: Enable GitHub Pages

1. **Go to your repository** on GitHub
2. Click **Settings** tab
3. Scroll down to **Pages** section
4. Under **Source**:
   - Select "Deploy from a branch"
   - Choose **main** branch
   - Choose **/ (root)** folder (or `/client` if you kept the folder structure)
5. Click **Save**

Your frontend will be available at: `https://yourusername.github.io/syncwatch`

## 🖥️ Backend Deployment (Render)

### Step 1: Prepare Backend Code

1. **Create a separate repository** for the backend:
   ```bash
   # Create new folder for backend
   mkdir syncwatch-server
   cd syncwatch-server
   
   # Copy server files
   cp -r /path/to/your/server/* .
   
   # Initialize git
   git init
   git add .
   git commit -m "Initial server setup"
   ```

2. **Push to GitHub**:
   ```bash
   # Create repository on GitHub (syncwatch-server)
   git remote add origin https://github.com/yourusername/syncwatch-server.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy to Render

1. **Sign up** at [render.com](https://render.com) using your GitHub account

2. **Create new Web Service**:
   - Click "New +" → "Web Service"
   - Connect your `syncwatch-server` repository
   - Click "Connect"

3. **Configure the service**:
   ```
   Name: syncwatch-backend
   Region: Choose closest to your users
   Branch: main
   Root Directory: . (leave empty if server files are in root)
   Runtime: Node
   Build Command: npm install
   Start Command: npm start
   ```

4. **Set Environment Variables**:
   - Click "Environment" tab
   - Add these variables:
     ```
     CLIENT_URL = https://yourusername.github.io/syncwatch
     NODE_ENV = production
     ```

5. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Note your service URL: `https://your-service-name.onrender.com`

### Step 3: Update Frontend Configuration

1. **Update Socket.IO URL** in your frontend:
   ```javascript
   // In client/socket.js, update this line:
   : 'https://your-service-name.onrender.com';
   ```

2. **Commit and push** the change:
   ```bash
   git add .
   git commit -m "Update backend URL for production"
   git push origin main
   ```

## 🔄 Alternative: Railway Deployment

### Using Railway Instead of Render

1. **Sign up** at [railway.app](https://railway.app)

2. **Deploy from GitHub**:
   - Click "New Project"
   - "Deploy from GitHub repo"
   - Select your `syncwatch-server` repository

3. **Configure**:
   - Railway auto-detects Node.js
   - Set environment variable: `CLIENT_URL=https://yourusername.github.io/syncwatch`

4. **Get your URL** from the Railway dashboard

## ✅ Verification Checklist

After deployment, verify everything works:

### Backend Verification
- [ ] Visit your backend URL directly
- [ ] Should see: `{"message": "SyncWatch Server is running!"}`
- [ ] Check logs for any errors

### Frontend Verification  
- [ ] Visit your GitHub Pages URL
- [ ] Create a test room
- [ ] Join the room from another browser/device
- [ ] Test chat functionality
- [ ] Test media loading and sync

### Integration Test
- [ ] Open two browser tabs
- [ ] Create room in tab 1, join in tab 2
- [ ] Load media in tab 1, verify it appears in tab 2
- [ ] Play/pause in tab 1, verify sync in tab 2
- [ ] Send chat messages both ways

## 🐛 Common Deployment Issues

### "Connection failed" error
**Problem**: Frontend can't connect to backend

**Solutions**:
1. Check CORS settings in `server.js`
2. Verify CLIENT_URL environment variable
3. Ensure backend is running (visit backend URL)
4. Check browser console for specific errors

### "Room not found" error
**Problem**: Backend is working but room creation fails

**Solutions**:
1. Check backend logs
2. Verify API endpoints are working
3. Test room creation directly via API

### Media not syncing
**Problem**: Media loads but doesn't sync between users

**Solutions**:
1. Check WebSocket connection in browser dev tools
2. Verify both users are in the same room
3. Check for ad blockers or firewall blocking WebSockets

## 🔄 Updating Your Deployment

### Frontend Updates
```bash
# Make your changes
git add .
git commit -m "Update feature"
git push origin main
# GitHub Pages automatically rebuilds
```

### Backend Updates
```bash
# Make your changes
git add .
git commit -m "Update server"
git push origin main
# Render/Railway automatically redeploys
```

## 💰 Cost Considerations

### Free Tier Limits
- **GitHub Pages**: Free for public repositories
- **Render**: 750 hours/month free (sufficient for hobby projects)
- **Railway**: $5 credit monthly (covers small projects)

### Scaling Considerations
- Free tiers handle 10-50 concurrent users
- For more users, consider upgrading to paid plans
- Monitor usage through hosting dashboards

## 🔒 Security Best Practices

1. **Environment Variables**: Never commit sensitive data
2. **HTTPS**: Both services provide HTTPS by default
3. **CORS**: Properly configure allowed origins
4. **Rate Limiting**: Consider adding rate limiting for production

## 🎯 Next Steps

After successful deployment:

1. **Custom Domain** (optional):
   - GitHub Pages: Add custom domain in settings
   - Render: Configure custom domain in dashboard

2. **Monitoring**:
   - Set up monitoring alerts
   - Monitor error logs
   - Track usage metrics

3. **Performance**:
   - Enable CDN if needed
   - Optimize media loading
   - Consider adding analytics

---

🎉 **Congratulations!** Your SyncWatch application is now live and ready for users to enjoy synchronized media experiences!