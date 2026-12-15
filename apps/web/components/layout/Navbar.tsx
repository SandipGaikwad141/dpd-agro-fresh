"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Menu, X, UserCircle, Globe, Heart, LogOut, MapPin, ChevronDown, Search } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { useLocation } from "@/lib/LocationContext";
import { createClient } from "@/lib/supabase/client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  
  const { language, setLanguage, t } = useLanguage();
  const { wishlist } = useWishlist();
  const { currentZone, allZones, updateLocation } = useLocation();
  
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // Sync search input with URL
  const urlSearch = searchParams.get("search") || "";
  const [searchQuery, setSearchQuery] = useState(urlSearch);

  useEffect(() => {
    setSearchQuery(urlSearch);
  }, [urlSearch]);

  // Secret Logo Tap Logic
  const [clickCount, setClickCount] = useState(0);
  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setClickCount(prev => prev + 1);
    if (clickCount === 4) {
      router.push("/admin/login");
      setClickCount(0);
    } else {
      setTimeout(() => setClickCount(0), 1500);
      if (clickCount === 0) router.push("/");
    }
  };

  useEffect(() => {
    setIsMounted(true);
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    // If user deletes all text and is on the products page, immediately reset to show all products
    if (value === "" && pathname === "/products") {
      router.push("/products");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push("/products");
    }
  };

  const links = [
    { name: t("home"), href: "/" },
    { name: t("products"), href: "/products" },
    { name: t("about"), href: "/about" },
    { name: t("importExport"), href: "/import-export" },
    { name: t("markets"), href: "/markets" },
    { name: t("contact"), href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm border-b border-neutral-200">
      
      {/* --- TOP ROW (Logo, Location, Search, Account) --- */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
        
        {/* Logo & Location */}
        <div className="flex items-center gap-4 shrink-0">
          <div onClick={handleLogoClick} className="flex items-center gap-2 cursor-pointer select-none">
            <Image src="/logo.png" alt="DPD Agro Enterprises" width={44} height={44} className="object-contain" priority />
          </div>

          {/* Location Selector */}
          <div className="hidden md:block relative border-l border-neutral-200 pl-4">
            <button 
              onClick={() => setShowLocationMenu(!showLocationMenu)}
              className="flex flex-col items-start text-left hover:text-forest-600 transition group"
            >
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider group-hover:text-forest-500">Delivering to</span>
              <div className="flex items-center gap-1 text-sm font-bold text-forest-700">
                <MapPin className="h-4 w-4" />
                <span className="truncate max-w-[100px]">{currentZone ? currentZone.zone_name : "Select"}</span>
                <ChevronDown className="h-4 w-4" />
              </div>
            </button>

            {/* Location Dropdown */}
            {showLocationMenu && (
              <div className="absolute top-full left-4 mt-2 w-56 bg-white border border-neutral-200 rounded-xl shadow-2xl z-50">
                <div className="p-2 space-y-1 max-h-80 overflow-y-auto">
                  <p className="text-[10px] font-bold text-neutral-400 px-2 py-1 uppercase tracking-wider">Select Delivery Zone</p>
                  {allZones.map(zone => (
                    <button
                      key={zone.id}
                      onClick={() => {
                        updateLocation(zone.id);
                        setShowLocationMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-lg transition ${currentZone?.id === zone.id ? "bg-forest-50 text-forest-700 font-bold" : "text-neutral-600 hover:bg-neutral-50"}`}
                    >
                      {zone.zone_name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar (Now in Navbar) */}
        <form onSubmit={handleSearchSubmit} className="hidden lg:flex flex-1 max-w-2xl relative mx-4">
          <input 
            type="text" 
            placeholder="Search for vegetables, fruits, pulses..." 
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full bg-neutral-100 rounded-lg py-2.5 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/20 focus:bg-white border border-transparent focus:border-forest-300 transition"
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-forest-600 hover:text-forest-800">
            <Search className="h-5 w-5" />
          </button>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          
          {/* Language Selector (Desktop) */}
          <div className="hidden lg:flex items-center gap-1 text-neutral-500 cursor-pointer">
            <Globe className="h-4 w-4" />
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as any)} 
              className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
              <option value="ta">தமிழ்</option>
              <option value="te">తెలుగు</option>
              <option value="gu">ગુજરાતી</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>
          </div>

          <Link href="/wishlist" className="relative p-2 text-neutral-500 hover:text-forest-600 transition">
            <Heart className="h-5 w-5" />
            {isMounted && wishlist.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">{wishlist.length}</span>
            )}
          </Link>

          <div className="hidden sm:flex items-center gap-3 border-l border-neutral-200 pl-4">
            {isMounted && user ? (
              <div className="flex flex-col items-start shrink-0">
                <Link href="/account" className="text-sm font-bold text-neutral-900 hover:text-forest-600 transition truncate max-w-[100px]">{user.user_metadata?.full_name || "My Account"}</Link>
                <button onClick={handleLogout} className="text-[10px] font-bold text-red-500 hover:text-red-700 flex items-center gap-1"><LogOut className="h-3 w-3" /> Sign Out</button>
              </div>
            ) : (
              <Link href="/auth/login" className="flex items-center gap-1.5 text-sm font-bold text-neutral-700 hover:text-forest-600 transition shrink-0 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-200">
                <UserCircle className="h-5 w-5" /> Login
              </Link>
            )}
          </div>
          
          <Link href="/products" className="hidden xl:block rounded-lg bg-forest-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-forest-700 shrink-0 ml-2">
            Bulk Quote
          </Link>

          {/* Mobile Menu Button */}
          <button className="lg:hidden text-neutral-600 p-2" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* --- BOTTOM ROW (Navigation Links) --- */}
      <div className="hidden lg:block border-t border-neutral-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-10 px-4 sm:px-6 lg:px-8 py-3">
          {links.map((link) => (
            <Link key={link.name} href={link.href} className={`text-sm font-bold transition-colors hover:text-forest-600 ${pathname === link.href ? "text-forest-700" : "text-neutral-600"}`}>
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white shadow-lg absolute w-full">
          <div className="space-y-1 px-4 pb-6 pt-2">
            {/* Mobile Search Bar */}
            <form onSubmit={handleSearchSubmit} className="mb-4 mt-2 relative">
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchQuery} 
                onChange={handleSearchChange} 
                className="w-full bg-neutral-100 rounded-lg py-2.5 pl-4 pr-10 text-sm focus:outline-none" 
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600">
                <Search className="h-4 w-4" />
              </button>
            </form>

            {/* Mobile Location Selector */}
            <div className="mb-4 mt-2 px-3">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Delivering to</span>
              <select 
                value={currentZone?.id || ""} 
                onChange={(e) => updateLocation(e.target.value)}
                className="w-full bg-forest-50 border border-forest-200 text-forest-800 font-bold rounded-lg px-3 py-2 outline-none"
              >
                {allZones.map(z => <option key={z.id} value={z.id}>{z.zone_name}</option>)}
              </select>
            </div>

            {links.map((link) => (
              <Link key={link.name} href={link.href} onClick={() => setIsOpen(false)} className="block rounded-lg px-3 py-2 text-base font-medium text-neutral-700 hover:bg-forest-50 hover:text-forest-700">
                {link.name}
              </Link>
            ))}
            
            {/* Mobile Language Selector */}
            <div className="flex items-center gap-2 px-3 py-3 border-t border-neutral-100 mt-2">
              <Globe className="h-5 w-5 text-neutral-400" />
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as any)} 
                className="bg-transparent text-base font-medium focus:outline-none"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="mr">मराठी</option>
                <option value="ta">தமிழ்</option>
                <option value="te">తెలుగు</option>
                <option value="gu">ગુજરાતી</option>
                <option value="kn">ಕನ್ನಡ</option>
              </select>
            </div>

            <Link href="/wishlist" onClick={() => setIsOpen(false)} className="block rounded-lg px-3 py-2 text-base font-medium text-neutral-700 hover:bg-forest-50 mt-2">
              My Wishlist ({wishlist.length})
            </Link>

            <Link href="/products" onClick={() => setIsOpen(false)} className="block rounded-lg px-3 py-2 text-base font-bold text-forest-700 hover:bg-forest-50 mt-2">
              Request Bulk Quote
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}