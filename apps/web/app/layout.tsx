import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOP Donesi | Lokalna dostava",
  description: "HOP Donesi povezuje kupce, restorane, prodavnice i dostavljače.",
};

export default function WebLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="bs"><body>{children}</body></html>;
}
