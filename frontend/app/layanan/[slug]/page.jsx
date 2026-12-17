
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getLayanan(slug) {
  try {
    if (!API_URL) return null;

    const response = await fetch(
      `${API_URL}/api/layanan/${encodeURIComponent(slug)}/`,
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
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function DetailLayananContent({ params }) {
  await connection();

  const { slug } = await params;
  const layanan = await getLayanan(slug);

  if (!layanan) notFound();

  return (
    <main className="flex-1 bg-[#fffdf7]">
      <section className="bg-[#246b45] px-6 py-16 text-white md:py-20">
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
        {layanan.gambar && (
          <img
            src={getImageUrl(layanan.gambar)}
            alt={layanan.nama}
            className="mb-10 max-h-[480px] w-full rounded-3xl object-cover shadow-lg"
          />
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
        <div className="flex min-h-screen items-center justify-center bg-[#fffdf7] text-[#246b45]">
          Memuat detail layanan...
        </div>
      }
    >
      <DetailLayananContent params={params} />
    </Suspense>
  );
}
