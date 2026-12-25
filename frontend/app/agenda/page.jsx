
import { Suspense } from "react";
import { getApiBaseUrl } from "../../lib/api";

export const metadata = {
  title: "Agenda",
  description: "Agenda kegiatan TK Aisyiyah Gonilan.",
};

async function getAgenda(waktu) {
  const apiUrl = getApiBaseUrl();
  try {
    if (!apiUrl) return null;

    const response = await fetch(`${apiUrl}/api/agenda/?waktu=${waktu}`, {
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
    <article className="card-lift rounded-[26px] border border-gray-100 bg-white p-6 shadow-sm">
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
  const [agendaMendatang, agendaSelesai] = await Promise.all([
    getAgenda("akan-datang"),
    getAgenda("selesai"),
  ]);

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HERO */}
      <section className="page-banner px-6 py-20 text-center text-white md:py-28">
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
        {agendaMendatang === null || agendaSelesai === null ? (
          <p role="status" className="py-16 text-center text-red-600">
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
                  Belum ada agenda mendatang yang terverifikasi.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {agendaMendatang.map((item) => (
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
                  Belum ada agenda kegiatan selesai yang terdokumentasi.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {agendaSelesai.map((item) => (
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
        <div className="flex min-h-screen items-center justify-center">
          Memuat agenda...
        </div>
      }
    >
      <AgendaContent />
    </Suspense>
  );
}
