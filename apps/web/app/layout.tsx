import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "../lib/i18n/LanguageContext"; // <-- Changed to relative path

export const metadata: Metadata = {
  title: "DPD Agro Fresh",
  description: "Wholesale agricultural produce enquiries and quotations.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}