import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const inter = Inter({ subsets: ["latin"] });

const SITE_URL = "https://inversionesbedoya.vercel.app";
const LOGO_URL = `${SITE_URL}/logo-bedoya.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Inversiones Bedoya - Tu tienda virtual",
  description:
    "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible. Inversiones Bedoya.",
  keywords: ["tienda virtual", "crédito", "juguetería", "electrónicos", "hogar", "cocina", "Inversiones Bedoya"],
  authors: [{ name: "Inversiones Bedoya" }],
  creator: "Inversiones Bedoya",
  publisher: "Inversiones Bedoya",
  icons: {
    icon: [{ url: LOGO_URL, type: "image/png" }],
    apple: [{ url: LOGO_URL, sizes: "180x180", type: "image/png" }],
    shortcut: [LOGO_URL],
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: SITE_URL,
    siteName: "Inversiones Bedoya",
    title: "Inversiones Bedoya - Tu tienda virtual",
    description:
      "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible.",
    images: [
      {
        url: LOGO_URL,
        width: 1200,
        height: 630,
        alt: "Inversiones Bedoya - Tu tienda virtual",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inversiones Bedoya - Tu tienda virtual",
    description:
      "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible.",
    images: [LOGO_URL],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <SiteHeader />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}