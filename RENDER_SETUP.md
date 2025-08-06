# Render Deployment Configuration for DocuQuery Server

## Memory Issue Fix Applied ✅

The server was crashing due to memory limitations. Here are the optimizations applied:

### 1. Memory Optimizations
- **Reduced Node.js heap size** to 512MB for runtime
- **Limited build memory** to 1536MB
- **Optimized bundle size** with tree-shaking and minification
- **Reduced AI prompt context** to save memory

### 2. Build Configuration
The following build settings should be used in Render:

**Build Command:**
```bash
npm install && npm run build
```

**Start Command:**
```bash
npm start
```

**Environment Variables:**
```
NODE_ENV=production
NODE_OPTIONS=--max-old-space-size=512
```

### 3. Render Service Configuration
- **Plan**: Starter (should be sufficient now)
- **Region**: Oregon (or closest to your users)
- **Auto-Deploy**: Enable for main branch

### 4. Manual Render Setup (Alternative)
If the automatic detection fails, use these settings in Render dashboard:

1. **Service Type**: Web Service
2. **Build Command**: `npm install && npm run build`
3. **Start Command**: `npm start`
4. **Node Version**: 18 or higher
5. **Environment Variables**:
   - `NODE_ENV=production`
   - `NODE_OPTIONS=--max-old-space-size=512`
   - `GEMINI_API_KEY=your_api_key_here`
   - `DATABASE_URL=your_database_url_here`

### 5. Expected Results
- ✅ Build should complete without memory errors
- ✅ Server should start and respond on the assigned port
- ✅ Health check endpoint available at `/health`
- ✅ API endpoints available at `/api/*`

### 6. Testing the Deployment
Once deployed, test these endpoints:
- `GET https://your-app.onrender.com/health` - Server health
- `GET https://your-app.onrender.com/` - API info
- `POST https://your-app.onrender.com/api/upload` - File upload

### 7. Troubleshooting
If issues persist:
1. Check Render logs for specific errors
2. Verify environment variables are set
3. Ensure database connection is working
4. Test endpoints individually

The memory optimizations should resolve the build failures you were experiencing.
