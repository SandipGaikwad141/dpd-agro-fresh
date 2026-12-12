"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Mail, Phone, Building2, Trash2 } from "lucide-react";

export default function MessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchMessages = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setMessages(data);
    setLoading(false);
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this message?")) {
      await supabase.from("contact_messages").delete().eq("id", id);
      fetchMessages();
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Contact Messages</h1>
        <p className="mt-2 text-neutral-600">Messages submitted via the website contact form.</p>
      </div>

      <div className="grid gap-4">
        {messages.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-neutral-200">No messages yet.</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-neutral-900">{msg.full_name}</h3>
                  <span className="text-xs text-neutral-500">{new Date(msg.created_at).toLocaleString()}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-neutral-600">
                  <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {msg.email}</span>
                  {msg.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {msg.phone}</span>}
                  {msg.business_name && <span className="flex items-center gap-1"><Building2 className="h-4 w-4" /> {msg.business_name}</span>}
                </div>
                <p className="text-neutral-800 mt-4 bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                  {msg.message}
                </p>
              </div>
              <div>
                <button onClick={() => handleDelete(msg.id)} className="text-red-500 hover:text-red-700 p-2 bg-red-50 rounded-lg">
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}