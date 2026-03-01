const twilio = require('twilio');

class OtpService {
  _buildTwilioError(error) {
    const code = Number(error?.code);
    const rawMessage = String(error?.message || 'Twilio OTP operation failed').toLowerCase();

    const isUnverifiedTrialNumber =
      code === 21608 ||
      rawMessage.includes('trial accounts cannot send messages to unverified numbers') ||
      rawMessage.includes('not yet verified for this account') ||
      rawMessage.includes('phone-numbers/verified');

    if (isUnverifiedTrialNumber) {
      return new Error(
        'The phone number is unverified. Trial accounts cannot send messages to unverified numbers; verify it at twilio.com/user/account/phone-numbers/verified'
      );
    }

    return new Error(error?.message || 'Twilio OTP operation failed');
  }

  _toE164(raw) {
    const s = String(raw).trim();
    if (s.startsWith('+')) return s;
    const digits = s.replace(/\D/g, '');
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
    if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
    return `+${digits}`;
  }

  _client() {
    return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }

  async sendPhoneOtp({ phone }) {
    const to = this._toE164(phone);
    try {
      await this._client().verify.v2
        .services(process.env.TWILIO_VERIFY_SID)
        .verifications.create({ to, channel: 'sms' });
    } catch (error) {
      throw this._buildTwilioError(error);
    }
    return { sent: true };
  }

  async checkPhoneOtp({ phone, otp }) {
    const to = this._toE164(phone);
    let check;
    try {
      check = await this._client().verify.v2
        .services(process.env.TWILIO_VERIFY_SID)
        .verificationChecks.create({ to, code: String(otp) });
    } catch (error) {
      throw this._buildTwilioError(error);
    }
    return check.status === 'approved';
  }
}

module.exports = new OtpService();
