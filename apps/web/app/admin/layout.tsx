"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  FileText, 
  ShoppingCart, 
  Settings, 
  LogOut,
  Users,
  Megaphone,
  Menu,
  X,
  Loader2,
  Mail
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAdminRole = async () => {
      // If on login page, don't check role
      if (pathname === "/admin/login") {
        setIsChecking(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/admin/login");
        return;
      }

      // Check the user's role in the database
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role === "admin") {
        setIsAuthorized(true);
      } else {
        // If they are a customer, kick them out to the normal homepage
        router.push("/"); 
      }
      setIsChecking(false);
    };

    checkAdminRole();
  }, [pathname, router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  // Show a loading spinner while checking permissions
  if (isChecking) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-50">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  // If on login page, show the login form
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // If they are not authorized (and not on login), return null (they are being redirected)
  if (!isAuthorized) {
    return null;
  }

  const navItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Offers & Banners", href: "/admin/offers", icon: Megaphone },
    { name: "Categories", href: "/admin/categories", icon: Tags },
    { name: "Products & Pricing", href: "/admin/products", icon: Package },
    { name: "Enquiries", href: "/admin/enquiries", icon: FileText },
    { name: "Customers", href: "/admin/customers", icon: Users },
    { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
    { name: "Settings", href: "/admin/settings", icon: Settings },
    { name: "Messages", href: "/admin/messages", icon: Mail },
  ];

  return (
    <div className="flex h-screen bg-neutral-50 flex-col lg:flex-row overflow-hidden">
      
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-neutral-200 p-4 shrink-0">
        <h1 className="text-xl font-bold text-forest-700">DPD Admin</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-neutral-600">
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        ${isMobileMenuOpen ? "flex" : "hidden"} 
        lg:flex flex-col w-full lg:w-64 border-r border-neutral-200 bg-white shrink-0 h-full overflow-y-auto absolute lg:relative z-50 top-16 lg:top-0
      `}>
        <div className="hidden lg:flex h-16 items-center border-b border-neutral-200 px-6 shrink-0">
          <h1 className="text-xl font-bold text-forest-700">DPD Admin</h1>
        </div>
        
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-forest-50 text-forest-700"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-4 shrink-0">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="mx-auto max-w-6xl pb-20">
          {children}
        </div>
      </main>
    </div>
  );
}