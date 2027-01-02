import type { Metadata } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Libalnna - Plataforma de Estadísticas",
  description: "Estadísticas, resultados y calendario oficial de la liga Libalnna.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${barlowCondensed.variable}`}>
      {/* Ajuste Móvil: Se agregó pb-20 md:pb-0 para que el contenido respire sobre la App Bar flotante */}
      <body className="font-sans antialiased bg-libalnna-light text-libalnna-dark min-h-screen pb-20 md:pb-0">
        <Navbar />
        {children}
      </body>
    </html>
  );
}