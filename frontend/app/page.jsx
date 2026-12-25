import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Sparkles,
} from "lucide-react";

import About from "./_components/About";
import Hero from "./_components/Hero";
import { getApiBaseUrl, getPublicImageUrl } from "../lib/api";

async function getData(endpoint) {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}${endpoint}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`API request gagal: ${endpoint} (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

function getArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getImageUrl(path) {
  return getPublicImageUrl(path);
}

function formatTanggal(value) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const statisticStyles = [
  { Icon: BookOpen, tone: "bg-[#e6f4e8] text-[#18764d]" },
  { Icon: Sparkles, tone: "bg-[#fff0d0] text-[#d68c17]" },
  { Icon: CalendarDays, tone: "bg-[#ffe8e1] text-[#e56e55]" },
];

async function HomeContent() {
  await connection();
  const [profil, layananData, beritaData, agendaData] = await Promise.all([
    getData("/api/profil/"),
    getData("/api/layanan/"),
    getData("/api/berita/?page=1"),
    getData("/api/agenda/?waktu=akan-datang"),
  ]);
  const layanan = getArray(layananData)
    .filter((item) => !item.nama?.startsWith("[DEMO]"))
    .slice(0, 3);
  const berita = getArray(beritaData)
    .filter((item) => !item.judul?.startsWith("[DEMO]"))
    .slice(0, 3);
  const agenda = getArray(agendaData)
    .filter((item) => !item.nama_kegiatan?.startsWith("[DEMO]"))
    .slice(0, 3);
  const statistik = [1, 2, 3]
    .map((number) => ({
      label: profil?.[`statistik_${number}_label`],
      value: profil?.[`statistik_${number}_nilai`],
    }))
    .filter(
      (item) =>
        item.label &&
        item.label !== "Data demo" &&
        item.value &&
        item.value !== "Belum tersedia"
    );
  const hasError = [profil, layananData, beritaData, agendaData].some(
    (value) => value === null
  );

  return (
    <main>
      {hasError && (
        <p role="status" className="mx-auto mt-5 max-w-7xl rounded-2xl border border-[#f4d0c4] bg-[#fff1ec] px-5 py-3 text-center text-sm font-medium text-[#914b37] sm:mx-6 lg:mx-auto">
          Sebagian data belum termuat. Silakan coba lagi sebentar lagi.
        </p>
      )}
      <Hero profil={profil} />
      <About profil={profil} />

      {statistik.length > 0 && (
        <section className="relative z-10 -mt-5 px-5 pb-10 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-3">
          {statistik.map((item, index) => {
            const { Icon, tone } = statisticStyles[index];
            return (
              <article
                key={index}
                className="card-lift rounded-[26px] border border-white bg-white p-5 shadow-[0_12px_35px_rgba(27,62,43,0.08)] sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}>
                    <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#849286]">
                      {item.label || `Info ${index + 1}`}
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#264c37]">
                      {item.value || "Menunggu konfirmasi"}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        </section>
      )}

      <section className="bg-[#fffaf0] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-extrabold tracking-[0.18em] text-[#e28a4b]">
                ✦ TUMBUH BERSAMA
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#234a35] sm:text-4xl">
                Layanan dan Program
              </h2>
            </div>
            <Link href="/layanan" className="group inline-flex items-center gap-2 font-bold text-[#18764d]">
              Semua program <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {layananData === null ? (
            <p role="status" className="text-red-700">
              Layanan gagal dimuat.
            </p>
          ) : layanan.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-6 text-gray-600">
              Data layanan menunggu konfirmasi pihak sekolah.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {layanan.map((item, index) => {
                const tones = [
                  "bg-[#e9f4e8] text-[#27734d]",
                  "bg-[#fff0d2] text-[#c88716]",
                  "bg-[#ffe9e2] text-[#dd7056]",
                ];
                return (
                  <article
                    key={item.id}
                    className="card-lift group rounded-[28px] border border-[#edf0e7] bg-white p-6 shadow-[0_10px_30px_rgba(27,62,43,0.06)]"
                  >
                    <span className={`mb-5 grid h-14 w-14 place-items-center rounded-[20px] ${tones[index % tones.length]}`}>
                      <Sparkles size={25} aria-hidden="true" />
                    </span>
                    <h3 className="text-xl font-extrabold text-[#254a36]">{item.nama}</h3>
                    <p className="mt-3 min-h-12 leading-6 text-[#66766b]">{item.ringkasan}</p>
                    <Link
                      href={`/layanan/${item.slug}`}
                      className="mt-5 inline-flex items-center gap-2 font-bold text-[#18764d]"
                    >
                      Kenali program <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#fff0e9] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-extrabold tracking-[0.18em] text-[#df745b]">
                CERITA KITA
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#234a35] sm:text-4xl">
                Berita Terbaru
              </h2>
            </div>
            <Link href="/berita" className="group inline-flex items-center gap-2 font-bold text-[#18764d]">
              Semua berita <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {beritaData === null ? (
            <p role="status" className="text-red-700">Berita gagal dimuat.</p>
          ) : berita.length === 0 ? (
            <p className="text-gray-600">Belum ada berita untuk ditampilkan.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {berita.map((item) => (
                <article key={item.slug} className="card-lift overflow-hidden rounded-[26px] border border-white bg-white shadow-[0_10px_30px_rgba(27,62,43,0.07)]">
                  {item.gambar_sampul && item.kredit_gambar && (
                    <div className="relative h-48 overflow-hidden">
                      <Image
                        src={getImageUrl(item.gambar_sampul)}
                        alt={item.judul}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="mt-3 text-xl font-extrabold text-[#254a36]">{item.judul}</h3>
                    <p className="mt-3 line-clamp-3 leading-6 text-[#66766b]">
                      {item.ringkasan}
                    </p>
                    <Link
                      href={`/berita/${item.slug}`}
                      className="mt-5 inline-flex items-center gap-2 font-bold text-[#18764d]"
                    >
                      Baca cerita <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[linear-gradient(135deg,#f4f9ef_0%,#fffaf0_52%,#fff2e4_100%)] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-extrabold tracking-[0.18em] text-[#c88716]">
                CATAT DI KALENDER
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#234a35] sm:text-4xl">
                Agenda Mendatang
              </h2>
            </div>
            <Link href="/agenda" className="group inline-flex items-center gap-2 font-bold text-[#18764d]">
              Semua agenda <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {agendaData === null ? (
            <p role="status" className="text-red-700">Agenda gagal dimuat.</p>
          ) : agenda.length === 0 ? (
            <p className="text-gray-600">
              Belum ada agenda mendatang yang terverifikasi.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {agenda.map((item) => (
                <article key={item.id} className="card-lift rounded-[26px] border border-[#e7eee5] bg-white p-6 shadow-sm">
                  <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#fff0d2] text-[#c88716]">
                    <CalendarDays size={22} aria-hidden="true" />
                  </span>
                  <p className="font-bold text-[#18764d]">
                    {formatTanggal(item.waktu_mulai)}
                  </p>
                  <h3 className="mt-3 text-xl font-extrabold text-[#254a36]">{item.nama_kegiatan}</h3>
                  <p className="mt-2 text-[#66766b]">{item.tempat}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p>Memuat halaman…</p>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
