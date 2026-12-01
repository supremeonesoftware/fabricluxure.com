const ConnectDB = require("../../config/db");
const smsService = require("../../services/sms.service");

/**
 * Admin view of the SMS settings. The botsyncwa API key is never sent back in full.
 */
const buildView = async () => {
  const db = (await smsService.getSmsSettings()) || {};
  const bs = await smsService.getBotsyncSettings();
  return {
    provider: "botsyncwa",
    configured: smsService.botsyncReady(bs),
    apiKeyMasked: smsService.maskKey(bs.apiKey),
    hasApiKey: !!bs.apiKey,
    dltTemplateId: bs.dltTemplateId,
    message: bs.message,
    header: bs.header,
    principalEntityId: bs.principalEntityId,
    telemarketerId: bs.telemarketerId,
    sendMode: smsService.botsyncDirect(bs) ? "direct" : "template",
    baseUrl: bs.baseUrl,
    defaultBaseUrl: smsService.DEFAULT_BOTSYNC_BASE,
    isEnabled: db.is_enabled === 1,
    updatedAt: bs.updatedAt,
  };
};

/**
 * Admin: get SMS settings
 */
const getSmsSettings = async (req, res) => {
  try {
    return res.status(200).json({ success: true, data: await buildView() });
  } catch (error) {
    console.error("❌ Get SMS Settings Error:", error);
    return res.status(500).json({ success: false, error: "Failed to load SMS settings." });
  }
};

/**
 * Admin: save botsyncwa settings and the mobile OTP on/off switch. A blank apiKey keeps the saved one.
 */
const updateSmsSettings = async (req, res) => {
  try {
    const { apiKey, baseUrl, dltTemplateId, message, header, principalEntityId, telemarketerId, isEnabled } = req.body || {};
    const adminId = (req.admin && req.admin.adminId) || (req.user && req.user.adminId) || null;
    const str = (v) => (typeof v === "string" ? v.trim() : "");

    if (str(baseUrl) && !/^https:\/\/[^\s/]+(\/\S*)?$/i.test(str(baseUrl))) {
      return res.status(400).json({ success: false, error: `API URL must be a full https:// address, e.g. ${smsService.DEFAULT_BOTSYNC_BASE}` });
    }
    if (str(header) && !/^[A-Za-z]{6}$/.test(str(header))) {
      return res.status(400).json({ success: false, error: "Sender header must be exactly 6 letters (your DLT-approved header)." });
    }

    const current = await smsService.getBotsyncSettings();
    const hasKey = !!(str(apiKey) || current.apiKey);
    const anyBotsync = !!(str(apiKey) || str(dltTemplateId) || str(message));
    if (anyBotsync) {
      if (!hasKey) return res.status(400).json({ success: false, error: "botsyncwa API key is required." });
      if (!str(dltTemplateId)) return res.status(400).json({ success: false, error: "DLT template (content) ID is required." });
      if (!str(message)) return res.status(400).json({ success: false, error: "Message text is required — the DLT-approved OTP text." });
      // Any DLT variable works ({#var#}, {#cbn#}, …) — the one in the approved template.
      if (!/\{#[a-z0-9_]+#\}|\{otp\}/i.test(str(message))) {
        return res.status(400).json({
          success: false,
          error: "Put the template's DLT variable (e.g. {#var#} or {#cbn#}) in the message text where the OTP code goes.",
        });
      }
    }

    const willBeReady = anyBotsync && hasKey;
    if (isEnabled && !willBeReady) {
      return res.status(400).json({ success: false, error: "Fill in the botsyncwa settings to turn on mobile OTP login." });
    }

    await smsService.saveBotsyncSettings({ apiKey, baseUrl, dltTemplateId, message, header, principalEntityId, telemarketerId }, adminId);
    await ConnectDB.execute("INSERT IGNORE INTO sms_settings (id) VALUES (1)");
    await ConnectDB.execute("UPDATE sms_settings SET is_enabled = ?, updated_by = ? WHERE id = 1", [isEnabled ? 1 : 0, adminId]);

    console.log(`📱 SMS settings updated by admin ${adminId} (enabled: ${!!isEnabled}, botsyncwa ready: ${willBeReady})`);
    return res.status(200).json({ success: true, message: "SMS settings saved successfully.", data: await buildView() });
  } catch (error) {
    console.error("❌ Update SMS Settings Error:", error);
    return res.status(500).json({ success: false, error: "Failed to save SMS settings." });
  }
};

/**
 * Admin: send a test OTP through botsyncwa using the saved settings
 */
const sendTestSms = async (req, res) => {
  try {
    const mobile = String(req.body.mobile || "").trim();
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({ success: false, error: "Enter a valid 10-digit mobile number." });
    }
    if (process.env.SMS_DEV_MODE === "true") {
      console.log(`📱 [SMS DEV MODE] Test OTP for ${mobile}: 123456`);
      return res.status(200).json({ success: true, message: "SMS dev mode: the test code was printed to the server log, not sent." });
    }
    const result = await smsService.sendBotsyncTest(mobile, "123456");
    const state = result?.data?.state ? ` (${result.data.state})` : "";
    return res.status(200).json({
      success: true,
      message: `botsyncwa accepted the test SMS to +91 ${mobile}${state}, code 123456. If it doesn't arrive within a minute, check the sender header and DLT template.`,
    });
  } catch (error) {
    console.error("❌ Test SMS Error:", error.message);
    return res.status(400).json({ success: false, error: `botsyncwa did not send the SMS: ${error.message}` });
  }
};

/**
 * Public: is mobile OTP login available?
 */
const getSmsLoginStatus = async (req, res) => {
  try {
    return res.status(200).json({ success: true, enabled: await smsService.isSmsLoginEnabled() });
  } catch (error) {
    return res.status(200).json({ success: true, enabled: false });
  }
};

module.exports = { getSmsSettings, updateSmsSettings, sendTestSms, getSmsLoginStatus };
