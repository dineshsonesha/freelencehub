const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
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
    const transporter = this.getTransporter();
    if (!transporter) {
      return { skipped: true, reason: 'Email provider not configured' };
    }

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
    });

    return { sent: true };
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
