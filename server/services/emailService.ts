import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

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
              <a href="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/account" class="cta-button">
                View Application
              </a>
            </center>
          </div>
          <div class="footer">
            <p>
              This is an automated notification from <a href="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}">RepLink</a>.
              <br>The premier platform connecting top sales reps with premier opportunities.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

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
              <a href="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/opportunities" class="cta-button">
                ${isAccepted ? 'View My Applications' : 'Explore More Opportunities'}
              </a>
            </center>
          </div>
          <div class="footer">
            <p>
              This is an automated notification from <a href="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}">RepLink</a>.
              <br>The premier platform connecting top sales reps with premier opportunities.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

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
