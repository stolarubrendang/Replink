# RepLink Production Deployment Guide

## Prerequisites

- Node.js 20+ installed
- PostgreSQL database (production-ready)
- Resend account for email notifications
- Domain name configured (if using custom domain)

## Environment Variables

Create a `.env` file in the project root with the following variables:

### Required Variables

```bash
# Database Configuration
DATABASE_URL=postgresql://user:password@host:port/database

# Security Configuration
# Generate with: openssl rand -base64 32
SESSION_SECRET=your-secure-random-session-secret-here-minimum-32-characters

# Email Service Configuration
# Get your API key from: https://resend.com/api-keys
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Admin Configuration
# Comma-separated list of admin email addresses
ADMIN_EMAILS=admin@example.com

# Environment
NODE_ENV=production

# Domain Configuration
# Your production domain URL (used in email links and CORS)
APP_URL=https://your-domain.com

# Legacy Replit Configuration (optional, only if deploying on Replit)
# REPLIT_DOMAINS=https://your-repl-domain.repl.co
```

### Optional Variables

```bash
# Server Port (default: 5000)
PORT=5000

# CORS Configuration
# Comma-separated list of allowed origins for CORS
# Example: https://replink.com,https://www.replink.com
# If not set, defaults to localhost in development, empty in production
ALLOWED_ORIGINS=https://your-domain.com

# Error Monitoring (Sentry)
# Optional: Get your DSN from https://sentry.io
# If not set, errors will only be logged to console
SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]

# Application Version (for error tracking)
APP_VERSION=1.0.0
```

## Deployment Steps

### 1. Database Setup

1. Provision a PostgreSQL database (Neon, Supabase, AWS RDS, etc.)
2. Get your connection string (DATABASE_URL)
3. Run database migrations:

```bash
npm run db:migrate
```

This will create all necessary tables including the session table.

### 2. Environment Configuration

1. Copy environment variables to your deployment platform
2. Ensure `SESSION_SECRET` is at least 32 characters
3. Verify `RESEND_API_KEY` is set and valid
4. Configure `ADMIN_EMAILS` with your admin email addresses

### 3. Build the Application

```bash
npm install
npm run build
```

### 4. Start the Server

```bash
npm start
```

Or use your deployment platform's start command.

### 5. Verify Deployment

1. Check health endpoint: `GET /api/health`
2. Verify database connectivity
3. Test authentication flow
4. Verify email notifications (if configured)

## Database Migrations

### Running Migrations

```bash
# Push schema changes to database
npm run db:migrate

# Generate migration files (for version control)
npm run db:generate
```

### Migration Script

A migration script is available at `scripts/migrate-db.js`:

```bash
node scripts/migrate-db.js
```

This script:
- Validates DATABASE_URL is set
- Runs drizzle-kit push to sync schema
- Creates session table automatically (via connect-pg-simple)

## Session Management

### Production Session Store

In production, sessions are stored in PostgreSQL using `connect-pg-simple`. The session table is automatically created on first use.

**Important**: 
- Sessions are stored in the `session` table
- Sessions expire after 7 days
- Secure cookies are enabled in production
- SameSite is set to "strict" in production

### Development Session Store

In development, sessions use in-memory storage (memorystore) for easier local development.

## Email Configuration

### Resend Setup

1. Sign up at https://resend.com
2. Create an API key
3. Verify your sending domain
4. Add `RESEND_API_KEY` to environment variables

### Email Notifications

The platform sends emails for:
- New application notifications (to organizations)
- Application status changes (to representatives)

If `RESEND_API_KEY` is not set, the application will log warnings but continue to function.

## Rate Limiting

The application uses rate limiting to prevent abuse. Current limits:

- **General API**: 100 requests per 15 minutes per IP
- **Authentication**: 5 login attempts per 15 minutes per IP
- **Registration**: 10 registration attempts per 15 minutes per IP
- **File Uploads**: 20 uploads per hour per IP
- **Search**: 30 searches per minute per IP

These limits can be adjusted in `server/middleware/security.ts` based on your traffic patterns.

## CORS Configuration

CORS is configured to allow requests from specified origins:

1. Set `ALLOWED_ORIGINS` environment variable with comma-separated list of domains
2. In development, localhost origins are allowed by default
3. In production, you must configure `ALLOWED_ORIGINS` or requests will be blocked

Example:
```bash
ALLOWED_ORIGINS=https://replink.com,https://www.replink.com,https://app.replink.com
```

