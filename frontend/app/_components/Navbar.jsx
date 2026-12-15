"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const links = [
  { label: "Beranda", href: "/" },
  { label: "Profil", href: "/profil" },
  { label: "Pengurus", href: "/pengurus" },
  { label: "Layanan", href: "/layanan" },
  { label: "Berita", href: "/berita" },
  { label: "Agenda", href: "/agenda" },
  { label: "Kontak", href: "/kontak" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navClass =
    "inline-flex h-14 items-center justify-center px-4 text-[15px] font-semibold text-[#333a34] whitespace-nowrap transition-colors duration-200 hover:bg-[#246b45] hover:text-white";

  return (
    <header className="sticky top-0 z-50 w-full bg-[#fffdf7] border-b border-[#e9e6dc] shadow-sm">
      <nav className="w-full px-5 lg:px-8">
        <div className="min-h-[95px] flex items-center">
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="relative w-[65px] h-[65px] lg:w-[80px] lg:h-[80px]">
              <Image
                src="/images/logo.jpg"
                alt="Logo TK Aisyiyah Gonilan"
                fill
                priority
                sizes="80px"
                className="object-contain"
              />
            </div>

            <div>
              <h1 className="text-xl lg:text-2xl font-bold text-[#203e2c] whitespace-nowrap">
                TK AISYIYAH
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mt-1">
                Gonilan
              </p>
            </div>
          </Link>

          {/* DESKTOP MENU */}
          <div className="hidden xl:flex items-center ml-auto">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={navClass}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* MOBILE BUTTON */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="xl:hidden ml-auto text-3xl text-[#246b45] p-2"
          >
            {open ? "×" : "☰"}
          </button>
        </div>

        {/* MOBILE MENU */}
        {open && (
          <div
            id="mobile-navigation"
            className="xl:hidden border-t border-gray-200 py-4"
          >
            <div className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center min-h-12 px-5 text-base font-semibold text-[#333a34] hover:bg-[#246b45] hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}