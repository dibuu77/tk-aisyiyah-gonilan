
import { Suspense } from "react";
import { connection } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const metadata = {
  title: "Pengurus Sekolah",
  description: "Daftar pengurus TK Aisyiyah Gonilan.",
};

async function getPengurus() {
  try {
    if (!API_URL) return null;

    const response = await fetch(`${API_URL}/api/pengurus/`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Gagal mengambil data pengurus");
    }

    const result = await response.json();

    const data =
      result.status === "success"
        ? result.data
        : result;

    return Array.isArray(data)
      ? data
      : data?.results || [];
  } catch (error) {
    console.error("PENGURUS ERROR:", error);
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

async function PengurusContent() {
  await connection();

  const pengurus = await getPengurus();

  return (
    <main className="flex-1 bg-[#fffdf7]">

      {/* HERO */}
      <section className="bg-[#246b45] px-6 py-20 text-center text-white md:py-24">
        <p className="font-semibold tracking-[0.2em] text-green-200">
          TENAGA PENDIDIK DAN KEPENDIDIKAN
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Pengurus Sekolah
        </h1>

        <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-green-50">
          Mengenal tenaga pengelola dan pengurus
          TK Aisyiyah Bustanul Athfal Gonilan.
        </p>
      </section>

      {/* DAFTAR PENGURUS */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">

        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#246b45]">
            Tim Kami
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-800">
            Struktur Pengurus
          </h2>

          <p className="mt-3 text-gray-500">
            Berikut adalah daftar pengurus sekolah.
          </p>
        </div>

        {pengurus === null ? (
          <p className="py-12 text-center text-red-600">
            Data pengurus gagal dimuat. Silakan coba kembali.
          </p>
        ) : pengurus.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
            Data pengurus belum tersedia.
          </p>
        ) : (
          <div className="flex flex-wrap justify-center gap-8">

            {pengurus.map((item) => (
              <article
                key={item.id}
                className="group w-full max-w-[340px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                {/* FOTO PENGURUS */}
                <div className="flex justify-center pt-8 pb-4">
                  <div className="h-56 w-56 overflow-hidden rounded-full border border-gray-100 shadow-md">
                    {item.foto ? (
                      <img
                        src={getImageUrl(item.foto)}
                        alt={item.nama || "Foto pengurus"}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-100">
                        <span className="text-7xl font-bold text-[#246b45]">
                          {item.nama?.charAt(0)?.toUpperCase() || "?"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* INFORMASI PENGURUS */}
                <div className="px-6 py-7 text-center">

                  <h3 className="text-xl font-bold text-gray-800">
                    {item.nama}
                  </h3>

                  <div className="mx-auto my-4 h-1 w-10 rounded-full bg-[#246b45]" />

                  <p className="font-semibold text-[#246b45]">
                    {item.jabatan}
                  </p>

                  {item.periode && (
                    <p className="mt-2 text-sm text-gray-500">
                      Periode {item.periode}
                    </p>
                  )}

                </div>
              </article>
            ))}

          </div>
        )}
      </section>
    </main>
  );
}

export default function PengurusPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#fffdf7]">
          <p className="text-[#246b45]">
            Memuat data pengurus...
          </p>
        </main>
      }
    >
      <PengurusContent />
    </Suspense>
  );
}
