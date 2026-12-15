import Image from "next/image";
import Link from "next/link";
import { Sprout, Truck, Users, MapPin } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-warm-white min-h-screen">
      
      {/* Hero Section */}
      <section className="relative bg-forest-900 py-24 sm:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=2000"
            alt="Farming background"
            fill
            className="object-cover opacity-30 mix-blend-overlay"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-900/90 to-forest-900/40" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl mb-6">
            Rooted in Quality,<br />
            <span className="text-leaf-400">Grown for Scale.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-forest-100">
            From the heart of Sangamner, Maharashtra, DPD Agro Enterprises connects premium Indian farms and global suppliers to businesses across India.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold text-forest-700 mb-6">Who We Are</h2>
              <p className="text-lg text-neutral-600 leading-relaxed mb-6">
                DPD Agro Enterprises is a leading import-export and wholesale agricultural produce business. Based in Sangamner, Maharashtra, we specialize in sourcing and supplying fresh Indian vegetables, exotic vegetables, domestic fruits, exotic imported fruits, and pulses (Kad Dhanya).
              </p>
              <p className="text-lg text-neutral-600 leading-relaxed mb-8">
                We serve a growing network of over <strong>15,000+ customers</strong> across Maharashtra, Karnataka, and other established markets. Our focus is on reliability, bulk supply capability, and maintaining the highest standards of produce quality.
              </p>
              
              <div className="flex items-center gap-4 bg-forest-50 p-4 rounded-xl border border-forest-100 inline-flex">
                <MapPin className="h-6 w-6 text-forest-600" />
                <div>
                  <p className="text-sm font-bold text-forest-800">Headquartered in</p>
                  <p className="text-forest-600">Pune, Maharashtra, India</p>
                </div>
              </div>
            </div>
            
            <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-xl">
              <Image
                src="https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=1000"
                alt="Fresh produce at DPD Agro Enterprises"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats/Values Grid */}
      <section className="bg-forest-600 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="mx-auto bg-white/10 w-16 h-16 flex items-center justify-center rounded-full mb-4">
                <Users className="h-8 w-8 text-gold-400" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">15,000+</h3>
              <p className="text-forest-100 font-medium">Trusted Customers</p>
            </div>
            <div className="p-6">
              <div className="mx-auto bg-white/10 w-16 h-16 flex items-center justify-center rounded-full mb-4">
                <Truck className="h-8 w-8 text-gold-400" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">Multi-State</h3>
              <p className="text-forest-100 font-medium">Supply Network</p>
            </div>
            <div className="p-6">
              <div className="mx-auto bg-white/10 w-16 h-16 flex items-center justify-center rounded-full mb-4">
                <Sprout className="h-8 w-8 text-gold-400" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">Farm to Market</h3>
              <p className="text-forest-100 font-medium">Direct Sourcing</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <h2 className="text-3xl font-bold text-forest-700 mb-4">Ready to source with us?</h2>
        <p className="text-neutral-600 mb-8 max-w-xl mx-auto">
          Join our network of businesses and get access to premium wholesale produce and pulses.
        </p>
        <Link 
          href="/products" 
          className="inline-block rounded-full bg-forest-600 px-8 py-4 text-sm font-semibold text-white transition hover:bg-forest-700 shadow-lg shadow-forest-600/30"
        >
          Browse Our Catalogue
        </Link>
      </section>

    </div>
  );
}