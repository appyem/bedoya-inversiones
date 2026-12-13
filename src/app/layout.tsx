import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const inter = Inter({ subsets: ["latin"] });

// ⚠️ ASEGÚRESE DE QUE ESTA URL SEA LA REAL DE SU DESPLIEGUE EN VERCEL
const SITE_URL = "https://inversionesbedoya.vercel.app"; 

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Inversiones Bedoya - Tu tienda virtual",
    template: "%s | Inversiones Bedoya",
  },
  description: "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible.",
  keywords: ["tienda virtual", "crédito", "juguetería", "electrónicos", "hogar", "cocina", "Inversiones Bedoya"],
  authors: [{ name: "Inversiones Bedoya" }],
  creator: "Inversiones Bedoya",
  publisher: "Inversiones Bedoya",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [{ url: "/logo-bedoya.png", type: "image/png" }],
    shortcut: ["/logo-bedoya.png"],
    apple: [{ url: "/logo-bedoya.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: SITE_URL,
    siteName: "Inversiones Bedoya",
    title: "Inversiones Bedoya - Tu tienda virtual",
    description: "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible.",
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Inversiones Bedoya - Tu tienda virtual",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inversiones Bedoya - Tu tienda virtual",
    description: "Juguetería, Electrónicos, Hogar, Cocina y más.",
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export const viewport: Viewport = {
  themeColor: "#1e3a5f",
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