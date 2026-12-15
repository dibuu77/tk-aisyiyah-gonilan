
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import Hero from "./_components/Hero";
import About from "./_components/About";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Mengambil data dari Django API
async function getData(endpoint) {
  try {
    if (!API_URL) {
      console.error("NEXT_PUBLIC_API_URL belum dikonfigurasi");
      return [];
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Gagal mengambil data: ${endpoint}`);
    }

    const result = await response.json();

    return Array.isArray(result)
      ? result
      : result.results || [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

// Konten utama homepage
async function HomeContent() {
  // Menunggu request pengguna sebelum mengambil data dinamis
  await connection();

  const [berita, semuaAgenda] = await Promise.all([
    getData("/api/berita/?page=1"),
    getData("/api/agenda/"),
  ]);

  const sekarang = new Date();

  const agenda = semuaAgenda
    .filter(
      (item) =>
        item.waktu_mulai &&
        new Date(item.waktu_mulai) >= sekarang
    )
    .sort(
      (a, b) =>
        new Date(a.waktu_mulai) -
        new Date(b.waktu_mulai)
    )
    .slice(0, 3);

  return (
    <main>
      {/* HERO */}
      <Hero />

      {/* PROFIL SINGKAT */}
      <About />

      {/* PROGRAM UNGGULAN */}

      {/* BERITA TERBARU */}
      <section className="bg-gray-50 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <p className="font-bold tracking-widest text-[#246b45]">
              INFORMASI SEKOLAH
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-800">
              Berita Terbaru
            </h2>

            <p className="mt-3 text-gray-500">
              Informasi dan kegiatan terbaru TK Aisyiyah Gonilan.
            </p>
          </div>

          {berita.length === 0 ? (
            <p className="text-center text-gray-500">
              Belum ada berita yang diterbitkan.
            </p>
          ) : (
            <div className="grid gap-7 md:grid-cols-3">
              {berita.slice(0, 3).map((item) => (
                <Link
                  key={item.slug}
                  href={`/berita/${item.slug}`}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {item.gambar_sampul && (
                    <img
                      src={item.gambar_sampul}
                      alt={item.judul}
                      className="h-52 w-full object-cover"
                    />
                  )}

                  <div className="p-6">
                    <p className="text-sm text-gray-500">
                      {item.tanggal_terbit
                        ? new Date(
                            item.tanggal_terbit
                          ).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : ""}
                    </p>

                    <h3 className="mt-3 text-xl font-bold text-gray-800">
                      {item.judul}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-500">
                      {item.ringkasan}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href="/berita"
              className="font-semibold text-[#246b45] hover:underline"
            >
              Lihat Semua Berita →
            </Link>
          </div>
        </div>
      </section>

      {/* AGENDA MENDATANG */}
      <section className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <p className="font-bold tracking-widest text-[#246b45]">
              KEGIATAN SEKOLAH
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-800">
              Agenda Mendatang
            </h2>

            <p className="mt-3 text-gray-500">
              Jadwal kegiatan dan aktivitas TK Aisyiyah Gonilan.
            </p>
          </div>

          {agenda.length === 0 ? (
            <p className="text-center text-gray-500">
              Belum ada agenda mendatang.
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {agenda.map((item, index) => (
                <article
                  key={item.id || index}
                  className="rounded-2xl border border-gray-100 p-7 shadow-sm"
                >
                  <p className="font-semibold text-[#246b45]">
                    {new Date(
                      item.waktu_mulai
                    ).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>

                  <h3 className="mt-4 text-xl font-bold text-gray-800">
                    {item.nama_kegiatan}
                  </h3>

                  <p className="mt-3 text-sm text-gray-500">
                    {item.tempat}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-gray-600">
                    {item.keterangan}
                  </p>
                </article>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href="/agenda"
              className="font-semibold text-[#246b45] hover:underline"
            >
              Lihat Semua Agenda →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

// Halaman utama dengan Suspense
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p className="text-gray-500">
            Memuat halaman...
          </p>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
