import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOP DRIVER | HOP Donesi",
  description: "Mobilno prilagođen radni prostor za HOP dostavljače.",
};

export default function DriverLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="bs"><body>{children}</body></html>;
}
