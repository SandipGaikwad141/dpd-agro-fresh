"use client";

import { useState } from "react";
import { MapPin, Mail, Phone, MessageCircle, Send, Loader2, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const supabase = createClient();
  
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const whatsappMessage = encodeURIComponent("Hello DPD Agro Enterprises, I would like to discuss a bulk order.");
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Save to Supabase (Notice we removed business_name)
    const { error: dbError } = await supabase.from("contact_messages").insert({
      full_name: fullName,
      phone: phone,
      email: email,
      message: message,
    });

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
    } else {
      setIsSubmitted(true);
      setLoading(false);
    }
  };

  return (
    <div className="bg-neutral-50 min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl font-bold tracking-tight text-forest-700 mb-4">Get in Touch</h1>
          <p className="text-lg text-neutral-600">
            Whether you need a quote for bulk vegetables or want to discuss a long-term supply partnership, our team is ready to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Contact Information Card */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
              <h2 className="text-2xl font-bold text-neutral-900 mb-6">Contact Details</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-forest-50 p-3 rounded-xl text-forest-600 shrink-0">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Head Office</h3>
                    <p className="text-neutral-600 mt-1">Pune, Maharashtra, India<br /></p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-forest-50 p-3 rounded-xl text-forest-600 shrink-0">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Phone</h3>
                    <p className="text-neutral-600 mt-1">+91 8788301537<br /></p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-forest-50 p-3 rounded-xl text-forest-600 shrink-0">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Email</h3>
                    <p className="text-neutral-600 mt-1">dpdagrofresh@gmail.com<br /></p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-neutral-100">
                <p className="text-sm text-neutral-500 mb-4">Need a faster response?</p>
                <a 
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-center font-bold text-white transition hover:bg-[#20bd5a] shadow-md shadow-[#25D366]/20"
                >
                  <MessageCircle className="h-5 w-5" />
                  Chat with us on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Send us a Message</h2>
            <p className="text-sm text-neutral-500 mb-8">We usually respond within 24 hours.</p>
            
            {isSubmitted ? (
              <div className="bg-green-50 text-green-700 p-8 rounded-2xl text-center border border-green-100 animate-in fade-in zoom-in-95">
                <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <Send className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-bold text-xl mb-2">Message Sent!</h3>
                <p className="text-green-600 mb-6">Thank you for reaching out. Our team will get back to you shortly.</p>
                <button 
                  onClick={() => {
                    setIsSubmitted(false);
                    setFullName(""); setPhone(""); setEmail(""); setMessage("");
                  }}
                  className="text-sm font-bold text-green-800 underline hover:text-green-900"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">{error}</div>}
                
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">Full Name *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input 
                      required 
                      type="text" 
                      value={fullName} 
                      onChange={(e) => setFullName(e.target.value)} 
                      className="w-full rounded-xl border border-neutral-300 pl-10 pr-4 py-3 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition" 
                      placeholder="John Doe" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">Email Address *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-neutral-400" />
                      </div>
                      <input 
                        required 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        className="w-full rounded-xl border border-neutral-300 pl-10 pr-4 py-3 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition" 
                        placeholder="you@example.com" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-neutral-400" />
                      </div>
                      <input 
                        type="tel" 
                        value={phone} 
                        onChange={(e) => setPhone(e.target.value)} 
                        className="w-full rounded-xl border border-neutral-300 pl-10 pr-4 py-3 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition" 
                        placeholder="+91 98765 43210" 
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">Message / Requirements *</label>
                  <textarea 
                    required 
                    rows={6} 
                    value={message} 
                    onChange={(e) => setMessage(e.target.value)} 
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition resize-none" 
                    placeholder="Tell us what you are looking for, quantities, and delivery locations..."
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full flex justify-center items-center gap-2 rounded-xl bg-forest-600 py-3.5 text-base font-bold text-white transition hover:bg-forest-700 disabled:opacity-70 shadow-md shadow-forest-600/20 mt-4"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}