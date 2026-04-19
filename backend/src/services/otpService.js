const crypto = require('crypto');

class OtpService {
  generateOtp() {
    return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  }

  hashOtp(otp) {
    return crypto.createHash('sha256').update(String(otp)).digest('hex');
  }

  getOtpExpiry() {
    const ttlMinutes = Number(process.env.EMAIL_OTP_TTL_MINUTES || 10);
    return new Date(Date.now() + ttlMinutes * 60 * 1000);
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