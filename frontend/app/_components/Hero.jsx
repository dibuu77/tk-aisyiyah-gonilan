import Image from "next/image";
import Link from "next/link";
import { getPublicImageUrl } from "../../lib/api";

export default function Hero({ profil }) {
  const verifiedImage =
    profil?.kredit_gambar && profil?.gambar_utama
      ? getPublicImageUrl(profil.gambar_utama)
      : null;
  const image = verifiedImage || "/images/hero.jpeg";

  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_12%_10%,#fff0c4_0,transparent_29%),radial-gradient(ellipse_at_90%_88%,#dcefe4_0,transparent_32%),linear-gradient(135deg,#fffaf0_0%,#f3f9ed_56%,#fff7e8_100%)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-8 h-56 w-56 rounded-full border-[28px] border-[#ffd166]/35" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-10 left-[43%] h-10 w-10 rotate-12 rounded-xl bg-[#ff8b72]/25" />
      <div className="mx-auto grid min-h-[560px] max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 md:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        <div className="enter-up relative z-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#f1dda5] bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#85621c] shadow-sm sm:text-sm">
            <span aria-hidden="true" className="text-[#ff8b72]">✦</span>
            Pendidikan Anak Usia Dini
          </p>
          <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-[#1d5138] sm:text-5xl lg:text-[3.7rem]">
            {profil?.nama || (
              <>
                Belajar, bermain,
                <span className="text-[#f08b47]"> tumbuh ceria!</span>
              </>
            )}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#586c5e] sm:text-lg">
            {profil?.tagline ||
              profil?.tentang ||
              "Lembaga pendidikan anak usia dini yang mencetak generasi taqwa."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/profil"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#18764d] px-6 font-bold text-white shadow-lg shadow-green-900/15 transition hover:-translate-y-0.5 hover:bg-[#12583b]"
            >
              Kenali sekolah <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/layanan"
              className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#d6e7d5] bg-white/80 px-6 font-bold text-[#276344] transition hover:-translate-y-0.5 hover:border-[#18764d] hover:bg-white"
            >
              Lihat program
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#607567]">
            <span><span className="mr-2 text-[#ff8b72]">●</span>Belajar</span>
            <span><span className="mr-2 text-[#f4bd38]">●</span>Bermain</span>
            <span><span className="mr-2 text-[#64a878]">●</span>Bertumbuh</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
          <div aria-hidden="true" className="float-gently absolute -left-3 top-8 z-20 grid h-16 w-16 place-items-center rounded-[22px] bg-[#ffd166] text-3xl shadow-lg sm:-left-5 sm:h-[76px] sm:w-[76px]">
            ✿
          </div>
          <div className="float-gently absolute -right-2 bottom-20 z-20 rounded-2xl bg-white px-4 py-3 shadow-xl sm:-right-5" style={{ animationDelay: "1s" }}>
            <p className="text-xs font-semibold text-[#87958b]">Senyum hari ini</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#18764d]">Mulai dari sini <span aria-hidden="true">☺</span></p>
          </div>
          <div className="relative rounded-[34px] bg-white p-2.5 shadow-[0_28px_70px_rgba(29,81,56,0.2)] ring-1 ring-white/80 sm:rounded-[42px] sm:p-3">
            <div className="relative aspect-[1.18] overflow-hidden rounded-[27px] bg-[#dcefe4] sm:rounded-[34px]">
              <Image
                src={image}
                alt={`Gedung ${profil?.nama || "TK Aisyiyah Gonilan"}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                unoptimized
                className="object-cover transition-transform duration-700 hover:scale-[1.04]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#173e2c]/80 to-transparent px-5 pb-5 pt-16 text-white sm:px-7 sm:pb-7">
                <p className="text-sm font-bold sm:text-base">Salam hangat dari Gonilan</p>
                <p className="mt-1 text-xs text-white/80">
                  {verifiedImage
                    ? "Foto sekolah"
                    : "Foto proyek · sumber dan izin menunggu konfirmasi"}
                </p>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="absolute -bottom-5 left-14 -z-10 h-24 w-24 rounded-full bg-[#ff8b72]/35 blur-xl" />
          <div aria-hidden="true" className="absolute -right-6 top-1/4 -z-10 h-28 w-28 rounded-full bg-[#9bd1a9]/50 blur-2xl" />
        </div>
      </div>
    </section>
  );
}
