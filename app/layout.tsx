import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SmoothScroll from "@/frontend/components/SmoothScroll";
import CartProvider from "@/frontend/components/CartProvider";
import VisibilityTitle from "@/frontend/components/VisibilityTitle";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Supaside",

  description: "Discover best brands in south africa",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({
  children,
  modal,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <Analytics />
      <SpeedInsights />
      <body className="min-h-full font-sans tracking-tight flex flex-col">
        <VisibilityTitle />
        <SmoothScroll />
        {process.env.NODE_ENV === "production" && (
          <Script
            src="https://cdn.visitors.now/v.js"
            data-token="1c160c9a-d0fa-4abd-a8e6-f82159dab637"
            strategy="afterInteractive"
          />
        )}
        <CartProvider>
          {children}
          {modal}
        </CartProvider>
      </body>
    </html>
  );
}
