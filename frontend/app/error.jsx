"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, retry }) {
  useEffect(() => {
    console.error("Halaman gagal dimuat:", error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#fffaf0] px-6 py-16">
      <section
        role="alert"
        className="w-full max-w-xl rounded-[28px] border border-[#f3d9bd] bg-white p-8 text-center shadow-xl shadow-amber-900/5 sm:p-10"
      >
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-[22px] bg-[#fff0d2] text-3xl text-[#ca8a1b]">
          ✦
        </span>
        <h1 className="mt-5 text-2xl font-black text-[#234a35]">
          Halamannya belum bisa dibuka
        </h1>
        <p className="mt-3 leading-7 text-[#66766b]">
          Coba lagi sebentar lagi. Kalau API belum menyala, jalankan backend
          terlebih dahulu.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="min-h-11 rounded-full bg-[#18764d] px-5 font-bold text-white transition hover:bg-[#12583b]"
          >
            Coba lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full bg-[#eaf4e9] px-5 font-bold text-[#18764d] transition hover:bg-[#d9ecd8]"
          >
            Ke beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
