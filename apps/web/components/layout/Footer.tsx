"use client";

import Link from "next/link";
import Image from "next/image";
import { Globe, Camera, MessageCircle, Briefcase, Smartphone, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Footer() {
  const router = useRouter();

  // Secret Keyboard Shortcut (Ctrl + Shift + A)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        router.push("/admin/login");
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  const cities = [
    "Pune", "Baner", "Pimpri-Chinchwad", "Alandi", "Kasarwadi", "Kharadi", "Moshi", "Market Yard", "Manchar",
    "Mumbai", "Dadar", "Mumbai Central", "Alibag", "Thane", "Kalyan", "Vashi", "Navi Mumbai",
    "Nagpur", "Nashik", "Sangamner", "Ahmednagar", "Solapur", "Kolhapur", "Aurangabad", "Sangli", "Satara",
    "Belagavi", "Gulbarga", "Bengaluru", "Mysuru", "Hubballi", "Mangaluru", "Davangere", "Shivamogga",
    "Hyderabad", "Surat", "Ahmedabad", "Indore", "Bhopal", "Jaipur", "Delhi NCR", "Kanniyakumari", "Kathmandu"
  ];

  return (
    <footer className="bg-[#0a1f10] text-neutral-300 font-sans">
      
      {/* Main Footer Links */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Column 1: Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <div className="bg-white p-1.5 rounded-lg shadow-sm">
                <Image src="/logo.png" alt="DPD Agro Enterprises" width={36} height={36} className="object-contain" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">DPD Agro Enterprises</span>
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed mb-6 pr-4">
              Premium wholesale agricultural produce, catering to businesses across Maharashtra, Karnataka, and beyond.
            </p>
            <div className="flex gap-4 text-neutral-400">
              {/* Replaced Brand Icons with Generic Icons */}
              <a href="#" className="hover:text-white transition"><Globe className="h-5 w-5" /></a>
              <a href="#" className="hover:text-white transition"><Camera className="h-5 w-5" /></a>
              <a href="#" className="hover:text-white transition"><MessageCircle className="h-5 w-5" /></a>
              <a href="#" className="hover:text-white transition"><Briefcase className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-6">Categories</h3>
            <ul className="space-y-3">
              <li><Link href="/products?category=exotic-vegetables" className="text-sm text-neutral-400 hover:text-white transition">Exotic Vegetables</Link></li>
              <li><Link href="/products?category=fresh-indian-vegetables" className="text-sm text-neutral-400 hover:text-white transition">Wholesale Vegetables</Link></li>
              <li><Link href="/products?category=domestic-fruits" className="text-sm text-neutral-400 hover:text-white transition">Domestic Fruits</Link></li>
              <li><Link href="/products?category=pulses-kad-dhanya" className="text-sm text-neutral-400 hover:text-white transition">Pulses & Grains</Link></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-6">Company</h3>
            <ul className="space-y-3">
              <li><Link href="/about" className="text-sm text-neutral-400 hover:text-white transition">About Us</Link></li>
              <li><Link href="/import-export" className="text-sm text-neutral-400 hover:text-white transition">Import & Export</Link></li>
              <li><Link href="/markets" className="text-sm text-neutral-400 hover:text-white transition">Markets Served</Link></li>
              <li><Link href="/products" className="text-sm text-neutral-400 hover:text-white transition">Our Products</Link></li>
            </ul>
          </div>

          {/* Column 4: Help & Support */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-6">Help & Support</h3>
            <ul className="space-y-3">
              <li><Link href="/contact" className="text-sm text-neutral-400 hover:text-white transition">Contact Us</Link></li>
              <li><Link href="/faq" className="text-sm text-neutral-400 hover:text-white transition">FAQs</Link></li>
              <li><Link href="/terms" className="text-sm text-neutral-400 hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="text-sm text-neutral-400 hover:text-white transition">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Column 5: Get the App */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-6">Get the App</h3>
            <p className="text-sm text-neutral-400 mb-4">Manage your bulk enquiries on the go.</p>
            <div className="space-y-3">
              <a href="#" className="flex items-center gap-3 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg p-2 w-44 transition">
                <Play className="h-6 w-6 text-white" />
                <div>
                  <div className="text-[9px] text-neutral-400 uppercase">Get it on</div>
                  <div className="text-sm font-semibold text-white">Google Play</div>
                </div>
              </a>
              <a href="#" className="flex items-center gap-3 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg p-2 w-44 transition">
                <Smartphone className="h-6 w-6 text-white" />
                <div>
                  <div className="text-[9px] text-neutral-400 uppercase">Download on the</div>
                  <div className="text-sm font-semibold text-white">App Store</div>
                </div>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Cities We Serve (BigBasket Style) */}
      <div className="border-t border-neutral-800">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h3 className="text-sm font-bold text-white tracking-widest uppercase text-center mb-6">
            Cities We Serve
          </h3>
          <div className="text-center text-sm text-neutral-400 leading-loose max-w-5xl mx-auto">
            {cities.map((city, index) => (
              <span key={index} className="inline-block hover:text-white transition cursor-default">
                {city} {index !== cities.length - 1 && <span className="mx-2 text-neutral-600">|</span>}
              </span>
            ))}
            <span className="text-forest-500 font-medium ml-2">...and expanding!</span>
          </div>
        </div>
      </div>

      {/* Copyright & Secret Admin Link */}
      <div className="border-t border-neutral-800 bg-[#07150b] py-6 text-center text-xs text-neutral-500">
        <p>
          <span 
            onClick={() => router.push("/admin/login")} 
            className="cursor-pointer hover:text-forest-400 transition"
            title="Admin"
          >
            &copy; {new Date().getFullYear()}
          </span>{" "}
          DPD Agro Enterprises. All rights reserved.
        </p>
      </div>
    </footer>
  );
}