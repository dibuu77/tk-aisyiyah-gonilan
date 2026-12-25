
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getApiBaseUrl, getPublicImageUrl } from "../../lib/api";

export const metadata = {
  title: "Layanan Pendidikan",
  description: "Layanan dan program pendidikan TK Aisyiyah Gonilan.",
};

async function getLayanan() {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}/api/layanan/`, {
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Gagal mengambil layanan");

    const result = await response.json();

    // Menyesuaikan format response Django REST API
    if (result.status === "success") {
      return result.data;
    }

    return Array.isArray(result) ? result : result.results || [];
  } catch (error) {
    console.error("Gagal mengambil layanan:", error);
    return null;
  }
}

async function LayananContent() {
  const layanan = await getLayanan();

  return (
    <main className="flex-1 bg-[#fffdf7]">
      <section className="page-banner px-6 py-20 text-center text-white md:py-28">
        <p className="font-semibold tracking-widest text-green-200">
          PROGRAM PENDIDIKAN
        </p>
        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Layanan Kami
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-green-50">
          Beragam layanan pendidikan untuk mendukung tumbuh kembang anak.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        {layanan === null ? (
          <p className="text-center text-red-600">
            Gagal memuat layanan. Silakan coba kembali.
          </p>
        ) : layanan.length === 0 ? (
          <p className="text-center text-gray-500">
            Belum ada layanan yang tersedia.
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {layanan.map((item) => (
              <article
                key={item.slug}
                className="card-lift group overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-sm"
              >
                {item.gambar && item.kredit_gambar && (
                  <div className="relative h-56 overflow-hidden bg-white">
                    <Image
                      src={getPublicImageUrl(item.gambar)}
                      alt={item.nama}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      unoptimized
                      className={
                        ["penerimaan-peserta-didik-baru", "pembelajaran-interaktif"].includes(item.slug)
                          ? "object-contain"
                          : "object-cover transition duration-500 group-hover:scale-105"
                      }
                    />
                  </div>
                )}
                <div className="p-7">
                  <h2 className="text-xl font-bold text-gray-800">
                    {item.nama}
                  </h2>

                  <p className="mt-3 leading-relaxed text-gray-500">
                    {item.ringkasan}
                  </p>

                  <Link
                    href={`/layanan/${item.slug}`}
                    className="mt-6 inline-block font-semibold text-[#246b45] hover:underline"
                  >
                    Pelajari Selengkapnya →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function LayananPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Memuat layanan...
        </div>
      }
    >
      <LayananContent />
    </Suspense>
  );
}
