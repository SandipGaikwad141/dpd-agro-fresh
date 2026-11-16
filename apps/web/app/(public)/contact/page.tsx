"use client";

import { useState } from "react";
import { MapPin, Mail, Phone, MessageCircle, Send } from "lucide-react";

export default function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  // These will be replaced with real numbers later
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const whatsappMessage = encodeURIComponent("Hello DPD Agro Fresh, I would like to discuss a bulk order.");
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would save this to Supabase. 
    // For now, we'll just show a success message.
    setIsSubmitted(true);
  };

  return (
    <div className="bg-warm-white min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl font-bold tracking-tight text-forest-700 mb-4">Get in Touch</h1>
          <p className="text-lg text-neutral-600">
            Whether you need a quote for bulk vegetables or want to discuss a long-term supply partnership, our team is ready to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Contact Information */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-2xl border border-neutral-200 shadow-sm">
              <h2 className="text-2xl font-bold text-neutral-900 mb-6">Contact Details</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-forest-50 p-3 rounded-lg text-forest-600 shrink-0">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Head Office</h3>
                    <p className="text-neutral-600 mt-1">Sangamner, Maharashtra, India<br />(Exact address to be updated)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-forest-50 p-3 rounded-lg text-forest-600 shrink-0">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Phone</h3>
                    <p className="text-neutral-600 mt-1">+91 XXXXX XXXXX<br />(Business number to be updated)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-forest-50 p-3 rounded-lg text-forest-600 shrink-0">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Email</h3>
                    <p className="text-neutral-600 mt-1">sales@dpdagrofresh.com<br />(Placeholder email)</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-neutral-100">
                <a 
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-center font-bold text-white transition hover:bg-[#20bd5a]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Chat with us on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white p-8 rounded-2xl border border-neutral-200 shadow-sm">
            <h2 className="text-2xl font-bold text-neutral-900 mb-6">Send us a Message</h2>
            
            {isSubmitted ? (
              <div className="bg-green-50 text-green-700 p-6 rounded-xl text-center border border-green-100">
                <h3 className="font-bold text-lg mb-2">Message Sent!</h3>
                <p>Thank you for reaching out. Our sales team will get back to you shortly.</p>
                <button 
                  onClick={() => setIsSubmitted(false)}
                  className="mt-4 text-sm font-semibold text-green-800 underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">Full Name</label>
                    <input required type="text" className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">Business Name</label>
                    <input type="text" className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="Your Company" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">Phone Number</label>
                    <input required type="tel" className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="+91 XXXXX XXXXX" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">Email Address</label>
                    <input required type="email" className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="you@company.com" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Message / Requirements</label>
                  <textarea required rows={5} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="Tell us what you are looking for, quantities, and delivery locations..."></textarea>
                </div>

                <button type="submit" className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-700">
                  <Send className="h-4 w-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}