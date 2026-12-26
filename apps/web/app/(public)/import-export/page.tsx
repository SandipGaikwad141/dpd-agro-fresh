import Image from "next/image";
import Link from "next/link";
import { Globe, ArrowRight, CheckCircle2, Sprout, ShieldCheck, Truck } from "lucide-react";

export default function ImportExportPage() {
  return (
    <div className="bg-cream min-h-screen text-ink">
      {/* Hero Section */}
      <section className="relative bg-forest-900 py-20 sm:py-28 overflow-hidden flex items-center">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=2000"
            alt="Wholesale exotic vegetable supply logistics"
            fill
            sizes="100vw"
            className="object-cover opacity-35"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/75 via-forest-900/70 to-forest-900/90" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center w-full animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-lime/15 text-lime font-semibold uppercase tracking-wider text-xs mb-6 border border-lime/30 backdrop-blur-sm">
            <Globe className="h-4 w-4" /> Exotic Vegetables & Wholesale Trade
          </div>
          <h1 className="font-display font-semibold tracking-tight text-white mb-6 drop-shadow-lg">
            Bridging Growers<br className="hidden sm:block" /> and Bulk Markets
          </h1>
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-forest-100/90 leading-relaxed">
            DPD Agro Enterprises specializes in reliable wholesale sourcing and
            supply of premium exotic vegetables across Maharashtra and Gujarat.
          </p>
        </div>
      </section>

      {/* Exotic Vegetables Portfolio */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-up">
            <p className="text-micro font-semibold text-leaf-600 mb-2">
              Our Specialty
            </p>
            <h2 className="font-display font-semibold text-forest-900 mb-3">
              Exotic Vegetables Supply
            </h2>
            <p className="text-muted max-w-2xl mx-auto text-sm sm:text-base">
              We focus exclusively on high-grade exotic vegetables curated for
              hotels, restaurants, caterers, and wholesale distributors.
            </p>
          </div>

          <div className="bg-white rounded-3xl overflow-hidden border border-hairline shadow-sm hover:shadow-card-hover transition-all duration-300 grid grid-cols-1 md:grid-cols-12 animate-fade-up animation-delay-100 group">
            <div className="relative min-h-[260px] md:min-h-full md:col-span-5 overflow-hidden bg-[#F5F2EB]">
              <Image
                src="/images/products/button-1.jpg"
                alt="Premium exotic vegetables and mushrooms"
                fill
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>

            <div className="p-6 sm:p-8 lg:p-10 md:col-span-7 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-forest-50 p-2.5 rounded-xl text-forest-600">
                  <Sprout className="h-6 w-6" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-forest-900">
                  Exotic Vegetables
                </h3>
              </div>
              <p className="text-muted text-sm sm:text-base leading-relaxed mb-6">
                Delivering fresh, graded exotic vegetables including Button
                Mushrooms, Oyster Mushrooms, and Dry Mushrooms directly to
                commercial kitchens, retail partners, and bulk buyers looking
                for consistent quality and dependable supply.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2.5 text-sm text-ink font-medium">
                  <CheckCircle2 className="h-5 w-5 text-leaf-500 shrink-0" />
                  Fresh Exotic Vegetables &amp; Mushrooms
                </li>
                <li className="flex items-center gap-2.5 text-sm text-ink font-medium">
                  <ShieldCheck className="h-5 w-5 text-leaf-500 shrink-0" />
                  Strict Quality Grading &amp; Hygienic Packing
                </li>
                <li className="flex items-center gap-2.5 text-sm text-ink font-medium">
                  <Truck className="h-5 w-5 text-leaf-500 shrink-0" />
                  Bulk Wholesale Dispatch (MOQ 100 kg)
                </li>
              </ul>
              <div>
                <Link
                  href="/products?category=exotic-vegetables"
                  className="inline-flex items-center gap-2 rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-forest-900 hover:shadow-md group/btn"
                >
                  View Exotic Catalogue
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="bg-white py-16 sm:py-20 border-t border-hairline">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 animate-fade-up">
            <h2 className="font-display font-semibold text-forest-900 mb-3">
              How We Work
            </h2>
            <p className="text-muted max-w-2xl mx-auto text-sm sm:text-base">
              A streamlined B2B process designed for bulk volume and reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                step: "1",
                title: "Enquiry & Quote",
                desc: "Select your delivery city, review your bulk requirements, and confirm through our website or WhatsApp.",
              },
              {
                step: "2",
                title: "Sourcing & Packing",
                desc: "Once confirmed, we grade and pack fresh exotic vegetables according to your wholesale specifications.",
              },
              {
                step: "3",
                title: "Dispatch",
                desc: "We coordinate fast logistics so your bulk order arrives fresh across our 6 serviceable cities.",
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                className="rounded-2xl border border-hairline bg-cream p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover animate-fade-up"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="w-14 h-14 mx-auto bg-forest-900 text-lime rounded-2xl flex items-center justify-center text-xl font-bold mb-5 shadow-md">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-forest-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
