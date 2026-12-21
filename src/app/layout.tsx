import type { Metadata } from "next";
import { Libre_Franklin } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

// Une seule famille, celle des formulaires, des reçus et des registres imprimés (docs/direction-design.md).
const franklin = Libre_Franklin({ variable: "--font-franklin", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${site.nom}, ${site.slogan.charAt(0).toLowerCase()}${site.slogan.slice(1)}`, template: `%s, ${site.nom}` },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${franklin.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
