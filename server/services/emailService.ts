import { Resend } from 'resend';

// Only initialize Resend if API key is provided
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface ApplicationNotificationData {
  orgEmail: string;
  orgName: string;
  repName: string;
  opportunityTitle: string;
  coverMessage: string;
  matchScore: number;
}

interface StatusChangeNotificationData {
  repEmail: string;
  repName: string;
  opportunityTitle: string;
  orgName: string;
  status: 'accepted' | 'declined';
}

export async function sendApplicationNotification(data: ApplicationNotificationData) {
  const { orgEmail, orgName, repName, opportunityTitle, coverMessage, matchScore } = data;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1a1a1a;
            background-color: #f5f5f5;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #28D1B4 0%, #1fa896 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
          }
          .content {
            padding: 40px 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #1a1a1a;
          }
          .opportunity {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 6px;
            margin: 20px 0;
            border-left: 4px solid #28D1B4;
          }
          .opportunity h2 {
            margin: 0 0 10px 0;
            color: #1a1a1a;
            font-size: 20px;
          }
          .match-score {
            display: inline-block;
            background-color: #28D1B4;
            color: #ffffff;
            padding: 6px 12px;
            border-radius: 4px;
            font-weight: 600;
            font-size: 14px;
            margin-top: 10px;
          }
          .cover-message {
            background-color: #ffffff;
            border: 1px solid #e0e0e0;
            padding: 20px;
            border-radius: 6px;
            margin: 20px 0;
            font-style: italic;
            color: #4a4a4a;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #28D1B4 0%, #1fa896 100%);
            color: #ffffff;
            padding: 14px 32px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
            text-align: center;
          }
          .footer {
            padding: 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
            border-top: 1px solid #e0e0e0;
          }
          .footer a {
            color: #28D1B4;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎯 New Application Received</h1>
          </div>
          <div class="content">
            <div class="greeting">
              Hi ${orgName},
            </div>
            <p>Great news! You've received a new application from a top sales representative.</p>
            
            <div class="opportunity">
              <h2>${opportunityTitle}</h2>
              <p><strong>Applicant:</strong> ${repName}</p>
              <div class="match-score">Match Score: ${matchScore}%</div>
            </div>

            ${coverMessage ? `
              <p><strong>Cover Message:</strong></p>
              <div class="cover-message">
                "${coverMessage}"
              </div>
            ` : ''}

            <p>Review their full profile and application details in your RepLink dashboard.</p>
            
            <center>
              <a href="${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/account" class="cta-button">
                View Application
              </a>
            </center>
          </div>
          <div class="footer">
            <p>
              This is an automated notification from <a href="${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}">RepLink</a>.
              <br>The premier platform connecting top sales reps with premier opportunities.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  if (!resend) {
    const warningMessage = '⚠️ WARNING: Resend API key not configured. Email notifications are disabled.';
    console.warn(warningMessage);
    console.warn('Would send application notification to:', orgEmail);
    console.warn('To enable email notifications, set RESEND_API_KEY environment variable.');
    console.warn('Get your API key from: https://resend.com/api-keys');
    return null;
  }

  try {
    const result = await resend.emails.send({
      from: 'RepLink <[email protected]>',
      to: orgEmail,
      subject: `New Application: ${repName} applied to ${opportunityTitle}`,
      html: htmlContent,
    });
    
    console.log('Application notification email sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send application notification email:', error);
    throw error;
  }
}

export async function sendStatusChangeNotification(data: StatusChangeNotificationData) {
  const { repEmail, repName, opportunityTitle, orgName, status } = data;

  const isAccepted = status === 'accepted';
  const statusEmoji = isAccepted ? '🎉' : '📋';
  const statusColor = isAccepted ? '#28D1B4' : '#FF5F1F';
  const statusText = isAccepted ? 'Accepted' : 'Declined';
  const message = isAccepted
    ? `Congratulations! ${orgName} has accepted your application for the ${opportunityTitle} position.`
    : `Thank you for your interest in the ${opportunityTitle} position at ${orgName}. After careful review, they have decided to move forward with other candidates at this time.`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1a1a1a;
            background-color: #f5f5f5;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, ${statusColor} 0%, ${isAccepted ? '#1fa896' : '#e64a19'} 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
          }
          .content {
            padding: 40px 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #1a1a1a;
          }
          .status-badge {
            display: inline-block;
            background-color: ${statusColor};
            color: #ffffff;
            padding: 10px 20px;
            border-radius: 6px;
            font-weight: 700;
            font-size: 16px;
            margin: 20px 0;
          }
          .opportunity-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 6px;
            margin: 20px 0;
            border-left: 4px solid ${statusColor};
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #28D1B4 0%, #1fa896 100%);
            color: #ffffff;
            padding: 14px 32px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
            text-align: center;
          }
          .footer {
            padding: 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
            border-top: 1px solid #e0e0e0;
          }
          .footer a {
            color: #28D1B4;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${statusEmoji} Application ${statusText}</h1>
          </div>
          <div class="content">
            <div class="greeting">
              Hi ${repName},
            </div>
            
            <center>
              <div class="status-badge">${statusText}</div>
            </center>

            <div class="opportunity-details">
              <p><strong>Position:</strong> ${opportunityTitle}</p>
              <p><strong>Organization:</strong> ${orgName}</p>
            </div>

            <p>${message}</p>

            ${isAccepted ? `
              <p>Next steps: The organization will reach out to you directly to discuss onboarding details and start dates. Keep an eye on your inbox!</p>
            ` : `
              <p>Don't let this slow you down! There are many other exciting opportunities waiting for you on RepLink. Keep applying and showcasing your skills.</p>
            `}
            
            <center>
              <a href="${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/opportunities" class="cta-button">
                ${isAccepted ? 'View My Applications' : 'Explore More Opportunities'}
              </a>
            </center>
          </div>
          <div class="footer">
            <p>
              This is an automated notification from <a href="${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}">RepLink</a>.
              <br>The premier platform connecting top sales reps with premier opportunities.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  if (!resend) {
    const warningMessage = '⚠️ WARNING: Resend API key not configured. Email notifications are disabled.';
    console.warn(warningMessage);
    console.warn('Would send status change notification to:', repEmail);
    console.warn('To enable email notifications, set RESEND_API_KEY environment variable.');
    console.warn('Get your API key from: https://resend.com/api-keys');
    return null;
  }

  try {
    const result = await resend.emails.send({
      from: 'RepLink <[email protected]>',
      to: repEmail,
      subject: `Application ${statusText}: ${opportunityTitle} at ${orgName}`,
      html: htmlContent,
    });
    
    console.log('Status change notification email sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send status change notification email:', error);
    throw error;
  }
}

