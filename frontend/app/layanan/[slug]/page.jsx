
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getApiBaseUrl, getPublicImageUrl } from "../../../lib/api";

async function getLayanan(slug) {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const response = await fetch(
      `${apiUrl}/api/layanan/${encodeURIComponent(slug)}/`,
      { cache: "no-store" }
    );

    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Gagal mengambil layanan");

    const result = await response.json();

    return result.status === "success" ? result.data : result;
  } catch (error) {
    console.error("Gagal mengambil detail layanan:", error);
    throw error;
  }
}

function getImageUrl(path) {
  return getPublicImageUrl(path);
}

async function DetailLayananContent({ params }) {
  const { slug } = await params;
  const layanan = await getLayanan(slug);

  if (!layanan) notFound();

  return (
    <main className="flex-1 bg-[#fffdf7]">
      <section className="page-banner px-6 py-16 text-white md:py-20">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/layanan"
            className="text-sm text-green-200 hover:text-white"
          >
            ← Kembali ke Layanan
          </Link>

          <h1 className="mt-8 text-4xl font-extrabold md:text-5xl">
            {layanan.nama}
          </h1>

          <p className="mt-5 max-w-2xl leading-relaxed text-green-50">
            {layanan.ringkasan}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-5xl px-6 py-16">
        {layanan.gambar && layanan.kredit_gambar && (
          <div className="relative mb-10 h-[280px] overflow-hidden rounded-[28px] bg-white shadow-lg sm:h-[400px]">
            <Image
              src={getImageUrl(layanan.gambar)}
              alt={layanan.nama}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              unoptimized
              className={
                ["penerimaan-peserta-didik-baru", "pembelajaran-interaktif"].includes(layanan.slug)
                  ? "object-contain"
                  : "object-cover"
              }
            />
          </div>
        )}
        <h2 className="mb-5 text-2xl font-bold text-gray-800">
          Tentang Layanan
        </h2>

        <div className="whitespace-pre-line leading-8 text-gray-600">
          {layanan.deskripsi || layanan.ringkasan}
        </div>

        <Link
          href="/layanan"
          className="mt-10 inline-block rounded-full bg-[#246b45] px-7 py-3 font-semibold text-white hover:bg-[#194f32]"
        >
          Lihat Layanan Lainnya
        </Link>
      </article>
    </main>
  );
}

export default function DetailLayananPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Memuat detail layanan...
        </div>
      }
    >
      <DetailLayananContent params={params} />
    </Suspense>
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const layanan = await getLayanan(slug);

  return {
    title: layanan?.nama || "Layanan tidak ditemukan",
    description:
      layanan?.ringkasan || "Informasi layanan menunggu konfirmasi.",
  };
}
