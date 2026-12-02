import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DPD Agro Fresh",
  description: "Wholesale agricultural produce enquiries and quotations.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* Added suppressHydrationWarning here */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}