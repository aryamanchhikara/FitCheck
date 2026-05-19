import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeToggle } from "@/components/theme-toggle";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FitCheck — should you buy it?",
  description: "Upload any clothing item and get an honest stylist's take on whether it belongs in your closet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[#1a1a1a] dark:bg-[#0f0f0f] dark:text-[#e5e5e5]">
        <header className="fixed top-0 right-0 p-4 z-50">
          <ThemeToggle />
        </header>
        {children}
      </body>
    </html>
  );
}
