import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://tienda-bedoya.vercel.app"),
  title: "Inversiones Bedoya - Tu tienda virtual",
  description:
    "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible. Inversiones Bedoya.",
  keywords: ["tienda virtual", "crédito", "juguetería", "electrónicos", "hogar", "cocina", "Inversiones Bedoya"],
  authors: [{ name: "Inversiones Bedoya" }],
  creator: "Inversiones Bedoya",
  publisher: "Inversiones Bedoya",
  icons: {
    icon: [{ url: "/logo-bedoya.png", type: "image/png" }],
    apple: [{ url: "/logo-bedoya.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "https://tienda-bedoya.vercel.app",
    siteName: "Inversiones Bedoya",
    title: "Inversiones Bedoya - Tu tienda virtual",
    description:
      "Juguetería, Electrónicos, Hogar, Cocina y más. Productos físicos con opción de crédito flexible.",
    images: [
      {
        url: "/logo-bedoya.png",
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
    images: ["/logo-bedoya.png"],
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