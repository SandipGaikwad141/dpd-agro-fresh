"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Save } from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [settingsId, setSettingsId] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    const fetchSettings = async () => {
      // We assume there is only one row in business_settings
      const { data, error } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .single();

      if (data) {
        setSettingsId(data.id);
        setWhatsappNumber(data.whatsapp_number || "");
        setContactEmail(data.contact_email || "");
        setContactPhone(data.contact_phone || "");
      }
      setLoading(false);
    };

    fetchSettings();
  }, [supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    let error;

    if (settingsId) {
      // Update existing row
      const { error: updateError } = await supabase
        .from("business_settings")
        .update({
          whatsapp_number: whatsappNumber,
          contact_email: contactEmail,
          contact_phone: contactPhone,
          updated_at: new Date().toISOString(),
        })
        .eq("id", settingsId);
      error = updateError;
    } else {
      // Create new row if it doesn't exist
      const { error: insertError } = await supabase
        .from("business_settings")
        .insert([{
          whatsapp_number: whatsappNumber,
          contact_email: contactEmail,
          contact_phone: contactPhone,
        }]);
      error = insertError;
    }

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMessage({ type: "success", text: "Settings saved successfully!" });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Business Settings</h1>
        <p className="mt-2 text-neutral-600">
          Manage your public contact information and WhatsApp links.
        </p>
      </div>

      {message && (
        <div className={`rounded-lg p-4 text-sm border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            WhatsApp Business Number (with country code, no + or spaces)
          </label>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 focus:outline-none"
            placeholder="e.g. 919876543210"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Contact Email
          </label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 focus:outline-none"
            placeholder="sales@dpdagrofresh.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Contact Phone (Display)
          </label>
          <input
            type="text"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 focus:outline-none"
            placeholder="+91 98765 43210"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full justify-center items-center gap-2 rounded-lg bg-forest-600 py-3 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-70"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}