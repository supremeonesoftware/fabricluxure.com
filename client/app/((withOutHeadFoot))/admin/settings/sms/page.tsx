"use client";

import React, { useState, useEffect } from "react";
import { Save, Loader2, MessageSquare, Send, Eye, EyeOff } from "lucide-react";
import { showAlert } from "../../../../../utils/modalUtils";

const inputClass =
  "w-full bg-[#0A1128] border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] transition-all";
const labelClass = "text-xs uppercase tracking-widest text-[#D4AF37]";
const hintClass = "text-xs text-Pinball/50";

/**
 * botsyncwa (sms.botsyncwa.com) settings for the customers' mobile OTP login and sign-up.
 * The API key is stored on the server and only shown masked.
 */
export default function SmsSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [configured, setConfigured] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [apiKeyMasked, setApiKeyMasked] = useState("");
  const [dltTemplateId, setDltTemplateId] = useState("");
  const [message, setMessage] = useState("");
  const [header, setHeader] = useState("");
  const [principalEntityId, setPrincipalEntityId] = useState("");
  const [telemarketerId, setTelemarketerId] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [defaultBaseUrl, setDefaultBaseUrl] = useState("");
  const [isEnabled, setIsEnabled] = useState(false);
  const [testMobile, setTestMobile] = useState("");

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
  });

  const applyView = (v: any) => {
    setConfigured(Boolean(v?.configured));
    setApiKey("");
    setApiKeyMasked(v?.apiKeyMasked || "");
    setDltTemplateId(v?.dltTemplateId || "");
    setMessage(v?.message || "");
    setHeader(v?.header || "");
    setPrincipalEntityId(v?.principalEntityId || "");
    setTelemarketerId(v?.telemarketerId || "");
    setBaseUrl(v?.baseUrl || "");
    setDefaultBaseUrl(v?.defaultBaseUrl || "");
    setIsEnabled(Boolean(v?.isEnabled));
  };

  useEffect(() => {
    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/admin/sms-settings`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      applyView(data.data);
    } catch (err: any) {
      showAlert("error", "Error", err.message || "Failed to load SMS settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch(`${API_URL}/api/admin/sms-settings`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ apiKey, dltTemplateId, message, header, principalEntityId, telemarketerId, baseUrl, isEnabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      applyView(data.data);
      showAlert("success", "Saved", "SMS settings saved. Use Send Test below to confirm delivery.");
    } catch (err: any) {
      showAlert("error", "Error", err.message || "Unable to save SMS settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    try {
      setTesting(true);
      const res = await fetch(`${API_URL}/api/admin/sms-settings/test`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ mobile: testMobile }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showAlert("success", "Test SMS Sent", data.message);
    } catch (err: any) {
      showAlert("error", "Test Failed", err.message || "Unable to send test SMS.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-[#D4AF37]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const directMode = Boolean(header && principalEntityId && telemarketerId);

  return (
    <div className="space-y-8 animate-fade-in text-white w-full max-w-3xl mx-auto p-4 md:p-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-serif text-[#D4AF37] uppercase tracking-wider mb-2">SMS Settings</h1>
        <p className="text-Pinball/70 text-sm md:text-base">
          botsyncwa (sms.botsyncwa.com) credentials used to send login and sign-up OTPs to customers&apos; mobile numbers. Changes apply immediately.
        </p>
      </div>


      <div className="bg-[#111A3A] border-2 border-white/5 rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${isEnabled ? "bg-[#D4AF37]/20 text-[#D4AF37]" : "bg-white/5 text-white/50"}`}>
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-wide">Mobile OTP Login</h2>
              <p className="text-xs text-Pinball/70 mt-1">Show &quot;Sign in with Mobile OTP&quot; on the customer sign-in page.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsEnabled(!isEnabled)}
            className={`relative w-14 h-7 shrink-0 rounded-full transition-colors ${isEnabled ? "bg-[#D4AF37]" : "bg-white/15"}`}
            aria-pressed={isEnabled}
            aria-label="Enable mobile OTP login"
          >
            <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${isEnabled ? "translate-x-7" : ""}`} />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-6">
          <h2 className="text-lg font-bold tracking-wide">botsyncwa</h2>
          <span
            className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${
              configured ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-white/50"
            }`}
          >
            {configured ? "Set up" : "Not set up"}
          </span>
        </div>

        <div className="space-y-2">
          <label className={labelClass}>API Key</label>
          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={apiKeyMasked ? `Saved: ${apiKeyMasked} — leave blank to keep` : "Paste your botsyncwa API key"}
              className={`${inputClass} pr-12`}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              aria-label={showKey ? "Hide API key" : "Show API key"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className={hintClass}>sms.botsyncwa.com → Developers → API keys. Stored on the server and never shown in full.</p>
        </div>

        <div className="space-y-2">
          <label className={labelClass}>DLT Template (Content) ID</label>
          <input
            value={dltTemplateId}
            onChange={(e) => setDltTemplateId(e.target.value.trim())}
            placeholder="e.g. 1107170000000000000"
            className={`${inputClass} font-mono`}
          />
          <p className={hintClass}>The DLT content template ID of your Fabric Luxure OTP message.</p>
        </div>

        <div className="space-y-2">
          <label className={labelClass}>Message Text</label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Your Fabric Luxure login OTP is {#var#}. It is valid for 10 minutes. Do not share it with anyone."
            className={`${inputClass} resize-none`}
          />
          <p className={hintClass}>
            Exactly the DLT-approved text, keeping the template&apos;s variable (e.g. <span className="font-mono">{"{#var#}"}</span> or{" "}
            <span className="font-mono">{"{#cbn#}"}</span>) where the code goes. Any other difference makes operators block the SMS. Codes on
            this site expire after 10 minutes.
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#0A1128]/50 p-4 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-Pinball/80">DLT details (optional)</p>
            <p className={`${hintClass} mt-1`}>
              {directMode
                ? "All three are filled in: messages are sent with these values directly."
                : "Leave empty if this template is added under Templates in the botsyncwa panel. Fill all three to send without a panel template."}
            </p>
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Sender Header</label>
            <input
              value={header}
              onChange={(e) => setHeader(e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, 6))}
              placeholder="e.g. VLGLBL"
              className={`${inputClass} font-mono tracking-widest uppercase`}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Principal Entity ID</label>
              <input value={principalEntityId} onChange={(e) => setPrincipalEntityId(e.target.value.trim())} className={`${inputClass} font-mono`} />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>Telemarketer ID</label>
              <input value={telemarketerId} onChange={(e) => setTelemarketerId(e.target.value.trim())} className={`${inputClass} font-mono`} />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className={labelClass}>API URL</label>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value.trim())}
            placeholder={defaultBaseUrl}
            className={`${inputClass} font-mono`}
          />
          <p className={hintClass}>Leave empty to use {defaultBaseUrl || "the default address"}. Don&apos;t use smsapi.botsyncwa.com from their docs: it is only their website. Only change this if botsyncwa gives you a different API address.</p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-3 bg-[#D4AF37] hover:bg-[#C19B2E] text-[#0A1128] font-bold py-3 px-8 rounded-lg transition-all disabled:opacity-50 uppercase tracking-wider"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Settings
          </button>
        </div>
      </div>

      <div className="bg-[#111A3A] border-2 border-white/5 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold tracking-wide">Send Test SMS</h2>
        <p className="text-xs text-Pinball/70">Sends the code 123456 through botsyncwa using the saved settings. Save first, then test.</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex flex-1">
            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-white/10 bg-[#0A1128] text-sm text-Pinball/70">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              value={testMobile}
              onChange={(e) => setTestMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile number"
              className={`${inputClass} rounded-l-none`}
            />
          </div>
          <button
            onClick={handleTest}
            disabled={testing || testMobile.length !== 10 || !configured}
            className="flex items-center justify-center gap-2 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50 uppercase tracking-wider whitespace-nowrap"
          >
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Send Test
          </button>
        </div>
      </div>
    </div>
  );
}
