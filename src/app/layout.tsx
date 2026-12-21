import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  title: `${siteConfig.name} | Class 6–12 Notes, Homework & Online Tests`,
  description: siteConfig.tagline,
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#312e81",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
        {siteConfig.adsense.enabled &&
          siteConfig.adsense.publisherId &&
          !siteConfig.adsense.publisherId.includes("XXXX") && (
            <Script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${siteConfig.adsense.publisherId}`}
              crossOrigin="anonymous"
              strategy="afterInteractive"
            />
          )}
        {children}
      </body>
    </html>
  );
}
