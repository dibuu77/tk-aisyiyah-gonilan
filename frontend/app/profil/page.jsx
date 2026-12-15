
import { Suspense } from "react";
import { connection } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Mengambil data dari Django API
async function getData(endpoint) {
  try {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi");
    }

    const url = `${API_URL}${endpoint}`;

    const response = await fetch(url, {
      cache: "no-store",
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error("API ERROR:", {
        url,
        status: response.status,
        response: responseText,
      });

      return null;
    }

    const result = JSON.parse(responseText);

    // Django menggunakan format { status, data }
    if (result.status === "success") {
      return result.data;
    }

    console.error("API RESPONSE ERROR:", result);
    return null;
  } catch (error) {
    console.error("FETCH ERROR:", error);
    return null;
  }
}

// Mengubah URL gambar menjadi URL lengkap
function getImageUrl(path) {
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function SectionTitle({ children }) {
  return (
    <h2 className="mb-6 text-2xl font-bold text-gray-800 md:text-3xl">
      {children}
    </h2>
  );
}

export const metadata = {
  title: "Profil Sekolah",
  description:
    "Profil, sejarah, visi, dan misi TK Aisyiyah Gonilan.",
};

// Konten halaman profil
async function ProfilContent() {
  await connection();

  const [profilData, pengurusData] = await Promise.all([
    getData("/api/profil/"),
    getData("/api/pengurus/"),
  ]);

  // Mengambil objek profil
  const dataProfil = Array.isArray(profilData)
    ? profilData[0]
    : profilData?.results
      ? profilData.results[0]
      : profilData;

  // Mengambil daftar pengurus
  const pengurus = Array.isArray(pengurusData)
    ? pengurusData
    : pengurusData?.results || [];

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HERO PROFIL */}
      <section className="bg-[#246b45] px-6 py-20 text-center text-white md:py-28">
        <p className="font-semibold tracking-widest text-green-200">
          TENTANG KAMI
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Profil Sekolah
        </h1>

        <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-green-50">
          Mengenal lebih dekat TK Aisyiyah Bustanul Athfal Gonilan.
        </p>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-6 py-16 md:py-24">
        {/* INFORMASI SEKOLAH */}
        <section>
          <SectionTitle>Tentang Sekolah</SectionTitle>

          {dataProfil ? (
            <div className="grid items-center gap-10 md:grid-cols-2">
              {dataProfil.gambar_utama && (
                <img
                  src={getImageUrl(dataProfil.gambar_utama)}
                  alt={dataProfil.nama || "Foto sekolah"}
                  className="h-[350px] w-full rounded-2xl object-cover shadow-lg"
                />
              )}

              <div>
                <h2 className="text-2xl font-bold text-[#246b45]">
                  {dataProfil.nama}
                </h2>

                {dataProfil.tagline && (
                  <p className="mt-2 font-medium text-gray-500">
                    {dataProfil.tagline}
                  </p>
                )}

                <p className="mt-4 whitespace-pre-line leading-relaxed text-gray-600">
                  {dataProfil.tentang ||
                    "Informasi sekolah belum tersedia."}
                </p>

                <div className="mt-6 space-y-3 text-gray-700">
                  <p>
                    <strong>Alamat:</strong>{" "}
                    {dataProfil.alamat || "-"}
                  </p>

                  <p>
                    <strong>Telepon:</strong>{" "}
                    {dataProfil.telepon || "-"}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {dataProfil.email || "-"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">
              Informasi sekolah belum dapat dimuat.
            </p>
          )}
        </section>

        {/* SEJARAH */}
        <section>
          <SectionTitle>Sejarah Sekolah</SectionTitle>

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <p className="whitespace-pre-line leading-relaxed text-gray-600">
              {dataProfil?.sejarah ||
                "Informasi sejarah belum tersedia."}
            </p>
          </div>
        </section>

        {/* VISI MISI */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-[#e8f3e9] p-8">
            <h2 className="mb-5 text-2xl font-bold text-[#246b45]">
              Visi
            </h2>

            <p className="whitespace-pre-line leading-relaxed text-gray-700">
              {dataProfil?.visi || "Visi sekolah belum tersedia."}
            </p>
          </div>

          <div className="rounded-2xl bg-[#fff2df] p-8">
            <h2 className="mb-5 text-2xl font-bold text-[#b77925]">
              Misi
            </h2>

            <p className="whitespace-pre-line leading-relaxed text-gray-700">
              {dataProfil?.misi || "Misi sekolah belum tersedia."}
            </p>
          </div>
        </section>

        {/* PENGURUS */}
        <section>
          <div className="mb-10 text-center">
            <SectionTitle>Pengurus Sekolah</SectionTitle>

            <p className="text-gray-500">
              Mengenal tenaga pengelola dan pengurus sekolah.
            </p>
          </div>

          {pengurus.length === 0 ? (
            <p className="text-center text-gray-500">
              Data pengurus belum tersedia.
            </p>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 md:grid-cols-3">
              {pengurus.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl bg-white text-center shadow-sm"
                >
                  {item.foto && (
                    <img
                      src={getImageUrl(item.foto)}
                      alt={item.nama || "Foto pengurus"}
                      className="h-64 w-full object-cover"
                    />
                  )}

                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-800">
                      {item.nama}
                    </h3>

                    <p className="mt-2 text-[#246b45]">
                      {item.jabatan}
                    </p>

                    {item.periode && (
                      <p className="mt-1 text-sm text-gray-500">
                        {item.periode}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

// Halaman utama dengan Suspense
export default function ProfilPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p className="text-gray-500">
            Memuat profil sekolah...
          </p>
        </main>
      }
    >
      <ProfilContent />
    </Suspense>
  );
}
