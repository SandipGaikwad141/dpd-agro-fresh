import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { WishlistProvider } from "@/lib/wishlist/WishlistContext";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <WishlistProvider>
        <div className="flex min-h-screen flex-col bg-warm-white">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </WishlistProvider>
    </LanguageProvider>
  );
}