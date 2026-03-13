const twilio = require('twilio');

class OtpService {
  _isBypassEnabled() {
    return process.env.NODE_ENV !== 'production' && String(process.env.OTP_BYPASS || '').toLowerCase() === 'true';
  }

  _bypassCode() {
    return String(process.env.OTP_BYPASS_CODE || '123456');
  }

  _getTwilioConfig() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifySid = process.env.TWILIO_VERIFY_SID || process.env.TWILIO_VERIFY_SERVICE_SID;

    const missing = [];
    if (!accountSid) missing.push('TWILIO_ACCOUNT_SID');
    if (!authToken) missing.push('TWILIO_AUTH_TOKEN');

    if (missing.length) {
      throw new Error(`OTP service is not configured. Missing: ${missing.join(', ')}`);
    }

    return { accountSid, authToken, verifySid };
  }

  async _resolveVerifySid(client) {
    const { verifySid } = this._getTwilioConfig();
    if (verifySid) return verifySid;

    try {
      const existing = await client.verify.v2.services.list({ limit: 1 });
      if (existing?.length && existing[0]?.sid) {
        return existing[0].sid;
      }

      const created = await client.verify.v2.services.create({
        friendlyName: process.env.TWILIO_VERIFY_FRIENDLY_NAME || 'FreelanceHub Verify',
      });
      if (created?.sid) return created.sid;
    } catch (error) {
      throw this._buildTwilioError(error);
    }

    throw new Error('OTP service is not configured. Missing: TWILIO_VERIFY_SID');
  }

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
        'The phone number is unverified. Trial accounts cannot send messages to unverified numbers; verify it at https://twilio.com/user/account/phone-numbers/verified'
      );
    }

    return new Error(error?.message || 'Twilio OTP operation failed');
  }

  normalizePhone(raw) {
    const source = String(raw || '').trim();
    const digits = source.replace(/\D/g, '');

    if (!digits) {
      throw new Error('Phone number is required');
    }

    if (digits.length === 10) {
      return `+91${digits}`;
    }

    if (digits.length === 11 && digits.startsWith('0')) {
      return `+91${digits.slice(1)}`;
    }

    if (digits.length === 12 && digits.startsWith('91')) {
      return `+${digits}`;
    }

    if (source.startsWith('+') && digits.length >= 10 && digits.length <= 15) {
      return `+${digits}`;
    }

    throw new Error('Enter a valid mobile number with or without country code');
  }

  _client() {
    const { accountSid, authToken } = this._getTwilioConfig();
    return twilio(accountSid, authToken);
  }

  async sendPhoneOtp({ phone }) {
    const to = this.normalizePhone(phone);
    if (this._isBypassEnabled()) {
      return { sent: true, bypass: true, to };
    }

    const client = this._client();
    const verifySid = await this._resolveVerifySid(client);
    try {
      await client.verify.v2
        .services(verifySid)
        .verifications.create({ to, channel: 'sms' });
    } catch (error) {
      throw this._buildTwilioError(error);
    }
    return { sent: true };
  }

  async checkPhoneOtp({ phone, otp }) {
    const to = this.normalizePhone(phone);
    if (this._isBypassEnabled()) {
      return String(otp) === this._bypassCode();
    }

    const client = this._client();
    const verifySid = await this._resolveVerifySid(client);
    let check;
    try {
      check = await client.verify.v2
        .services(verifySid)
        .verificationChecks.create({ to, code: String(otp) });
    } catch (error) {
      throw this._buildTwilioError(error);
    }
    return check.status === 'approved';
  }
}

module.exports = new OtpService();