## Error Monitoring

### Sentry Integration (Optional but Recommended)

1. Sign up at https://sentry.io
2. Create a new project (Node.js/Express)
3. Get your DSN from project settings
4. Set `SENTRY_DSN` environment variable
5. Install Sentry: `npm install @sentry/node`

The application will automatically:
- Capture exceptions and send to Sentry
- Track user context
- Monitor performance (10% sample rate)
- Add breadcrumbs for debugging

If Sentry is not configured, errors will only be logged to console.

## Security Checklist

- [ ] `SESSION_SECRET` is set and at least 32 characters
- [ ] `SESSION_SECRET` is NOT the default development value
- [ ] `NODE_ENV=production` is set
- [ ] Database connection uses SSL (if required)
- [ ] HTTPS is enabled (via reverse proxy or platform)
- [ ] Admin emails are configured
- [ ] `ALLOWED_ORIGINS` is configured for production
- [ ] Rate limiting is appropriate for your traffic
- [ ] File upload limits are appropriate (currently 50MB)
- [ ] Error monitoring is configured (Sentry recommended)

## Health Checks

### Basic Health Check

```bash
curl https://your-domain.com/api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-01-XX...",
  "server": "RepLink"
}
```

## Troubleshooting

### Session Issues

If users are being logged out:
1. Check `SESSION_SECRET` is set correctly
2. Verify database connectivity
3. Check session table exists: `SELECT * FROM session LIMIT 1;`
4. Verify cookie settings match your domain

### Database Connection Issues

1. Verify `DATABASE_URL` is correct
2. Check database is accessible from your server
3. Verify SSL settings if required
4. Check connection pool limits

### Email Not Sending

1. Verify `RESEND_API_KEY` is set
2. Check Resend dashboard for delivery status
3. Verify domain is verified in Resend
4. Check server logs for email errors

### Migration Failures

1. Ensure `DATABASE_URL` is correct
2. Verify database user has CREATE TABLE permissions
3. Check for existing schema conflicts
4. Review migration logs

## Monitoring

### Recommended Monitoring

- **Error Tracking**: Sentry, LogRocket, or similar
- **Performance**: New Relic, Datadog, or similar
- **Uptime**: Pingdom, UptimeRobot, or similar
- **Logs**: Structured logging service (Logtail, Datadog, etc.)

### Key Metrics to Monitor

- Server response times
- Database query performance
- Error rates
- Active user sessions
- Email delivery success rate
- WebSocket connection health

## Backup Strategy

### Database Backups

**Critical**: Set up automated backups before going to production!

#### Automated Backups

1. **Managed Database Services** (Recommended):
   - Neon, Supabase, AWS RDS, etc. typically offer automated backups
   - Enable point-in-time recovery if available
   - Configure backup retention (minimum 7 days, recommended 30 days)

2. **Manual Backup Script**:
   ```bash
   #!/bin/bash
   # backup-db.sh
   DATE=$(date +%Y%m%d-%H%M%S)
   pg_dump $DATABASE_URL > backup-$DATE.sql
   # Upload to S3, Google Cloud Storage, or other backup service
   ```

3. **Cron Job** (for self-hosted databases):
   ```bash
   # Run daily at 2 AM
   0 2 * * * /path/to/backup-db.sh
   ```

#### Backup Restoration

```bash
# Restore from backup
psql $DATABASE_URL < backup-YYYYMMDD-HHMMSS.sql

# Verify restoration
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"
```

#### Backup Testing

- Test backup restoration monthly
- Document restoration procedures
- Keep backups in multiple locations (local + cloud)
- Encrypt backups containing sensitive data

#### What to Backup

- Database (full dump)
- Environment variables (stored securely, not in code)
- Session data (if using PostgreSQL sessions)
- File uploads (if using local storage)

#### Recovery Time Objective (RTO) & Recovery Point Objective (RPO)

- **RTO**: How quickly you can restore service (target: < 1 hour)
- **RPO**: Maximum data loss acceptable (target: < 24 hours)

Adjust backup frequency based on your RPO requirements.

## Rollback Procedures

1. Keep previous deployment artifacts
2. Document database schema versions
3. Test rollback procedures in staging
4. Have database backup ready before major deployments

## Support

For issues or questions:
1. Check server logs
2. Review error tracking service
3. Check database connectivity
4. Verify environment variables

