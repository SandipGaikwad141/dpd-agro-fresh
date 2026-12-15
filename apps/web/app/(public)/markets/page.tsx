import Image from "next/image";
import Link from "next/link";
import { MapPin, Truck, Building2, Store } from "lucide-react";

export default function MarketsPage() {
  return (
    <div className="bg-warm-white min-h-screen">
      
      {/* Header */}
      <section className="bg-forest-700 py-20 text-center px-4">
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl mb-6">
          Our Supply Network
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-forest-100">
          Supplying premium agricultural produce to wholesalers, retailers, and businesses across major Indian markets.
        </p>
      </section>

      {/* Core Markets */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            
            {/* Maharashtra Card */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm flex flex-col items-start relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <MapPin className="w-48 h-48" />
              </div>
              <div className="bg-forest-50 p-4 rounded-xl text-forest-600 mb-6 inline-block relative z-10">
                <MapPin className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-4 relative z-10">Maharashtra</h2>
              <p className="text-neutral-600 mb-6 relative z-10 leading-relaxed">
                Our primary operational base. From our headquarters in Sangamner, we serve major wholesale markets, mandis, and B2B buyers across the state, ensuring rapid turnaround times and fresh daily supply.
              </p>
              <ul className="space-y-2 mb-8 text-sm text-neutral-700 relative z-10">
                <li className="flex items-center gap-2"><Store className="h-4 w-4 text-leaf-500" /> Wholesale Markets</li>
                <li className="flex items-center gap-2"><Building2 className="h-4 w-4 text-leaf-500" /> Retail Chains & Supermarkets</li>
                <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-leaf-500" /> Hotel & Restaurant Suppliers</li>
              </ul>
            </div>

            {/* Karnataka Card */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm flex flex-col items-start relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <MapPin className="w-48 h-48" />
              </div>
              <div className="bg-blue-50 p-4 rounded-xl text-blue-600 mb-6 inline-block relative z-10">
                <MapPin className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-4 relative z-10">Karnataka</h2>
              <p className="text-neutral-600 mb-6 relative z-10 leading-relaxed">
                An established and growing market for DPD Agro Enterprises. We regularly supply premium Indian vegetables, exotic produce, and pulses to distributors and businesses in key Karnataka markets, including Bengaluru.
              </p>
              <ul className="space-y-2 mb-8 text-sm text-neutral-700 relative z-10">
                <li className="flex items-center gap-2"><Store className="h-4 w-4 text-blue-500" /> Mandis & Distribution Hubs</li>
                <li className="flex items-center gap-2"><Building2 className="h-4 w-4 text-blue-500" /> HORECA (Hotels, Restaurants, Cafes)</li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* Other Markets */}
      <section className="bg-neutral-50 py-16 border-y border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-forest-700 mb-4">Other Established Markets</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto mb-8">
            Our logistics network is continuously expanding. We also facilitate bulk supply and import-export to other established agricultural markets across India based on volume requirements.
          </p>
          <Link 
            href="/contact" 
            className="inline-block rounded-full bg-forest-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-forest-700 shadow-md"
          >
            Inquire About Your Region
          </Link>
        </div>
      </section>

            {/* Image Break */}
      <section className="relative h-64 w-full">
        <Image
          src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=2000"
          alt="Supply chain logistics"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-forest-900/50" />
      </section>

    </div>
  );
}