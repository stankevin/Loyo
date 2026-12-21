import type { Metadata } from "next";
import { DM_Sans, Inter } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

// Inter pour le texte, DM Sans pour les titres (comme la maquette Banani).
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${site.nom} · ${site.slogan}`, template: `%s · ${site.nom}` },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
