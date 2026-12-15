
import Link from "next/link";
import { Suspense } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 6;

export const metadata = {
  title: "Berita",
  description: "Berita dan informasi terbaru TK Aisyiyah Gonilan.",
};

async function getBerita(search, page) {
  try {
    const params = new URLSearchParams({
      page: String(page),
    });

    if (search) params.set("search", search);

    const response = await fetch(
      `${API_URL}/api/berita/?${params.toString()}`,
      { cache: "no-store" }
    );

    if (!response.ok) throw new Error("Gagal mengambil berita");

    const result = await response.json();

    // Mendukung response Django dengan status success dan data
    return result.status === "success" ? result.data : result;
  } catch (error) {
    console.error("Gagal mengambil berita:", error);
    return null;
  }
}

function getImageUrl(path) {
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function Pagination({ currentPage, totalPages, search }) {
  function pageUrl(page) {
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    params.set("page", String(page));

    return `/berita?${params.toString()}`;
  }

  return (
    <div className="mt-12 flex items-center justify-center gap-3">
      {currentPage > 1 && (
        <Link
          href={pageUrl(currentPage - 1)}
          className="rounded-lg border px-4 py-2 text-gray-700 hover:bg-green-50"
        >
          ← Sebelumnya
        </Link>
      )}

      <span className="px-4 py-2 text-sm text-gray-600">
        Halaman {currentPage} dari {totalPages}
      </span>

      {currentPage < totalPages && (
        <Link
          href={pageUrl(currentPage + 1)}
          className="rounded-lg bg-[#246b45] px-4 py-2 text-white hover:bg-[#194f32]"
        >
          Selanjutnya →
        </Link>
      )}
    </div>
  );
}

async function BeritaContent({ searchParams }) {
  const params = await searchParams;
  const search = params?.search || "";
  const currentPage = Math.max(1, Number(params?.page) || 1);

  const result = await getBerita(search, currentPage);

  // Mendukung format response array maupun pagination Django REST Framework
  const berita = Array.isArray(result)
    ? result
    : Array.isArray(result?.results)
      ? result.results
      : [];

  const totalCount = result?.count ?? berita.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HERO */}
      <section className="bg-[#246b45] px-6 py-20 text-center text-white md:py-28">
        <p className="font-semibold tracking-widest text-green-200">
          INFORMASI SEKOLAH
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Berita dan Informasi
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-green-50">
          Ikuti informasi, cerita, dan kegiatan terbaru dari TK Aisyiyah Gonilan.
        </p>
      </section>

      {/* CONTENT */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        {/* SEARCH */}
        <form
          action="/berita"
          method="GET"
          className="mx-auto mb-12 flex max-w-2xl gap-3"
        >
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Cari berita..."
            className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3 outline-none focus:border-[#246b45]"
          />

          <button
            type="submit"
            className="rounded-xl bg-[#246b45] px-6 py-3 font-semibold text-white hover:bg-[#194f32]"
          >
            Cari
          </button>
        </form>

        {result === null ? (
          <p className="text-center text-red-600">
            Berita gagal dimuat. Silakan coba kembali.
          </p>
        ) : berita.length === 0 ? (
          <p className="py-16 text-center text-gray-500">
            {search
              ? `Tidak ditemukan berita dengan kata kunci "${search}".`
              : "Belum ada berita yang diterbitkan."}
          </p>
        ) : (
          <>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {berita.map((item) => (
                <article
                  key={item.id || item.slug}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {item.gambar_sampul && (
                    <img
                      src={getImageUrl(item.gambar_sampul)}
                      alt={item.judul}
                      className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}

                  <div className="p-6">
                    <p className="text-sm text-gray-500">
                      {item.tanggal_terbit
                        ? new Date(item.tanggal_terbit).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )
                        : ""}
                    </p>

                    <h2 className="mt-3 text-xl font-bold text-gray-800">
                      {item.judul}
                    </h2>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-500">
                      {item.ringkasan}
                    </p>

                    <Link
                      href={`/berita/${item.slug}`}
                      className="mt-6 inline-block font-semibold text-[#246b45] hover:underline"
                    >
                      Baca Selengkapnya →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              search={search}
            />
          </>
        )}
      </section>
    </main>
  );
}

export default function BeritaPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Memuat berita...
        </div>
      }
    >
      <BeritaContent searchParams={searchParams} />
    </Suspense>
  );
}
