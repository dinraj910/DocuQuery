# Client Deployment Configuration

## Overview
Your server is deployed at: `https://docuquery-vx9x.onrender.com`

## Configuration Steps

### 1. Environment Variables
The client has been configured to use environment variables for the API URL. The following files have been created/updated:

- **`.env`** - Contains the production API URL
- **`client/.env`** - Client-specific environment file
- **`client/.env.example`** - Example environment file for reference

### 2. Code Changes
The following files have been modified to support configurable API URLs:

- **`client/src/lib/config.ts`** - New configuration file for API URL management
- **`client/src/lib/queryClient.ts`** - Updated to use configurable API URLs
- **`client/src/vite-env.d.ts`** - TypeScript definitions for Vite environment variables

### 3. Deployment Instructions

#### For Vercel:
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set the environment variable in Vercel dashboard:
   - Key: `VITE_API_URL`
   - Value: `https://docuquery-vx9x.onrender.com`
4. Deploy

#### For Netlify:
1. Push your code to GitHub
2. Connect your repository to Netlify
3. Set the environment variable in Netlify dashboard:
   - Key: `VITE_API_URL`
   - Value: `https://docuquery-vx9x.onrender.com`
4. Set build command: `npm run build`
5. Set publish directory: `dist/public`
6. Deploy

#### For Other Platforms:
Ensure the environment variable `VITE_API_URL=https://docuquery-vx9x.onrender.com` is set during the build process.

### 4. Build Commands
- **Development**: `npm run dev` (uses relative URLs)
- **Production Build**: `npm run build` (uses VITE_API_URL environment variable)

### 5. Testing the Configuration
After deployment, the client will automatically use your Render server URL for all API calls including:
- File uploads (`/api/upload`)
- Document retrieval (`/api/documents/:id`)
- Chat functionality (`/api/documents/:id/chat`)
- Chat history (`/api/documents/:id/messages`)

### 6. CORS Configuration
Make sure your server on Render is configured to accept requests from your client domain. You may need to update CORS settings in your server code if you encounter cross-origin issues.

## Important Notes
- The `.env` files are already configured with your Render URL
- In development, the app will use relative URLs (localhost)
- In production, it will use the full Render URL
- Environment variables prefixed with `VITE_` are exposed to the client-side code
