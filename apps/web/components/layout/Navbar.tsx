"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, UserCircle, Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Language } from "@/lib/i18n/translations";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const links = [
    { name: t("home"), href: "/" },
    { name: t("products"), href: "/products" },
    { name: t("about"), href: "/about" },
    { name: t("importExport"), href: "/import-export" },
    { name: t("markets"), href: "/markets" },
    { name: t("contact"), href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-warm-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo Area */}
        <Link href="/" className="flex items-center gap-2">
          <Image 
            src="/logo.png" 
            alt="DPD Agro Fresh Logo" 
            width={44} 
            height={44} 
            className="object-contain" 
            priority
          />
          {/* Removed the hidden class so it shows on mobile, just made the font slightly smaller */}
          <span className="block text-base sm:text-xl font-bold text-forest-700 tracking-tight">
            DPD Agro Fresh
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex lg:gap-6">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-neutral-600 transition-colors hover:text-forest-600"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Side: Language & Admin (Desktop) */}
        <div className="hidden lg:flex items-center gap-5">
          
          {/* Language Switcher */}
          <div className="flex items-center gap-1 text-neutral-500">
            <Globe className="h-4 w-4" />
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

          <Link href="/admin/login" className="flex items-center gap-1 text-sm font-medium text-neutral-500 hover:text-forest-600 transition border-l border-neutral-300 pl-5">
            <UserCircle className="h-5 w-5" />
            {t("admin")}
          </Link>
          
          <Link href="/products" className="rounded-full bg-forest-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700">
            {t("bulkQuote")}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button className="lg:hidden text-neutral-600 p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-neutral-200 bg-white lg:hidden shadow-lg absolute w-full">
          <div className="space-y-1 px-4 pb-6 pt-2">
            {links.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                onClick={() => setIsOpen(false)} 
                className="block rounded-lg px-3 py-2 text-base font-medium text-neutral-700 hover:bg-forest-50 hover:text-forest-700"
              >
                {link.name}
              </Link>
            ))}
            
            {/* Mobile Language Switcher */}
            <div className="flex items-center gap-2 px-3 py-3 border-t border-neutral-100 mt-2">
              <Globe className="h-5 w-5 text-neutral-400" />
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-base font-medium focus:outline-none"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="mr">मराठी</option>
              </select>
            </div>

            <Link href="/admin/login" onClick={() => setIsOpen(false)} className="block rounded-lg px-3 py-2 text-base font-medium text-forest-600 hover:bg-forest-50">
              {t("admin")} Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}