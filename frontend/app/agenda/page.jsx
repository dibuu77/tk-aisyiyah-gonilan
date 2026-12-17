import { Suspense } from "react";
import { connection } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const metadata = {
  title: "Agenda",
  description: "Agenda kegiatan TK Aisyiyah Gonilan.",
};

async function getAgenda() {
  try {
    if (!API_URL) return null;

    const response = await fetch(`${API_URL}/api/agenda/`, {
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Gagal mengambil agenda");

    const result = await response.json();

    const data =
      result.status === "success" ? result.data : result;

    return Array.isArray(data)
      ? data
      : data?.results || [];
  } catch (error) {
    console.error("Gagal mengambil agenda:", error);
    return null;
  }
}

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function AgendaCard({ item }) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start gap-5">
        <div className="flex min-w-16 flex-col items-center rounded-xl bg-green-50 p-3 text-center">
          <span className="text-2xl font-bold text-[#246b45]">
            {new Date(item.waktu_mulai).getDate()}
          </span>

          <span className="text-xs font-semibold uppercase text-gray-500">
            {new Date(item.waktu_mulai).toLocaleDateString("id-ID", {
              month: "short",
            })}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-gray-800">
            {item.nama_kegiatan}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {formatTanggal(item.waktu_mulai)}
          </p>

          {item.tempat && (
            <p className="mt-2 text-sm text-gray-600">
              📍 {item.tempat}
            </p>
          )}

          {item.keterangan && (
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              {item.keterangan}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

async function AgendaContent() {
  await connection();

  const agenda = await getAgenda();

  const sekarang = new Date();

  const agendaMendatang =
    agenda?.filter(
      (item) => new Date(item.waktu_mulai) >= sekarang
    ) || [];

  const agendaSelesai =
    agenda?.filter(
      (item) => new Date(item.waktu_mulai) < sekarang
    ) || [];

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HERO */}
      <section className="bg-[#246b45] px-6 py-20 text-center text-white md:py-28">
        <p className="font-semibold tracking-widest text-green-200">
          KEGIATAN SEKOLAH
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Agenda Kegiatan
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-green-50">
          Temukan berbagai kegiatan dan acara yang diselenggarakan
          oleh TK Aisyiyah Gonilan.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        {agenda === null ? (
          <p className="py-16 text-center text-red-600">
            Agenda gagal dimuat. Silakan coba kembali.
          </p>
        ) : (
          <>
            {/* AGENDA MENDATANG */}
            <div>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800">
                  Agenda Mendatang
                </h2>

                <p className="mt-2 text-gray-500">
                  Kegiatan yang akan segera dilaksanakan.
                </p>
              </div>

              {agendaMendatang.length === 0 ? (
                <p className="rounded-xl bg-white p-8 text-center text-gray-500">
                  Belum ada agenda kegiatan mendatang.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {agendaMendatang
                    .sort(
                      (a, b) =>
                        new Date(a.waktu_mulai) -
                        new Date(b.waktu_mulai)
                    )
                    .map((item) => (
                      <AgendaCard key={item.id} item={item} />
                    ))}
                </div>
              )}
            </div>

            {/* AGENDA SELESAI */}
            <div className="mt-20">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800">
                  Agenda Selesai
                </h2>

                <p className="mt-2 text-gray-500">
                  Dokumentasi informasi kegiatan yang telah berlangsung.
                </p>
              </div>

              {agendaSelesai.length === 0 ? (
                <p className="rounded-xl bg-white p-8 text-center text-gray-500">
                  Belum ada agenda yang selesai.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {agendaSelesai
                    .sort(
                      (a, b) =>
                        new Date(b.waktu_mulai) -
                        new Date(a.waktu_mulai)
                    )
                    .map((item) => (
                      <AgendaCard key={item.id} item={item} />
                    ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default function AgendaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fffdf7] text-[#246b45]">
          Memuat agenda...
        </div>
      }
    >
      <AgendaContent />
    </Suspense>
  );
}
