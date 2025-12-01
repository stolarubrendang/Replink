# Deploying RepLink on Render

This guide walks you through deploying RepLink on Render.com.

## Prerequisites

1. A GitHub account with your RepLink repository
2. A Render account (sign up at [render.com](https://render.com))
3. A Resend account for email notifications (sign up at [resend.com](https://resend.com))

## Step-by-Step Deployment

### 1. Push Your Code to GitHub

Make sure your code is pushed to a GitHub repository:

```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### 2. Create PostgreSQL Database on Render

1. Log into [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"PostgreSQL"**
3. Configure:
   - **Name**: `replink-db`
   - **Database**: `replink`
   - **User**: `replink_user`
   - **Region**: Choose closest to your users
   - **Plan**: Start with **Free** (upgrade later for production)
4. Click **"Create Database"**
5. Wait for database to be ready (1-2 minutes)
6. Copy the **Internal Database URL** (you'll need this)

### 3. Create Web Service on Render

1. In Render Dashboard, click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Select your `RepLink` repository
4. Configure the service:

   **Basic Settings:**
   - **Name**: `replink` (or your preferred name)
   - **Region**: Same as your database
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: `RepLink` (if your repo has a RepLink folder)
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Start with **Free** (upgrade later)

### 4. Configure Environment Variables

In your Web Service settings, go to **"Environment"** and add:

#### Required Variables:

```bash
# Database (use Internal Database URL from PostgreSQL service)
DATABASE_URL=postgresql://replink_user:password@dpg-xxxxx-a/replink

# Security (generate with: openssl rand -base64 32)
SESSION_SECRET=<generate-a-secure-random-32-character-string>

# Email Service (get from resend.com)
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Admin Emails (comma-separated)
ADMIN_EMAILS=your@email.com,admin@example.com

# Application URL (your Render service URL)
APP_URL=https://replink.onrender.com

# Environment
NODE_ENV=production
```

#### Optional Variables:

```bash
# CORS Origins (if you have a custom domain)
ALLOWED_ORIGINS=https://replink.onrender.com,https://www.replink.com

# Error Monitoring (Sentry - optional)
SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]

# App Version
APP_VERSION=1.0.0
```

**Important Notes:**
- Render will automatically set `PORT` - don't override it
- Use the **Internal Database URL** (not External) for `DATABASE_URL`
- Generate `SESSION_SECRET` using: `openssl rand -base64 32` (or use an online generator)
- Your `APP_URL` will be `https://your-service-name.onrender.com`

### 5. Deploy and Run Migrations

1. Click **"Create Web Service"**
2. Render will start building your application
3. Once deployed, open the **Shell** tab in your service
4. Run database migrations:

```bash
npm run db:migrate
```

Or manually run:
```bash
node scripts/migrate-db.js
```

### 6. Create Admin Account

After migrations complete, create your first admin account:

1. Open the **Shell** tab in your Render service
2. Run:

```bash
npm run create-admin-account
```

Or manually:
```bash
npx tsx create-admin-account.ts
```

Follow the prompts to create your admin user.

### 7. Verify Deployment

1. Visit your service URL: `https://your-service-name.onrender.com`
2. Check health endpoint: `https://your-service-name.onrender.com/api/health`
3. You should see:
   ```json
   {
     "status": "ok",
     "timestamp": "...",
     "server": "RepLink",
     "database": { "status": "connected" }
   }
   ```

## Post-Deployment Checklist

- [ ] Database migrations completed successfully
- [ ] Admin account created
- [ ] Health check endpoint returns `200 OK`
- [ ] Can log in with admin account
- [ ] Email notifications working (test by registering a new user)
- [ ] File uploads working (test by uploading a profile picture)
- [ ] Custom domain configured (if applicable)

## File Storage on Render

**Important**: Render's filesystem is **ephemeral** - files uploaded to local storage will be lost when the service restarts.

For production, you have two options:

### Option 1: Use Local Storage (Testing Only)
- Files are stored in `local-uploads/` directory
- **Files will be lost on restart** - only use for testing
- Already configured - no changes needed

### Option 2: Set Up Cloud Storage (Recommended for Production)
- Configure AWS S3, Google Cloud Storage, or similar
- Update `server/objectStorage.ts` to support your storage provider
- See `DEPLOYMENT.md` for more details

## Troubleshooting

### Build Fails

**Error**: `Cannot find module '@replit/vite-plugin-*'`
- **Solution**: These are optional dev dependencies. The build should still work, but if it fails, you can remove them from `package.json` devDependencies.

**Error**: `DATABASE_URL not set`
- **Solution**: Make sure you've added `DATABASE_URL` to your environment variables in Render dashboard.

### Database Connection Issues

**Error**: `Connection refused` or `timeout`
- **Solution**: Make sure you're using the **Internal Database URL**, not External
- Check that your database service is running
- Verify `DATABASE_URL` format: `postgresql://user:password@host:port/database`

### Session Issues

**Error**: Users getting logged out frequently
- **Solution**: Verify `SESSION_SECRET` is set and is at least 32 characters
- Check that `DATABASE_URL` is correct (sessions are stored in PostgreSQL)

### Email Not Sending

**Error**: No emails received
- **Solution**: 
  - Verify `RESEND_API_KEY` is set correctly
  - Check Resend dashboard for delivery status
  - Verify your domain is verified in Resend (if using custom domain)
  - Check Render logs for email errors

### File Uploads Not Working

**Error**: `Object storage is not available`
- **Solution**: This is expected on Render. The app will use local storage automatically.
- **Note**: Files uploaded to local storage will be lost on restart (see File Storage section above)

## Upgrading to Production

When ready for production:

1. **Upgrade Database Plan**: 
   - Render Dashboard → Your Database → Settings → Plan
   - Upgrade from Free to Standard or Pro

2. **Upgrade Web Service Plan**:
   - Render Dashboard → Your Service → Settings → Plan
   - Upgrade for better performance and uptime

3. **Set Up Custom Domain**:
   - Render Dashboard → Your Service → Settings → Custom Domains
   - Add your domain and configure DNS

4. **Configure Cloud Storage**:
   - Set up AWS S3 or Google Cloud Storage
   - Update `objectStorage.ts` to use cloud storage

5. **Enable Monitoring**:
   - Set up Sentry for error tracking
   - Configure uptime monitoring

6. **Set Up Backups**:
   - Configure automated database backups in Render
   - Set up file storage backups if using cloud storage

## Support

For issues:
1. Check Render logs: Dashboard → Your Service → Logs
2. Check database logs: Dashboard → Your Database → Logs
3. Review `DEPLOYMENT.md` for general deployment guidance
4. Check Render documentation: [render.com/docs](https://render.com/docs)

## Quick Reference

**Service URL**: `https://your-service-name.onrender.com`  
**Health Check**: `https://your-service-name.onrender.com/api/health`  
**Database Migrations**: Run in Shell: `npm run db:migrate`  
**Create Admin**: Run in Shell: `npm run create-admin-account`

