import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { SerwistProvider } from "@/providers/serwist-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Taskry — Minimalist Weekly Planner",
    template: "%s | Taskry",
  },
  description:
    "Minimalist, privacy-focused, offline-capable weekly task planner backed by GitHub JSON storage.",
  applicationName: "Taskry",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <SerwistProvider>
          <ThemeProvider>
            {children}
            <Toaster position="bottom-right" richColors />
          </ThemeProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
