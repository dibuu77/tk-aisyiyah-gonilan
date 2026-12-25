
import { Geist, Geist_Mono } from "next/font/google";

import Navbar from "./_components/Navbar";
import Footer from "./_components/Footer";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "TK Aisyiyah Gonilan",
    template: "%s | TK Aisyiyah Gonilan",
  },
  description:
    "Profil, program, berita, dan informasi TK Aisyiyah Gonilan.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
