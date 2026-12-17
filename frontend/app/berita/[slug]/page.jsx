
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getBerita(slug) {
  try {
    if (!API_URL) return null;

    const response = await fetch(
      `${API_URL}/api/berita/${encodeURIComponent(slug)}/`,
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

function getImageUrl(path) {
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function DetailBeritaContent({ params }) {
  await connection();

  const { slug } = await params;
  const berita = await getBerita(slug);

  if (!berita) notFound();

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HEADER */}
      <section className="bg-[#246b45] px-6 py-16 text-white">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/berita"
            className="text-sm text-green-200 hover:text-white"
          >
            ← Kembali ke Berita
          </Link>

          <p className="mt-8 text-sm text-green-200">
            {berita.tanggal_terbit
              ? new Date(berita.tanggal_terbit).toLocaleDateString(
                  "id-ID",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )
              : ""}
          </p>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
            {berita.judul}
          </h1>

          <p className="mt-5 leading-relaxed text-green-50">
            {berita.ringkasan}
          </p>
        </div>
      </section>

      {/* ARTICLE */}
      <article className="mx-auto max-w-4xl px-6 py-16">
        {berita.gambar_sampul && (
          <img
            src={getImageUrl(berita.gambar_sampul)}
            alt={berita.judul}
            className="mb-10 max-h-[500px] w-full rounded-3xl object-cover shadow-lg"
          />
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
      </article>
    </main>
  );
}

export default function DetailBeritaPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fffdf7] text-[#246b45]">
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

  try {
    const berita = await getBerita(slug);

    return {
      title: berita?.judul || "Detail Berita",
      description: berita?.ringkasan || "Berita TK Aisyiyah Gonilan.",
    };
  } catch {
    return {
      title: "Detail Berita",
      description: "Berita TK Aisyiyah Gonilan.",
    };
  }
}
