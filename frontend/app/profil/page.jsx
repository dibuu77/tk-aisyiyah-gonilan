import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import About from "../_components/About";
import ImageCredit from "../_components/ImageCredit";
import SchoolStats from "../_components/SchoolStats";
import { getApiBaseUrl, getPublicImageUrl } from "../../lib/api";

// Mengambil data dari Django API
async function getData(endpoint) {
  const apiUrl = getApiBaseUrl();
  try {
    if (!apiUrl) {
      throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi");
    }

    const url = `${apiUrl}${endpoint}`;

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

    return result.status === "success" ? result.data : result;
  } catch (error) {
    console.error("FETCH ERROR:", error);
    return null;
  }
}

// Mengubah URL gambar menjadi URL lengkap
function getImageUrl(path) {
  return getPublicImageUrl(path);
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
    "Profil, sejarah, visi, misi, dan tujuan TK Aisyiyah Gonilan.",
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

  const pengurusList = Array.isArray(pengurusData)
    ? pengurusData
    : Array.isArray(pengurusData?.results)
      ? pengurusData.results
      : null;

  const misi = (dataProfil?.misi || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
  const tujuan = (dataProfil?.tujuan || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HERO PROFIL */}
      <section className="page-banner px-6 py-20 text-center text-white md:py-28">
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

      {/* INFORMASI SEKOLAH */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <SectionTitle>Tentang Sekolah</SectionTitle>

        {dataProfil ? (
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="relative h-[350px] overflow-hidden rounded-2xl shadow-lg">
              <Image
                src={
                  dataProfil.gambar_utama && dataProfil.kredit_gambar
                    ? getImageUrl(dataProfil.gambar_utama)
                    : "/images/hero.jpeg"
                }
                alt={dataProfil.nama || "Foto sekolah"}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                unoptimized
                className="object-cover"
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-[#246b45]">
                Informasi & Kontak
              </h2>

              {dataProfil.tagline && (
                <p className="mt-2 font-medium text-gray-500">
                  {dataProfil.tagline}
                </p>
              )}

              {dataProfil.gambar_utama && dataProfil.kredit_gambar && (
                <ImageCredit credit={dataProfil.kredit_gambar} />
              )}

              <div className="mt-6 space-y-3 text-gray-700">
                <p>
                  <strong>Alamat:</strong>{" "}
                  {dataProfil.alamat || "Menunggu konfirmasi"}
                </p>

                <p>
                  <strong>Jam layanan:</strong>{" "}
                  {dataProfil.jam_layanan || "Menunggu konfirmasi"}
                </p>

                <p>
                  <strong>Telepon resmi:</strong>{" "}
                  {dataProfil.telepon || "Menunggu konfirmasi"}
                </p>

                <p>
                  <strong>Email resmi:</strong>{" "}
                  {dataProfil.email || "Menunggu konfirmasi"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p role="alert" className="text-red-700">
            Informasi sekolah belum dapat dimuat.
          </p>
        )}
      </section>

      <About profil={dataProfil} showLink={false} />
      <SchoolStats
        profil={dataProfil}
        className="relative z-10 -mt-5 px-5 pb-4 sm:px-8"
      />

      <div className="mx-auto max-w-7xl space-y-20 px-6 py-16 md:py-24">
        {/* SEJARAH */}
        <section>
          <SectionTitle>Sejarah Sekolah</SectionTitle>

          <div className="card-lift rounded-[26px] bg-white p-8 shadow-sm">
            <p className="whitespace-pre-line leading-relaxed text-gray-600">
              {dataProfil?.sejarah ||
                "Informasi sejarah belum tersedia."}
            </p>
          </div>
        </section>

        {/* VISI, MISI, DAN TUJUAN */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="card-lift rounded-[26px] bg-[#e8f3e9] p-8">
            <h2 className="mb-5 text-2xl font-bold text-[#246b45]">
              Visi
            </h2>

            <p className="whitespace-pre-line leading-relaxed text-gray-700">
              {dataProfil?.visi || "Visi sekolah belum tersedia."}
            </p>
          </div>

          <div className="card-lift rounded-[26px] bg-[#fff2df] p-8">
            <h2 className="mb-5 text-2xl font-bold text-[#b77925]">
              Misi
            </h2>

            {misi.length ? (
              <>
                <p className="mb-4 leading-relaxed text-gray-700">
                  Misi TK ‘Aisyiyah Gonilan dirancang sebagai langkah strategis
                  untuk mewujudkan visi melalui:
                </p>
                <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-gray-700">
                  {misi.map((item, index) => (
                    <li key={`${index}-${item}`}>{item}</li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="text-gray-700">Misi menunggu konfirmasi.</p>
            )}
          </div>

          <div className="card-lift rounded-[26px] bg-[#ffe8e1] p-8 md:col-span-2">
            <h2 className="mb-5 text-2xl font-bold text-[#b84c35]">
              Tujuan
            </h2>

            {tujuan.length ? (
              <>
                <p className="mb-4 leading-relaxed text-gray-700">
                  TK ‘Aisyiyah Gonilan menetapkan tujuan yang konkret dan
                  terukur untuk mewujudkan visi yang telah ditetapkan:
                </p>
                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-gray-700">
                  {tujuan.map((item, index) => (
                    <li key={`${index}-${item}`}>{item}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-gray-700">Tujuan menunggu konfirmasi.</p>
            )}
          </div>
        </section>

        {/* PENGURUS */}
        <section aria-labelledby="pengurus-profil-heading">
          <SectionTitle>
            <span id="pengurus-profil-heading">Pengurus Sekolah</span>
          </SectionTitle>

          {pengurusList === null ? (
            <p role="alert" className="text-red-700">
              Data pengurus belum dapat dimuat.
            </p>
          ) : pengurusList.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
              Data pengurus belum tersedia.
            </p>
          ) : (
            <div className="flex flex-wrap justify-center gap-8">
              {pengurusList.map((item) => (
                <article
                  key={item.id}
                  className="card-lift w-full max-w-[320px] overflow-hidden rounded-[26px] border border-gray-100 bg-white shadow-sm"
                >
                  <div className="flex justify-center px-6 pt-8 pb-4">
                    <div className="relative aspect-[2/3] w-full max-w-[200px] overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 shadow-md">
                      {item.foto && item.kredit_gambar ? (
                        <Image
                          src={getImageUrl(item.foto)}
                          alt={item.nama || "Foto pengurus"}
                          fill
                          sizes="200px"
                          unoptimized
                          className="object-contain"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-100">
                          <span className="text-6xl font-bold text-[#246b45]">
                            {item.nama?.charAt(0)?.toUpperCase() || "?"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-6 py-6 text-center">
                    <h3 className="text-lg font-bold text-gray-800">
                      {item.nama}
                    </h3>
                    <div className="mx-auto my-3 h-1 w-10 rounded-full bg-[#246b45]" />
                    <p className="font-semibold text-[#246b45]">
                      {item.jabatan}
                    </p>
                    {item.periode && (
                      <p className="mt-2 text-sm text-gray-500">
                        Periode: {item.periode}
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
