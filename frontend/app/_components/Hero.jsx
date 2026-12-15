
import Image from "next/image";

export default function Hero() {
  return (
    <section
      id="beranda"
      className="relative w-full h-[600px] md:h-[700px] lg:h-[calc(100vh-115px)] min-h-[550px] overflow-hidden"
    >
      {/* BACKGROUND IMAGE */}
      <Image
        src="/images/hero.jpeg"
        alt="Kegiatan belajar anak TK Aisyiyah"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-black/10" />

      {/* CONTENT - KIRI TENGAH */}
      <div className="relative z-10 h-full w-full flex items-center">
        <div className="w-full px-6 md:px-12 lg:px-20 xl:px-24">
          <p className="text-sm md:text-base font-semibold tracking-[0.25em] uppercase text-[#f5d99b] mb-5">
            Ruang untuk Bertumbuh
          </p>

          <h1 className="max-w-4xl text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-[1.1]">
            Belajar dengan Gembira,
            <br />
            Bertumbuh dengan Bermakna.
          </h1>

          <p className="max-w-2xl mt-6 text-base md:text-xl text-white/90 leading-relaxed">
            Menciptakan lingkungan belajar yang menyenangkan,
            islami, dan penuh kasih untuk mendukung setiap
            langkah tumbuh kembang anak.
          </p>
        </div>
      </div>
    </section>
  );
}
