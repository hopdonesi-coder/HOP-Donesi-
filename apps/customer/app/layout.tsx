import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOP KUPAC | HOP Donesi",
  description: "Istražite ponudu partnera i naručite dostavu na jednoj platformi.",
  applicationName: "HOP KUPAC",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#17123B",
};

export default function CustomerLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="bs">
      <body>{children}</body>
    </html>
  );
}
