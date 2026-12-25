
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getApiBaseUrl, getPublicImageUrl } from "../../../lib/api";

async function getBerita(slug) {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const response = await fetch(
      `${apiUrl}/api/berita/${encodeURIComponent(slug)}/`,
      { cache: "no-store" }
    );

    if (response.status === 404) return null;

    if (!response.ok) {
      throw new Error("Gagal mengambil detail berita.");
    }

    const result = await response.json();

    return result.status === "success" ? result.data : result;
  } catch (error) {
    console.error("Gagal mengambil detail berita:", error);
    throw error;
  }
}

async function getBeritaLainnya(slug) {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}/api/berita/?page=1`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Gagal mengambil berita terkait.");
    const result = await response.json();
    const items = Array.isArray(result?.results) ? result.results : [];
    return items.filter((item) => item.slug !== slug).slice(0, 3);
  } catch (error) {
    console.error("Gagal mengambil berita terkait:", error);
    return null;
  }
}

function getImageUrl(path) {
  return getPublicImageUrl(path);
}

async function DetailBeritaContent({ params }) {
  const { slug } = await params;
  const [berita, beritaLainnya] = await Promise.all([
    getBerita(slug),
    getBeritaLainnya(slug),
  ]);

  if (!berita) notFound();

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HEADER */}
      <section className="page-banner px-6 py-16 text-white">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/berita"
            className="text-sm text-green-200 hover:text-white"
          >
            ← Kembali ke Berita
          </Link>

          <h1 className="mt-8 text-3xl font-extrabold leading-tight md:text-5xl">
            {berita.judul}
          </h1>

          <p className="mt-5 leading-relaxed text-green-50">
            {berita.ringkasan}
          </p>
        </div>
      </section>

      {/* ARTICLE */}
      <article className="mx-auto max-w-4xl px-6 py-16">
        {berita.gambar_sampul && berita.kredit_gambar && (
          <div className="relative mb-10 h-[280px] overflow-hidden rounded-[28px] shadow-lg sm:h-[420px]">
            <Image
              src={getImageUrl(berita.gambar_sampul)}
              alt={berita.judul}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              unoptimized
              className="object-cover"
            />
          </div>
        )}
        <div className="whitespace-pre-line text-base leading-8 text-gray-700 md:text-lg">
          {berita.isi}
        </div>

        <div className="mt-12 border-t border-gray-200 pt-8">
          <Link
            href="/berita"
            className="inline-block rounded-full bg-[#246b45] px-7 py-3 font-semibold text-white hover:bg-[#194f32]"
          >
            ← Kembali ke Semua Berita
          </Link>
        </div>

        <section className="mt-14 border-t border-gray-200 pt-8">
          <h2 className="text-2xl font-bold text-gray-800">Berita lainnya</h2>
          {beritaLainnya === null ? (
            <p role="status" className="mt-4 text-red-700">
              Berita lainnya belum dapat dimuat.
            </p>
          ) : beritaLainnya.length === 0 ? (
            <p className="mt-4 text-gray-600">Belum ada berita lainnya.</p>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {beritaLainnya.map((item) => (
                <li key={item.slug} className="rounded-xl border bg-white p-4">
                  <Link
                    href={`/berita/${item.slug}`}
                    className="font-semibold text-[#246b45] hover:underline"
                  >
                    {item.judul}
                  </Link>
                  <p className="mt-2 text-sm text-gray-600">{item.ringkasan}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>
    </main>
  );
}

export default function DetailBeritaPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Memuat detail berita...
        </div>
      }
    >
      <DetailBeritaContent params={params} />
    </Suspense>
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const berita = await getBerita(slug);

  return {
    title: berita?.judul || "Detail Berita",
    description: berita?.ringkasan || "Berita TK Aisyiyah Gonilan.",
  };
}
