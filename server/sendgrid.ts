// SendGrid email service integration - from SendGrid blueprint
import { MailService } from '@sendgrid/mail';

let mailService: MailService | null = null;

if (process.env.SENDGRID_API_KEY) {
  mailService = new MailService();
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
} else {
  console.warn('SENDGRID_API_KEY not provided - password reset emails will be disabled');
}

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!mailService) {
    console.warn('SendGrid not configured - email sending disabled');
    return false;
  }
  
  try {
    await mailService.send({
      to: params.to,
      from: params.from,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

export async function sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
  if (!mailService) {
    console.warn('SendGrid not configured - password reset email not sent');
    return false;
  }
  
  const baseUrl = process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000';
  const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password - Materialized</title>
        <style>
            body {
                font-family: 'Arial', sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .container {
                background-color: white;
                border-radius: 8px;
                padding: 40px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .logo {
                text-align: center;
                margin-bottom: 30px;
            }
            .logo h1 {
                color: #404040;
                font-size: 24px;
                font-weight: bold;
                margin: 0;
            }
            .title {
                font-size: 24px;
                font-weight: bold;
                color: #404040;
                text-align: center;
                margin-bottom: 20px;
            }
            .content {
                font-size: 16px;
                line-height: 1.8;
                margin-bottom: 30px;
            }
            .reset-button {
                display: inline-block;
                background: linear-gradient(145deg, #404040, #303030);
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
                text-align: center;
                margin: 20px 0;
                box-shadow: 0 4px 8px rgba(64,64,64,0.3);
            }
            .reset-button:hover {
                background: linear-gradient(145deg, #303030, #404040);
            }
            .button-container {
                text-align: center;
                margin: 30px 0;
            }
            .footer {
                font-size: 14px;
                color: #666;
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #eee;
            }
            .warning {
                background-color: #fff3cd;
                border-left: 4px solid #ffc107;
                padding: 15px;
                margin: 20px 0;
                border-radius: 4px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="logo">
                <h1>Materialized</h1>
            </div>
            
            <div class="title">Reset Your Password</div>
            
            <div class="content">
                <p>Hello,</p>
                <p>You recently requested to reset your password for your Materialized account. Click the button below to reset it:</p>
            </div>
            
            <div class="button-container">
                <a href="${resetUrl}" class="reset-button">Reset My Password</a>
            </div>
            
            <div class="warning">
                <strong>Security Notice:</strong> This link will expire in 1 hour for your security. If you didn't request this password reset, you can safely ignore this email.
            </div>
            
            <div class="content">
                <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
                <p style="word-break: break-all; color: #404040;">${resetUrl}</p>
            </div>
            
            <div class="footer">
                <p>© 2025 Materialized. All rights reserved.</p>
                <p>This email was sent to ${email}. If you have any questions, please contact our support team.</p>
            </div>
        </div>
    </body>
    </html>
  `;

  const textContent = `
    Reset Your Password - Materialized

    Hello,

    You recently requested to reset your password for your Materialized account.
    
    To reset your password, visit this link: ${resetUrl}
    
    This link will expire in 1 hour for your security.
    
    If you didn't request this password reset, you can safely ignore this email.
    
    © 2025 Materialized. All rights reserved.
  `;

  return await sendEmail({
    to: email,
    from: 'noreply@materialized.app', // You should use a verified sender domain
    subject: 'Reset Your Password - Materialized',
    text: textContent,
    html: htmlContent,
  });
}