import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import './global.css'
import { Analytics } from '@vercel/analytics/react';
import { StorageCleanupOnExit } from '@/components/StorageCleanupOnExit';

const inter = Inter({ subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "LLM Security Lab",
    template: "%s | LLM Security Labs"
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
        />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1e293b" />
        <meta name="msapplication-TileColor" content="#1e293b" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
      </head>
      <body className={inter.className}>
        <StorageCleanupOnExit />
        <main className="min-h-screen bg-gray-50">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
