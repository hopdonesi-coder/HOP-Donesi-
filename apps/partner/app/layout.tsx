import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOP PARTNER | HOP Donesi",
  description: "Partnerski portal za restorane i prodavnice.",
};

export default function PartnerLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="bs"><body>{children}</body></html>;
}
