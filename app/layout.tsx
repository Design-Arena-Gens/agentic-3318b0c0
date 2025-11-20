import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "LinkedIn Post Agent",
  description: "Craft high-converting LinkedIn posts with an AI-inspired strategy engine."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-slate-950">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
