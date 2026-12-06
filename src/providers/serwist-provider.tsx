"use client";

import type { ReactNode } from "react";
import { SerwistProvider as BaseSerwistProvider } from "@serwist/turbopack/react";

interface SerwistProviderProps {
  children: ReactNode;
}

/** Registers the Serwist PWA service worker in production builds. */
export function SerwistProvider({ children }: SerwistProviderProps) {
  return (
    <BaseSerwistProvider
      swUrl="/serwist/sw.js"
      disable={process.env.NODE_ENV === "development"}
    >
      {children}
    </BaseSerwistProvider>
  );
}
