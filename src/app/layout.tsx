import type { Metadata } from "next";
import { Oswald, Courier_Prime, VT323 } from "next/font/google";
import "./globals.css";

const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", weight: ["400", "500", "600", "700"] });
const courier = Courier_Prime({ subsets: ["latin"], variable: "--font-courier", weight: ["400", "700"] });
const vt323 = VT323({ subsets: ["latin"], variable: "--font-vt323", weight: ["400"] });

export const metadata: Metadata = {
  title: "THE BOYS RPG — Ministério de Contenção",
  description: "Mesa multiplayer para The Boys RPG, Segunda Temporada.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${oswald.variable} ${courier.variable} ${vt323.variable}`}>
      <body className="bg-concrete text-steel font-body min-h-screen bg-grain bg-grain">
        {children}
      </body>
    </html>
  );
}
