import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shortlink | URL Shortener",
  description: "Create short links with custom aliases and track their clicks.",
  icons: { icon: "/mark.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={GeistSans.className}>{children}</body></html>;
}
