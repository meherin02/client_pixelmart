import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PixelMart — Digital goods, thoughtfully made",
  description: "Discover and support independent creators on PixelMart.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

