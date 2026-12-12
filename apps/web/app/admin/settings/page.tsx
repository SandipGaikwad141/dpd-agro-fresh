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
  
  // Payment States
  const [upiId, setUpiId] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  
  const [settingsId, setSettingsId] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from("business_settings").select("*").limit(1).single();
      if (data) {
        setSettingsId(data.id);
        setWhatsappNumber(data.whatsapp_number || "");
        setContactEmail(data.contact_email || "");
        setContactPhone(data.contact_phone || "");
        setUpiId(data.upi_id || "");
        setBankName(data.bank_name || "");
        setAccountNumber(data.account_number || "");
        setIfscCode(data.ifsc_code || "");
      }
      setLoading(false);
    };
    fetchSettings();
  }, [supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      whatsapp_number: whatsappNumber,
      contact_email: contactEmail,
      contact_phone: contactPhone,
      upi_id: upiId,
      bank_name: bankName,
      account_number: accountNumber,
      ifsc_code: ifscCode,
      updated_at: new Date().toISOString(),
    };

    let error;
    if (settingsId) {
      const { error: updateError } = await supabase.from("business_settings").update(payload).eq("id", settingsId);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from("business_settings").insert([payload]);
      error = insertError;
    }

    if (error) setMessage({ type: "error", text: error.message });
    else setMessage({ type: "success", text: "Settings saved successfully!" });
    
    setSaving(false);
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></div>;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Business Settings</h1>
        <p className="mt-2 text-neutral-600">Manage your contact info, UPI, and Bank details.</p>
      </div>

      {message && (
        <div className={`rounded-lg p-4 text-sm border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6">
        
        {/* PAYMENT SETTINGS */}
        <div>
          <h3 className="font-bold text-neutral-900 text-lg border-b border-neutral-200 pb-2 mb-4">Payment Details</h3>
          
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">UPI ID (e.g. yourname@okhdfcbank)</label>
              <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="merchant@upi" />
            </div>
            
            {/* BANK DETAILS SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Bank Name</label>
                <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="e.g. State Bank of India" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Account Number</label>
                <input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="e.g. 1234567890" />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-neutral-700">IFSC Code</label>
                <input type="text" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="e.g. SBIN0001234" />
              </div>
            </div>
          </div>
        </div>

        {/* CONTACT SETTINGS */}
        <div className="pt-4">
          <h3 className="font-bold text-neutral-900 text-lg border-b border-neutral-200 pb-2 mb-4">Contact Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">WhatsApp Business Number (with country code, no + or spaces)</label>
              <input type="text" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="e.g. 919876543210" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Contact Email</label>
              <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="sales@dpdagrofresh.com" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Contact Phone (Display)</label>
              <input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 outline-none" placeholder="+91 98765 43210" />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="flex w-full justify-center items-center gap-2 rounded-lg bg-forest-600 py-3 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-70 mt-4">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}