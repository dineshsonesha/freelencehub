const nodemailer = require('nodemailer');
const SibApiV3Sdk = require('sib-api-v3-sdk');

class EmailService {
  constructor() {
    this.transporter = null;
    this.brevoApi = null;
  }

  getBrevoApi() {
    if (this.brevoApi) return this.brevoApi;

    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) return null;

    const client = SibApiV3Sdk.ApiClient.instance;
    client.authentications['api-key'].apiKey = apiKey;
    this.brevoApi = new SibApiV3Sdk.TransactionalEmailsApi();
    return this.brevoApi;
  }

  getTransporter() {
    if (this.transporter) return this.transporter;

    const host = process.env.EMAIL_HOST;
    const port = Number(process.env.EMAIL_PORT || 587);
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!host || !user || !pass) {
      return null;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    return this.transporter;
  }

  async sendMail({ to, subject, html }) {
    const recipient = String(to || '').trim().toLowerCase();
    if (!recipient) {
      throw new Error('Recipient email is required');
    }

    const brevoApi = this.getBrevoApi();
    const senderEmail = process.env.EMAIL_FROM || process.env.BREVO_SENDER_EMAIL;
    const senderName = process.env.BREVO_SENDER_NAME || 'FreelanceHub';

    if (brevoApi && senderEmail) {
      try {
        await brevoApi.sendTransacEmail({
          sender: { email: senderEmail, name: senderName },
          to: [{ email: recipient }],
          subject,
          htmlContent: html,
        });
        return { sent: true, provider: 'brevo' };
      } catch (error) {
        const transporter = this.getTransporter();
        if (!transporter) {
          const raw = String(error?.message || error?.response?.text || '').toLowerCase();
          if (raw.includes('sender') || raw.includes('from')) {
            throw new Error('Brevo rejected sender email. Verify BREVO_SENDER_EMAIL in Brevo sender settings and use a validated sender.');
          }
          if (raw.includes('unauthorized') || raw.includes('api key')) {
            throw new Error('Brevo API key is invalid or unauthorized. Please verify BREVO_API_KEY.');
          }
          if (raw.includes('recipient')) {
            throw new Error('Brevo rejected recipient email. Check email format and Brevo account restrictions.');
          }
          throw new Error('Failed to send email via Brevo. Please verify Brevo sender/domain and API permissions.');
        }
      }
    }

    const transporter = this.getTransporter();
    if (!transporter) {
      return { skipped: true, reason: 'Email provider not configured' };
    }

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: recipient,
      subject,
      html,
    });

    return { sent: true };
  }

  async sendVerificationEmail(email, { name, verificationUrl }) {
    return this.sendMail({
      to: email,
      subject: 'Verify your WorkSphere email address',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;">
          <div style="text-align:center;margin-bottom:28px;">
            <div style="display:inline-block;background:#4f46e5;border-radius:12px;padding:10px 18px;">
              <span style="color:#fff;font-size:20px;font-weight:700;letter-spacing:0.5px;">WorkSphere</span>
            </div>
          </div>
          <h2 style="color:#1e293b;font-size:22px;margin-bottom:8px;">Verify your email address</h2>
          <p style="color:#475569;font-size:15px;line-height:1.6;margin-bottom:28px;">
            Hi ${name || 'there'}, click the button below to verify your email and activate your account.
            This link expires in <strong>24 hours</strong>.
          </p>
          <div style="text-align:center;margin-bottom:28px;">
            <a href="${verificationUrl}"
               style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;
                      font-size:15px;font-weight:600;padding:13px 32px;border-radius:8px;">
              Verify Email Address
            </a>
          </div>
          <p style="color:#94a3b8;font-size:13px;">
            If you didn&apos;t create a WorkSphere account, you can safely ignore this email.
          </p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;">
          <p style="color:#cbd5e1;font-size:12px;text-align:center;">
            Or copy this link: <a href="${verificationUrl}" style="color:#818cf8;">${verificationUrl}</a>
          </p>
        </div>
      `,
    });
  }

  async sendEmailOtp(email, { name, otp, expiresInMinutes = 10 }) {
    const safeOtp = String(otp || '').replace(/[^0-9]/g, '').slice(0, 6);
    return this.sendMail({
      to: email,
      subject: 'Your FreelanceHub verification code',
      html: `
        <div style="margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f8fafc;padding:28px 12px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
                  <tr>
                    <td align="center" style="padding:24px 20px 18px 20px;">
                      <div style="display:inline-block;background:#4f46e5;border-radius:12px;padding:10px 18px;">
                        <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.3px;">FreelanceHub</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:0 28px 24px 28px;text-align:center;">
                      <h2 style="margin:0;color:#1e293b;font-size:30px;line-height:1.2;font-weight:700;">Verify your email address</h2>
                      <p style="margin:14px 0 0 0;color:#475569;font-size:17px;line-height:1.6;">
                        Hi ${name || 'there'}, use this 6-digit code to verify your account.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding:0 24px 20px 24px;">
                      <div style="display:inline-block;background:#eef2ff;border:1px solid #c7d2fe;border-radius:14px;padding:16px 22px;color:#312e81;font-size:48px;line-height:1;font-weight:700;letter-spacing:8px;">
                        ${safeOtp}
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:0 28px 24px 28px;text-align:center;">
                      <p style="margin:0;color:#334155;font-size:16px;line-height:1.6;">
                        This code expires in <strong>${expiresInMinutes} minutes</strong>.
                      </p>
                      <p style="margin:10px 0 0 0;color:#64748b;font-size:14px;line-height:1.6;">
                        For your security, never share this code with anyone.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-top:1px solid #e2e8f0;padding:16px 28px 22px 28px;text-align:center;">
                      <p style="margin:0;color:#94a3b8;font-size:13px;line-height:1.6;">
                        If you did not request this, you can safely ignore this email.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </div>
      `,
    });
  }

  async sendWelcomeEmail(email, name) {
    return this.sendMail({
      to: email,
      subject: 'Welcome to FreelanceHub',
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5">
          <h2>Welcome, ${name || 'there'} 👋</h2>
          <p>Your FreelanceHub account is ready.</p>
          <p>You can now post jobs, build projects, and collaborate securely with admin-mediated escrow.</p>
        </div>
      `,
    });
  }

  async sendOrderConfirmationEmail(email, payload = {}) {
    const { buyerName, projectTitle, amount } = payload;
    return this.sendMail({
      to: email,
      subject: `Order Confirmation: ${projectTitle || 'Marketplace Project'}`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5">
          <h2>Order confirmed ✅</h2>
          <p>Hi ${buyerName || 'there'}, your purchase has been placed successfully.</p>
          <p><b>Project:</b> ${projectTitle || '-'}</p>
          <p><b>Amount:</b> ₹${Number(amount || 0).toLocaleString()}</p>
          <p>Admin will coordinate delivery and payment release.</p>
        </div>
      `,
    });
  }

  async sendPaymentReleasedEmail(email, payload = {}) {
    const { recipientName, projectTitle, amount } = payload;
    return this.sendMail({
      to: email,
      subject: `Payment Released: ${projectTitle || 'Project'}`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5">
          <h2>Payment released 💸</h2>
          <p>Hi ${recipientName || 'there'}, payment has been released by admin.</p>
          <p><b>Project:</b> ${projectTitle || '-'}</p>
          <p><b>Amount:</b> ₹${Number(amount || 0).toLocaleString()}</p>
        </div>
      `,
    });
  }
}

module.exports = new EmailService();