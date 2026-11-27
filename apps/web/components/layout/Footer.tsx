import Link from "next/link";
import Image from "next/image";
import { Globe, Camera, MessageCircle, Briefcase, Smartphone, Play } from "lucide-react";

export default function Footer() {
  // Combined and deduplicated list of cities
  const cities = [
    // Pune & Surrounding Areas
    "Pune", "Baner, Pune", "Pimpri-Chinchwad", "Alandi", "Kasarwadi, Pune", 
    "Kharadi, Pune", "Moshi, Pune", "Market Yard, Pune", "Manchar",
    
    // Mumbai & Surrounding Areas
    "Mumbai", "Dadar, Mumbai", "Mumbai Central", "Alibag", "Thane", "Kalyan", "Vashi, Navi Mumbai",
    
    // Maharashtra (Other)
    "Nagpur", "Nashik", "Sangamner", "Ahmednagar", "Solapur", "Kolhapur", 
    "Aurangabad", "Sangli", "Satara",
    
    // Karnataka & Beyond
    "Belagavi", "Gulbarga", "Bengaluru", "Mysuru", "Hubballi", "Mangaluru", 
    "Davangere", "Shivamogga",
    
    // Other States & International
    "Hyderabad", "Surat", "Ahmedabad", "Indore", "Bhopal", "Jaipur", 
    "Delhi NCR", "Kanniyakumari", "Kathmandu, Nepal"
  ];

  return (
    <footer className="bg-forest-900 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Brand Column */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-600 text-white">
                <Image 
                  src="/logo.png" 
                  alt="DPD Agro Fresh Logo" 
                  width={40} 
                  height={40} 
                  className="object-contain" 
                />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                DPD Agro Fresh
              </span>
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed mb-6">
              Premium wholesale agricultural produce, catering to businesses across Maharashtra, Karnataka, and beyond. 
              From fresh Indian vegetables to exotic imported fruits and pulses.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-neutral-400 hover:text-white transition"><Globe className="h-5 w-5" /></a>
              <a href="#" className="text-neutral-400 hover:text-white transition"><Camera className="h-5 w-5" /></a>
              <a href="#" className="text-neutral-400 hover:text-white transition"><MessageCircle className="h-5 w-5" /></a>
              <a href="#" className="text-neutral-400 hover:text-white transition"><Briefcase className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Company</h3>
            <ul className="space-y-3">
              <li><Link href="/about" className="text-sm text-neutral-400 hover:text-white transition">About Us</Link></li>
              <li><Link href="/products" className="text-sm text-neutral-400 hover:text-white transition">Our Products</Link></li>
              <li><Link href="/import-export" className="text-sm text-neutral-400 hover:text-white transition">Import & Export</Link></li>
              <li><Link href="/markets" className="text-sm text-neutral-400 hover:text-white transition">Markets Served</Link></li>
              <li><Link href="/admin/login" className="text-sm text-neutral-400 hover:text-white transition">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Help & Support */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Help & Support</h3>
            <ul className="space-y-3">
              <li><Link href="/contact" className="text-sm text-neutral-400 hover:text-white transition">Contact Us</Link></li>
              <li><Link href="/faq" className="text-sm text-neutral-400 hover:text-white transition">FAQs</Link></li>
              <li><Link href="/terms" className="text-sm text-neutral-400 hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="text-sm text-neutral-400 hover:text-white transition">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* App Download */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Get the App</h3>
            <p className="text-sm text-neutral-400 mb-4">Manage your bulk enquiries on the go.</p>
            
            <div className="space-y-3">
              <a href="#" className="flex items-center gap-3 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg p-2.5 w-48 transition">
                <Play className="h-6 w-6 text-white" />
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase">Get it on</div>
                  <div className="text-sm font-semibold text-white">Google Play</div>
                </div>
              </a>
              <a href="#" className="flex items-center gap-3 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg p-2.5 w-48 transition">
                <Smartphone className="h-6 w-6 text-white" />
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase">Download on the</div>
                  <div className="text-sm font-semibold text-white">App Store</div>
                </div>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Section: Cities We Serve */}
      <div className="border-t border-forest-800 bg-forest-950">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h3 className="text-xs font-bold text-neutral-500 tracking-wider uppercase text-center mb-6">
            Cities We Serve
          </h3>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm text-neutral-400">
            {cities.map((city, index) => (
              <span key={index} className="hover:text-white transition cursor-default">
                {city}
              </span>
            ))}
            <span className="text-forest-500 font-medium">...and expanding!</span>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-forest-800 bg-forest-950 py-6 text-center text-xs text-neutral-500">
        <p>&copy; {new Date().getFullYear()} DPD Agro Fresh. All rights reserved.</p>
      </div>
    </footer>
  );
}