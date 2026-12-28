
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ImageCarousel from "../../_components/ImageCarousel";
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

  const slides = [];
  if (layanan.gambar && layanan.kredit_gambar) {
    slides.push({
      src: getImageUrl(layanan.gambar),
      alt: layanan.nama,
      fit:
        layanan.slug === "penerimaan-peserta-didik-baru"
          ? "object-contain bg-white"
          : "object-cover object-center",
    });
  }
  if (Array.isArray(layanan.galeri)) {
    for (const item of layanan.galeri) {
      if (item.gambar && item.kredit_gambar) {
        slides.push({
          src: getImageUrl(item.gambar),
          alt: item.keterangan || layanan.nama,
          caption: item.keterangan || "",
          fit: "object-cover object-center",
        });
      }
    }
  }

  return (
    <main className="flex-1 bg-[#fffdf7]">
      <section className="page-banner px-6 py-16 text-white md:py-20">
        <div className="mx-auto max-w-4xl">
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

      <article className="mx-auto max-w-4xl px-6 py-16">
        <ImageCarousel slides={slides} ariaLabel="Galeri foto layanan" />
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