interface PasswordResetData {
  userEmail: string;
  userName: string;
  resetToken: string;
}

export async function sendPasswordResetEmail(data: PasswordResetData) {
  const { userEmail, userName, resetToken } = data;
  const resetUrl = `${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/reset-password?token=${resetToken}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1a1a1a;
            background-color: #f5f5f5;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #FF5F1F 0%, #e64a19 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
          }
          .content {
            padding: 40px 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #1a1a1a;
          }
          .message {
            margin: 20px 0;
            color: #4a4a4a;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #FF5F1F 0%, #e64a19 100%);
            color: #ffffff;
            padding: 14px 32px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
            text-align: center;
          }
          .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
            color: #856404;
          }
          .footer {
            padding: 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
            border-top: 1px solid #e0e0e0;
          }
          .footer a {
            color: #FF5F1F;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Reset Your Password</h1>
          </div>
          <div class="content">
            <div class="greeting">
              Hi ${userName},
            </div>
            <p class="message">
              We received a request to reset your password for your RepLink account. Click the button below to create a new password.
            </p>
            
            <center>
              <a href="${resetUrl}" class="cta-button">
                Reset Password
              </a>
            </center>

            <div class="warning">
              <strong>⚠️ Security Notice:</strong> This link will expire in 1 hour. If you didn't request a password reset, please ignore this email or contact support if you have concerns.
            </div>

            <p class="message">
              If the button doesn't work, copy and paste this link into your browser:
            </p>
            <p style="word-break: break-all; color: #666; font-size: 12px;">
              ${resetUrl}
            </p>
          </div>
          <div class="footer">
            <p>
              This is an automated email from <a href="${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}">RepLink</a>.
                <br>The premier platform connecting top sales reps with premier opportunities.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  if (!resend) {
    console.warn('⚠️ WARNING: Resend API key not configured. Email notifications are disabled.');
    console.warn('Would send password reset email to:', userEmail);
    console.warn('Reset token:', resetToken);
    console.warn('To enable email notifications, set RESEND_API_KEY environment variable.');
    return null;
  }

  try {
    const result = await resend.emails.send({
      from: 'RepLink <[email protected]>',
      to: userEmail,
      subject: 'Reset Your RepLink Password',
      html: htmlContent,
    });
    
    console.log('Password reset email sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    throw error;
  }
}

interface EmailVerificationData {
  userEmail: string;
  userName: string;
  verificationToken: string;
}

export async function sendVerificationEmail(data: EmailVerificationData) {
  const { userEmail, userName, verificationToken } = data;
  const verifyUrl = `${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/verify-email?token=${verificationToken}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1a1a1a;
            background-color: #f5f5f5;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #28D1B4 0%, #1fa896 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
          }
          .content {
            padding: 40px 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #1a1a1a;
          }
          .message {
            margin: 20px 0;
            color: #4a4a4a;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #28D1B4 0%, #1fa896 100%);
            color: #ffffff;
            padding: 14px 32px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
            text-align: center;
          }
          .footer {
            padding: 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
            border-top: 1px solid #e0e0e0;
          }
          .footer a {
            color: #28D1B4;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Verify Your Email</h1>
          </div>
          <div class="content">
            <div class="greeting">
              Hi ${userName},
            </div>
            <p class="message">
              Welcome to RepLink! Please verify your email address to complete your registration and unlock all features.
            </p>
            
            <center>
              <a href="${verifyUrl}" class="cta-button">
                Verify Email Address
              </a>
            </center>

            <p class="message">
              If the button doesn't work, copy and paste this link into your browser:
            </p>
            <p style="word-break: break-all; color: #666; font-size: 12px;">
              ${verifyUrl}
            </p>

            <p class="message" style="margin-top: 30px; font-size: 14px; color: #666;">
              This link will expire in 24 hours. If you didn't create a RepLink account, you can safely ignore this email.
            </p>
          </div>
          <div class="footer">
            <p>
              This is an automated email from <a href="${process.env.APP_URL || process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}">RepLink</a>.
                <br>The premier platform connecting top sales reps with premier opportunities.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  if (!resend) {
    console.warn('⚠️ WARNING: Resend API key not configured. Email notifications are disabled.');
    console.warn('Would send verification email to:', userEmail);
    console.warn('Verification token:', verificationToken);
    console.warn('To enable email notifications, set RESEND_API_KEY environment variable.');
    return null;
  }

  try {
    const result = await resend.emails.send({
      from: 'RepLink <[email protected]>',
      to: userEmail,
      subject: 'Verify Your RepLink Email Address',
      html: htmlContent,
    });
    
    console.log('Verification email sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send verification email:', error);
    throw error;
  }
}
