import type { Metadata } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}