import Image from "next/image";
import Link from "next/link";

import { getApiBaseUrl } from "../../lib/api";

const navigation = [
  { label: "Beranda", href: "/" },
  { label: "Profil", href: "/profil" },
  { label: "Layanan", href: "/layanan" },
  { label: "Berita", href: "/berita" },
  { label: "Agenda", href: "/agenda" },
  { label: "Kontak", href: "/kontak" },
];

async function getFooterData(endpoint) {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}${endpoint}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`API footer gagal: ${endpoint} (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export default async function Footer() {
  const [profil, tautan] = await Promise.all([
    getFooterData("/api/profil/"),
    getFooterData("/api/tautan/"),
  ]);
  const relatedLinks = Array.isArray(tautan) ? tautan : [];

  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(130deg,#174b3a_0%,#1d6848_58%,#26724d_100%)] text-white">
      <div aria-hidden="true" className="absolute -right-20 -top-24 h-64 w-64 rounded-full border-[34px] border-white/5" />
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-white p-0.5 shadow-md">
                <Image
                  src="/images/logo-tk-aisyiyah-gonilan-baru.jpg"
                  alt="Logo TK Aisyiyah Gonilan"
                  width={52}
                  height={52}
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <h2 className="font-bold">TK Aisyiyah Gonilan</h2>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-green-100">
              Lembaga pendidikan anak usia dini yang mencetak generasi taqwa
              dan menuju sekolah ramah anak.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-bold">Navigasi</h3>
            <ul className="space-y-2 text-sm text-green-100">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-bold">Kontak resmi</h3>
            {profil ? (
              <ul className="space-y-2 text-sm text-green-100">
                <li>{profil.alamat || "Alamat menunggu konfirmasi."}</li>
                <li>
                  {profil.jam_layanan
                    ? `Jam layanan: ${profil.jam_layanan}`
                    : "Jam layanan menunggu konfirmasi."}
                </li>
                <li>
                  {profil.telepon || "Telepon resmi menunggu konfirmasi."}
                </li>
                <li>{profil.email || "Email resmi menunggu konfirmasi."}</li>
              </ul>
            ) : (
              <p className="text-sm text-amber-100">
                Kontak belum dapat dimuat. Silakan coba kembali nanti.
              </p>
            )}
          </div>

          <div>
            <h3 className="mb-4 font-bold">Tautan terkait</h3>
            {tautan === null ? (
              <p className="text-sm text-amber-100">
                Tautan belum dapat dimuat.
              </p>
            ) : relatedLinks.length ? (
              <ul className="space-y-2 text-sm text-green-100">
                {relatedLinks.map((item) => (
                  <li key={item.id || item.url}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white"
                    >
                      {item.nama}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-green-100">
                Tautan resmi menunggu verifikasi.
              </p>
            )}
          </div>
        </div>

        <div className="relative mt-10 border-t border-white/15 pt-6 text-xs leading-relaxed text-green-100">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
              <Image
                src="/images/logo-muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </span>
            <div>
              <p>
                Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis
                Framework, bukan website resmi TK Aisyiyah Gonilan.
              </p>
              <p className="mt-2">
                Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis,
                via Wikimedia Commons, lisensi CC BY-SA 4.0.
              </p>
              <p className="mt-2">
                Logo TK Aisyiyah Gonilan: digunakan atas izin.
              </p>
              <p className="mt-2">
                Foto kegiatan dan profil: dokumentasi yang diberikan untuk proyek
                oleh TK Aisyiyah Gonilan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
