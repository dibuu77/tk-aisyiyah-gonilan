import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ImageCarousel from "../../_components/ImageCarousel";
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

  const slides = [];
  if (berita.gambar_sampul && berita.kredit_gambar) {
    slides.push({
      src: getImageUrl(berita.gambar_sampul),
      alt: berita.judul,
    });
  }
  if (Array.isArray(berita.galeri)) {
    for (const item of berita.galeri) {
      if (item.gambar && item.kredit_gambar) {
        slides.push({
          src: getImageUrl(item.gambar),
          alt: item.keterangan || berita.judul,
          caption: item.keterangan || "",
        });
      }
    }
  }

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
        <ImageCarousel slides={slides} />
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
                <li
                  key={item.slug}
                  className="overflow-hidden rounded-xl border bg-white"
                >
                  <Link href={`/berita/${item.slug}`} className="block">
                    {item.gambar_sampul ? (
                      <img
                        src={getImageUrl(item.gambar_sampul)}
                        alt={item.judul}
                        className="h-36 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-36 w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
                        Tidak ada gambar
                      </div>
                    )}
                  </Link>
                  <div className="p-4">
                    <Link
                      href={`/berita/${item.slug}`}
                      className="font-semibold text-[#246b45] hover:underline"
                    >
                      {item.judul}
                    </Link>
                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {item.ringkasan}
                    </p>
                  </div>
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