import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import { MarketplaceProvider } from "@/components/marketplace-context";
import "./globals.css";

const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });
const dm = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });

export const metadata: Metadata = {
  title: { default: "PixelMart — Digital goods, thoughtfully made", template: "%s · PixelMart" },
  description: "A curated multi-vendor marketplace for website templates, UI kits, source code, graphics, illustrations, e-books, and presentation templates.",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${space.variable} ${dm.variable}`}>
      <body>
        <MarketplaceProvider>
          {children}
        </MarketplaceProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
