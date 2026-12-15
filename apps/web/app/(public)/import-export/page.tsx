import Image from "next/image";
import Link from "next/link";
import { Globe, Sprout, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ImportExportPage() {
  return (
    <div className="bg-warm-white min-h-screen">
      
      {/* Hero Section - FIXED */}
      <section className="relative bg-forest-900 py-24 sm:py-32 overflow-hidden flex items-center">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=2000"
            alt="Global trade logistics"
            fill
            className="object-cover"
            priority
          />
          {/* Dark Overlay for text readability */}
          <div className="absolute inset-0 bg-forest-950/70 mix-blend-multiply" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center w-full">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-400/20 text-gold-400 font-semibold uppercase tracking-wider text-sm mb-6 border border-gold-400/30 backdrop-blur-sm">
            <Globe className="h-4 w-4" /> Global & Domestic Reach
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl mb-6 drop-shadow-lg">
            Bridging Farms<br className="hidden sm:block" /> and Markets
          </h1>
          <p className="mx-auto max-w-2xl text-lg sm:text-xl text-neutral-200 drop-shadow-md">
            DPD Agro Enterprises facilitates seamless trade of premium agricultural produce across India and international borders. 
          </p>
        </div>
      </section>

      {/* Our Trade Categories */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-forest-700 mb-4">Our Trade Capabilities</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">We specialize in large-scale sourcing and distribution of two main portfolios.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Domestic Sourcing */}
            <div className="bg-white rounded-2xl overflow-hidden border border-neutral-200 shadow-sm flex flex-col hover:shadow-md transition">
              <div className="relative h-64 w-full">
                <Image
                  src="https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=800"
                  alt="Indian produce"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-leaf-50 p-2 rounded-lg">
                    <Sprout className="h-6 w-6 text-leaf-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-neutral-900">Domestic Produce</h3>
                </div>
                <p className="text-neutral-600 mb-6 flex-1">
                  Sourcing high-quality fresh Indian vegetables, seasonal domestic fruits, and pulses (Kad Dhanya) directly from trusted farming networks across Maharashtra, Karnataka, and other major agricultural states.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2 text-sm text-neutral-700 font-medium">
                    <CheckCircle2 className="h-5 w-5 text-leaf-500" /> Fresh Indian Vegetables
                  </li>
                  <li className="flex items-center gap-2 text-sm text-neutral-700 font-medium">
                    <CheckCircle2 className="h-5 w-5 text-leaf-500" /> Domestic Fruits
                  </li>
                  <li className="flex items-center gap-2 text-sm text-neutral-700 font-medium">
                    <CheckCircle2 className="h-5 w-5 text-leaf-500" /> Pulses (Kad Dhanya)
                  </li>
                </ul>
                <Link href="/products" className="text-forest-600 font-bold hover:text-forest-800 flex items-center gap-2">
                  View Domestic Catalogue <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Exotic & Imported */}
            <div className="bg-white rounded-2xl overflow-hidden border border-neutral-200 shadow-sm flex flex-col hover:shadow-md transition">
              <div className="relative h-64 w-full">
                <Image
                  src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=800"
                  alt="Exotic fruits"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <Globe className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-neutral-900">Exotic & Imported</h3>
                </div>
                <p className="text-neutral-600 mb-6 flex-1">
                  Bringing premium exotic vegetables and imported fruits to the Indian market. We cater specifically to high-end hotels, restaurants, and premium retailers looking for consistent quality and supply.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2 text-sm text-neutral-700 font-medium">
                    <CheckCircle2 className="h-5 w-5 text-blue-500" /> Exotic Vegetables
                  </li>
                  <li className="flex items-center gap-2 text-sm text-neutral-700 font-medium">
                    <CheckCircle2 className="h-5 w-5 text-blue-500" /> Exotic / Imported Fruits
                  </li>
                </ul>
                <Link href="/products" className="text-forest-600 font-bold hover:text-forest-800 flex items-center gap-2">
                  View Exotic Catalogue <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="bg-neutral-50 py-20 border-t border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-forest-700 mb-4">How We Work</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">A streamlined B2B process designed for bulk volume and reliability.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-forest-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-6 shadow-lg shadow-forest-600/30">
                1
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">Enquiry & Quote</h3>
              <p className="text-neutral-600 text-sm">Submit your bulk requirements through our website or WhatsApp. Our team reviews and provides a tailored quotation.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-forest-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-6 shadow-lg shadow-forest-600/30">
                2
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">Sourcing & Packing</h3>
              <p className="text-neutral-600 text-sm">Once confirmed, we source the produce directly from our network and prepare it according to your packaging preferences.</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-forest-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-6 shadow-lg shadow-forest-600/30">
                3
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">Dispatch</h3>
              <p className="text-neutral-600 text-sm">We coordinate the logistics to ensure your bulk order reaches your destination market securely.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}