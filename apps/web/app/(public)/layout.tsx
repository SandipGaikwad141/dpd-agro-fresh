"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { WishlistProvider } from "@/lib/wishlist/WishlistContext";
import { LocationProvider } from "@/lib/LocationContext";
import { usePathname } from "next/navigation";
import { Suspense } from "react"; // <-- Import Suspense

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith("/auth");

  return (
    <LanguageProvider>
      <WishlistProvider>
        <LocationProvider>
          {isAuthPage ? (
            <main className="min-h-screen bg-neutral-50 flex flex-col justify-center">
              {children}
            </main>
          ) : (
            <div className="flex min-h-screen flex-col bg-warm-white">
              {/* Wrap Navbar in Suspense to fix the useSearchParams error globally */}
              <Suspense fallback={<div className="h-20 bg-white border-b border-neutral-200" />}>
                <Navbar />
              </Suspense>
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          )}
        </LocationProvider>
      </WishlistProvider>
    </LanguageProvider>
  );
}