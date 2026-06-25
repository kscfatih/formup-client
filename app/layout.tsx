import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/lib/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { InstallPrompt } from "@/components/shared/InstallPrompt";
import { OfflineIndicator } from "@/components/shared/OfflineIndicator";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FormUp+ - Spor Salonu Yönetim Sistemi",
  description: "Modern spor salonu yönetim ve antrenman takip uygulaması",
  manifest: "/api/manifest",
  themeColor: "#24ded3",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FormUp+",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          <OfflineIndicator />
          {children}
          <InstallPrompt />
          <Toaster position="top-center" richColors />
        </QueryProvider>
      </body>
    </html>
  );
}
