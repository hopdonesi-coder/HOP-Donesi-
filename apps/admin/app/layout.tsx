import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOP ADMIN | HOP Donesi",
  description: "Centralni operativni i administrativni radni prostor platforme HOP Donesi.",
};

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="bs"><body>{children}</body></html>;
}
