"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
  const pathname = usePathname();

  function navClass(href) {
    const active =
      href === "/"
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);
    return `inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
      active
        ? "bg-[#18764d] text-white shadow-md shadow-green-900/15"
        : "text-[#42574a] hover:bg-[#eaf4e9] hover:text-[#12583b]"
    }`;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e7eee5] bg-white/95 shadow-[0_8px_24px_rgba(27,62,43,0.06)] backdrop-blur-md">
      <nav className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[78px] items-center">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="relative h-[52px] w-[52px] overflow-hidden rounded-full bg-white ring-1 ring-[#dcebd9] transition-transform group-hover:rotate-[-4deg] sm:h-[58px] sm:w-[58px]">
              <Image
                src="/images/logo-tk-aisyiyah-gonilan-baru.jpg"
                alt="Logo TK Aisyiyah Gonilan"
                fill
                priority
                sizes="80px"
                className="object-contain p-0.5"
              />
            </div>

            <div>
              <h1 className="whitespace-nowrap text-lg font-extrabold tracking-tight text-[#1d5138] sm:text-xl">
                TK AISYIYAH
              </h1>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#849286]">
                Gonilan
              </p>
            </div>
          </Link>

          <div className="ml-auto hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={navClass(link.href)}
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
            className="ml-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#eaf4e9] text-2xl text-[#18764d] transition hover:bg-[#d9ecd8] lg:hidden"
          >
            {open ? "×" : "☰"}
          </button>
        </div>

        {open && (
          <div
            id="mobile-navigation"
            className="border-t border-[#edf1e9] py-3 lg:hidden"
          >
            <div className="grid gap-1 sm:grid-cols-2">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`${navClass(link.href)} h-12 justify-start rounded-2xl px-4`}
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