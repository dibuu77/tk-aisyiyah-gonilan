
export default function Footer() {
  const links = [
    { label: "Beranda", href: "/" },
    { label: "Profil Sekolah", href: "/profil" },
    { label: "Pengurus", href: "/pengurus" },
    { label: "Layanan", href: "/layanan" },
    { label: "Berita", href: "/berita" },
    { label: "Agenda", href: "/agenda" },
    { label: "Kontak", href: "/kontak" },
  ];

  return (
    <footer className="bg-[#174b32] text-white">
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-8">

        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* IDENTITAS SEKOLAH */}
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white font-extrabold text-xl text-[#246b45]">
                A
              </div>

              <div>
                <h2 className="text-lg font-extrabold">
                  TK AISYIYAH
                </h2>
                <p className="text-[10px] tracking-[0.18em] text-green-100">
                  GONILAN
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-green-100">
              Menjadi tempat anak tumbuh, belajar, bermain,
              dan mengembangkan potensi diri dalam lingkungan
              yang nyaman dan menyenangkan.
            </p>
          </div>

          {/* NAVIGASI */}
          <div>
            <h3 className="mb-5 text-lg font-bold">
              Navigasi
            </h3>

            <ul className="space-y-3 text-sm text-green-100">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition hover:text-[#f0a34a]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* KONTAK */}
          <div>
            <h3 className="mb-5 text-lg font-bold">
              Hubungi Kami
            </h3>

            <ul className="space-y-4 text-sm text-green-100">
              <li className="flex items-start gap-3">
                <span>📍</span>
                <span>Tuwak RT 01 RW 02, Desa Gonilan, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah.</span>
              </li>

              <li className="flex items-center gap-3">
                <span>📞</span>
                <a
                  href="tel:+6281234567890"
                  className="transition hover:text-[#f0a34a]"
                >
                  +62 812-3456-7890
                </a>
              </li>

              <li className="flex items-center gap-3">
                <span>✉️</span>
                <a
                  href="mailto:info@tkaisyiyah.sch.id"
                  className="transition hover:text-[#f0a34a]"
                >
                  info@tkaisyiyah.sch.id
                </a>
              </li>
            </ul>
          </div>

          {/* MEDIA SOSIAL */}
          <div>
            <h3 className="mb-5 text-lg font-bold">
              Media Sosial
            </h3>

            <p className="mb-5 text-sm leading-relaxed text-green-100">
              Ikuti aktivitas dan informasi terbaru dari
              TK Aisyiyah melalui media sosial kami.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 font-bold transition hover:bg-[#f0a34a]"
              >
                IG
              </a>

              <a
                href="#"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 font-bold transition hover:bg-[#f0a34a]"
              >
                f
              </a>
            </div>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/20 pt-7 sm:flex-row">
          <p className="text-center text-xs text-green-100 sm:text-sm">
            © 2026 TK Aisyiyah Bustanul Athfal Gonilan.
            All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
