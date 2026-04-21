const crypto = require('crypto');

class OtpService {
  generateOtp() {
    return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  }

  hashOtp(otp) {
    return crypto.createHash('sha256').update(String(otp)).digest('hex');
  }

  getOtpExpiry() {
    const rawTtlMinutes = Number(process.env.EMAIL_OTP_TTL_MINUTES || 5);
    const ttlMinutes = Number.isFinite(rawTtlMinutes)
      ? Math.min(5, Math.max(2, rawTtlMinutes))
      : 5;
    return new Date(Date.now() + ttlMinutes * 60 * 1000);
  }

  getOtpTtlMinutes() {
    const rawTtlMinutes = Number(process.env.EMAIL_OTP_TTL_MINUTES || 5);
    if (!Number.isFinite(rawTtlMinutes)) return 5;
    return Math.min(5, Math.max(2, rawTtlMinutes));
  }

  getMaxAttempts() {
    const rawMaxAttempts = Number(process.env.EMAIL_OTP_MAX_ATTEMPTS || 5);
    if (!Number.isFinite(rawMaxAttempts)) return 5;
    return Math.min(10, Math.max(1, Math.floor(rawMaxAttempts)));
  }

  verifyStoredOtp({ otp, storedHash, expiresAt }) {
    if (!otp) return false;

    if (!storedHash || !expiresAt) return false;
    if (new Date(expiresAt).getTime() <= Date.now()) return false;

    const incomingHash = this.hashOtp(otp);
    return storedHash === incomingHash;
  }
}

module.exports = new OtpService();