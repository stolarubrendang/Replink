# Pre-Deployment Checklist for Render

Use this checklist to ensure everything is ready before pushing to GitHub and deploying on Render.

## ✅ Pre-Push Checklist

### 1. Environment Variables
- [ ] **Create `.env.example`** file (template provided - see below)
- [ ] **Verify `.env` is in `.gitignore`** (should NOT be committed)
- [ ] **No secrets in code** - scan for hardcoded API keys, passwords, etc.

### 2. Code Changes Made
- [x] Email service updated to use `APP_URL` (supports both `APP_URL` and `REPLIT_DOMAINS`)
- [x] Object storage updated with better error messages for Render
- [x] `.gitignore` updated to exclude sensitive files

### 3. Build & Test
- [ ] **Test build locally**: `npm run build`
- [ ] **Verify no build errors**
- [ ] **Check TypeScript compilation**: `npm run check`

### 4. Database
- [ ] **Database migrations are ready**: `npm run db:migrate` works locally
- [ ] **Schema is up to date**: Check `shared/schema.ts`

### 5. Git Status
- [ ] **All changes committed**: `git status` shows clean working directory
- [ ] **No sensitive files staged**: Double-check `git diff --cached`
- [ ] **Ready to push**: Code is tested and working

## 📋 Environment Variables Template

Create a `.env.example` file with this content (DO NOT include actual secrets):

```bash
# Database Configuration
DATABASE_URL=postgresql://user:password@host:port/database

# Security Configuration (generate with: openssl rand -base64 32)
SESSION_SECRET=your-secure-random-session-secret-here-minimum-32-characters

# Email Service Configuration
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Admin Configuration
ADMIN_EMAILS=admin@example.com

# Application URL
APP_URL=https://your-domain.com

# Environment
NODE_ENV=production

# Optional: CORS Configuration
ALLOWED_ORIGINS=https://your-domain.com

# Optional: Error Monitoring
SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]
APP_VERSION=1.0.0
```

## 🚀 Deployment Steps (After Push)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Prepare for Render deployment"
   git push origin main
   ```

2. **Create PostgreSQL Database on Render**
   - Go to Render Dashboard → New → PostgreSQL
   - Copy the Internal Database URL

3. **Create Web Service on Render**
   - Connect GitHub repository
   - Set build command: `npm install && npm run build`
   - Set start command: `npm start`
   - Add all environment variables from `.env.example`

4. **Run Migrations**
   - After first deployment, open Shell in Render
   - Run: `npm run db:migrate`

5. **Create Admin Account**
   - In Render Shell, run: `npm run create-admin-account`

6. **Verify Deployment**
   - Check health endpoint: `https://your-service.onrender.com/api/health`
   - Test login with admin account

## ⚠️ Important Notes

### File Storage
- **Render filesystem is ephemeral** - files in `local-uploads/` will be lost on restart
- For production, set up cloud storage (AWS S3, Google Cloud Storage, etc.)
- Current setup uses local storage as fallback (fine for testing)

### Database
- Use **Internal Database URL** from Render (not External)
- Database is automatically available to your web service

### Environment Variables
- **Never commit `.env` file** - it contains secrets
- Use Render's Environment tab to set variables
- `PORT` is automatically set by Render - don't override it

### Build Process
- Build command: `npm install && npm run build`
- This builds both client (Vite) and server (esbuild)
- Build output goes to `dist/` directory

## 📚 Documentation

- **Render-specific**: See `RENDER_DEPLOYMENT.md`
- **General deployment**: See `DEPLOYMENT.md`
- **Render config**: See `render.yaml` (optional blueprint)

## 🔍 Quick Verification Commands

Before pushing, run these locally:

```bash
# Check for secrets in code
grep -r "password.*=" --include="*.ts" --include="*.tsx" server/ client/

# Verify build works
npm run build

# Check TypeScript
npm run check

# Verify git status
git status
git diff --cached  # Check what's staged
```

## ✅ Final Check

Before pushing to GitHub:

- [ ] All code changes committed
- [ ] `.env` is NOT staged (check `git status`)
- [ ] `.env.example` exists (template for others)
- [ ] Build works locally (`npm run build`)
- [ ] No TypeScript errors (`npm run check`)
- [ ] Ready to deploy!

---

**Ready?** Push to GitHub and follow `RENDER_DEPLOYMENT.md` for deployment steps!

