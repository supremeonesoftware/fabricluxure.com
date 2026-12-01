const axios = require("axios");
const ConnectDB = require("../config/db");

/**
 * Mobile OTP SMS delivery through botsyncwa (sms.botsyncwa.com), set up in
 * Admin → Settings → SMS. botsyncwa is the only SMS provider.
 *
 * The on/off switch for mobile OTP login is sms_settings.is_enabled.
 * SMS_DEV_MODE=true (env) skips sending and prints the OTP to the server log — local testing only.
 */

// The address that delivers for this botsyncwa account. An admin can change it in SMS settings.
const DEFAULT_BOTSYNC_BASE = "https://smsapi.1automations.com/api/v1";
// The address printed in the botsyncwa docs only serves their web panel (POST answers 405),
// so it is treated as "use the default".
const PANEL_HOSTS = ["smsapi.botsyncwa.com", "sms.botsyncwa.com"];

// Where the code goes in the DLT message text: any DLT variable ({#var#}, {#cbn#}, …) or {otp}.
const OTP_PLACEHOLDER = /\{#[a-z0-9_]+#\}|\{otp\}/gi;

const isDevMode = () => process.env.SMS_DEV_MODE === "true";

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

/**
 * Row from sms_settings (holds the mobile OTP on/off switch).
 */
const getSmsSettings = async () => {
  const [rows] = await ConnectDB.execute("SELECT * FROM sms_settings WHERE id = 1");
  return rows[0] || null;
};

let botsyncTableReady = null;
const ensureBotsyncTable = () => {
  if (!botsyncTableReady) {
    botsyncTableReady = (async () => {
      await ConnectDB.query(`
        CREATE TABLE IF NOT EXISTS sms_botsync_settings (
          id INT PRIMARY KEY,
          api_key VARCHAR(255) DEFAULT NULL,
          base_url VARCHAR(255) DEFAULT NULL,
          dlt_template_id VARCHAR(50) DEFAULT NULL,
          message TEXT DEFAULT NULL,
          sender_id VARCHAR(20) DEFAULT NULL,
          pe_id VARCHAR(50) DEFAULT NULL,
          tm_id VARCHAR(50) DEFAULT NULL,
          updated_by INT DEFAULT NULL,
          updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await ConnectDB.query("INSERT IGNORE INTO sms_botsync_settings (id) VALUES (1)");
    })().catch((error) => {
      botsyncTableReady = null;
      throw error;
    });
  }
  return botsyncTableReady;
};

/**
 * botsyncwa settings saved from the admin panel.
 */
const getBotsyncSettings = async () => {
  await ensureBotsyncTable();
  const [rows] = await ConnectDB.execute("SELECT * FROM sms_botsync_settings WHERE id = 1");
  const r = rows[0] || {};
  return {
    apiKey: r.api_key || "",
    baseUrl: r.base_url || "",
    dltTemplateId: r.dlt_template_id || "",
    message: r.message || "",
    header: r.sender_id || "",
    principalEntityId: r.pe_id || "",
    telemarketerId: r.tm_id || "",
    updatedAt: r.updated_at || null,
  };
};

const isPanelUrl = (url) => {
  try {
    return PANEL_HOSTS.includes(new URL(url).hostname.toLowerCase());
  } catch {
    return false;
  }
};

const saveBotsyncSettings = async ({ apiKey, baseUrl, dltTemplateId, message, header, principalEntityId, telemarketerId }, adminId) => {
  await ensureBotsyncTable();
  const current = await getBotsyncSettings();
  // An empty key field in the form means "keep the saved key".
  const newKey = typeof apiKey === "string" && apiKey.trim() ? apiKey.trim() : current.apiKey || null;
  const clean = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const url = clean(baseUrl);
  await ConnectDB.execute(
    `UPDATE sms_botsync_settings
        SET api_key = ?, base_url = ?, dlt_template_id = ?, message = ?, sender_id = ?, pe_id = ?, tm_id = ?, updated_by = ?
      WHERE id = 1`,
    [
      newKey,
      url && !isPanelUrl(url) ? url : null,
      clean(dltTemplateId),
      clean(message),
      clean(header) ? clean(header).toUpperCase() : null,
      clean(principalEntityId),
      clean(telemarketerId),
      adminId || null,
    ]
  );
};

const botsyncReady = (s) => Boolean(s.apiKey && s.dltTemplateId && s.message);
// Direct send needs header + PE id + telemarketer id; otherwise the template
// registered in the botsyncwa panel supplies them.
const botsyncDirect = (s) => Boolean(s.header && s.principalEntityId && s.telemarketerId);
const botsyncBase = (s) => (s.baseUrl && !isPanelUrl(s.baseUrl) ? s.baseUrl : DEFAULT_BOTSYNC_BASE).replace(/\/+$/, "");

const maskKey = (key) => (key ? `${"•".repeat(Math.max(0, key.length - 4))}${key.slice(-4)}` : "");

/* ------------------------------------------------------------------ */
/* Sending                                                             */
/* ------------------------------------------------------------------ */

const fillMessage = (text, otp) => String(text).replace(OTP_PLACEHOLDER, otp);

/**
 * Send through botsyncwa. `to` is digits with country code, e.g. 919876543210.
 */
const sendBotsync = async (s, to, otp) => {
  const text = fillMessage(s.message, otp);
  // The API validates `apikey` in the body as well as the X-API-Key header.
  const body = botsyncDirect(s)
    ? {
        apikey: s.apiKey,
        to,
        from: s.header,
        text,
        // botsyncwa requires this as a string ("true"/"false"), not a boolean.
        unicode: "false",
        dltContentId: s.dltTemplateId,
        dltTelemarketerId: s.telemarketerId,
        dltPrincipalEntityId: s.principalEntityId,
      }
    : { apikey: s.apiKey, to, message: text, templateId: s.dltTemplateId };
  const { data } = await axios.post(`${botsyncBase(s)}/send`, body, {
    headers: { "X-API-Key": s.apiKey, "Content-Type": "application/json" },
    timeout: 20000,
  });
  // A wrong address can answer 200 with the provider's web panel (HTML).
  if (!data || typeof data !== "object") {
    throw new Error(`${botsyncBase(s)} answered with a web page, not the SMS API. Check the API URL in SMS settings.`);
  }
  console.log(`📱 [SMS] botsyncwa response for ******${to.slice(-4)}:`, JSON.stringify(data));
  if (data.success !== true) {
    const err = new Error(data.message || "botsyncwa rejected the request");
    err.response = { status: 200, data };
    throw err;
  }
  return data;
};

/**
 * Readable failure reason for the admin and the log; the API key is masked
 * in case the provider echoes it back.
 */
const botsyncFailureDetail = (e, s) => {
  const body = e.response?.data;
  let detail;
  if (typeof body === "string" && /^\s*</.test(body)) {
    detail = `HTTP ${e.response.status} from ${botsyncBase(s)}/send — that address is not the SMS API. Check the API URL in SMS settings.`;
  } else if (body && typeof body === "object") {
    const { success, message, ...rest } = body; // eslint-disable-line no-unused-vars
    detail = `${message || e.message}${Object.keys(rest).length ? ` ${JSON.stringify(rest)}` : ""}`;
  } else {
    detail = String(body || e.message);
  }
  return s.apiKey ? detail.split(s.apiKey).join(maskKey(s.apiKey)) : detail;
};

/**
 * Whether customers should see the "Mobile OTP" option.
 */
const isSmsLoginEnabled = async () => {
  if (isDevMode()) return true;
  const db = (await getSmsSettings()) || {};
  return db.is_enabled === 1 && botsyncReady(await getBotsyncSettings());
};

/**
 * Send a 10-digit Indian `mobile` its OTP through botsyncwa.
 */
const sendOtpSms = async (mobile, otp, { ignoreEnabled = false } = {}) => {
  if (isDevMode()) {
    console.log(`📱 [SMS DEV MODE] OTP for ${mobile}: ${otp}`);
    return;
  }
  if (!ignoreEnabled && !(await isSmsLoginEnabled())) {
    throw new Error("SMS login is disabled in admin settings.");
  }
  const bs = await getBotsyncSettings();
  if (!botsyncReady(bs)) throw new Error("botsyncwa SMS is not set up.");
  try {
    await sendBotsync(bs, `91${mobile}`, otp);
    console.log(`📱 OTP SMS sent to ******${mobile.slice(-4)} via botsyncwa`);
  } catch (e) {
    const detail = botsyncFailureDetail(e, bs);
    console.error("❌ [SMS] botsyncwa send failed:", JSON.stringify(detail));
    throw new Error(`botsyncwa: ${detail}`);
  }
};

/**
 * Admin "Send test": returns the provider reply; throws an Error whose message is the readable reason.
 */
const sendBotsyncTest = async (mobile, otp) => {
  const bs = await getBotsyncSettings();
  if (!botsyncReady(bs)) {
    throw new Error("Save the botsyncwa API key, DLT template ID and message text first.");
  }
  try {
    return await sendBotsync(bs, `91${mobile}`, otp);
  } catch (e) {
    throw new Error(botsyncFailureDetail(e, bs));
  }
};

module.exports = {
  getSmsSettings,
  getBotsyncSettings,
  saveBotsyncSettings,
  botsyncReady,
  botsyncDirect,
  maskKey,
  sendOtpSms,
  sendBotsyncTest,
  isSmsLoginEnabled,
  DEFAULT_BOTSYNC_BASE,
};
