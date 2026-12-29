import { Suspense } from "react";
import { connection } from "next/server";

import { getApiBaseUrl } from "../../lib/api";
import KontakForm from "./KontakForm";

async function loadContactInfo() {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    return {
      contactInfo: null,
      mapsUrl: "",
      contactError: "Alamat API belum dikonfigurasi.",
    };
  }

  try {
    const [profilResponse, tautanResponse] = await Promise.all([
      fetch(`${apiUrl}/api/profil/`, { cache: "no-store" }),
      fetch(`${apiUrl}/api/tautan/`, { cache: "no-store" }).catch(() => null),
    ]);

    let mapsUrl = "";
    if (tautanResponse?.ok) {
      try {
        const tautanData = await tautanResponse.json();
        const links = Array.isArray(tautanData)
          ? tautanData
          : Array.isArray(tautanData?.results)
            ? tautanData.results
            : [];
        const mapsLink = links.find(
          (item) =>
            typeof item?.url === "string" &&
            (item.url.includes("google.com/maps") ||
              item.url.includes("maps.app.goo.gl"))
        );
        if (mapsLink) mapsUrl = mapsLink.url;
      } catch {
        mapsUrl = "";
      }
    }

    if (profilResponse.status === 404) {
      return {
        contactInfo: null,
        mapsUrl,
        contactError: "Data kontak sekolah belum tersedia.",
      };
    }

    if (!profilResponse.ok) {
      throw new Error(`Gagal memuat kontak (${profilResponse.status}).`);
    }

    const result = await profilResponse.json();
    const payload = result?.status === "success" ? result.data : result;
    const contactInfo = Array.isArray(payload)
      ? payload[0]
      : payload?.results
        ? payload.results[0]
        : payload;

    return {
      contactInfo: contactInfo || null,
      mapsUrl,
      contactError: contactInfo ? "" : "Data kontak sekolah belum tersedia.",
    };
  } catch (error) {
    console.error("Kontak sekolah gagal dimuat:", error);
    return {
      contactInfo: null,
      mapsUrl: "",
      contactError: "Kontak resmi belum dapat dimuat.",
    };
  }
}

async function KontakContent() {
  await connection();
  const { contactInfo, mapsUrl, contactError } = await loadContactInfo();

  return (
    <KontakForm
      contactInfo={contactInfo}
      mapsUrl={mapsUrl}
      contactError={contactError}
    />
  );
}

export default function KontakPage() {
  return (
    <main className="flex-1 bg-[#fffdf7]">
      {/* HERO */}
      <section className="page-banner px-6 py-20 text-center text-white md:py-28">
        <p className="font-semibold tracking-widest text-green-200">
          HUBUNGI KAMI
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Kontak Kami
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-green-50">
          Punya pertanyaan atau ingin mengetahui informasi lebih lanjut?
          Silakan kirim pesan kepada kami.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="mx-auto max-w-3xl px-6 py-16 md:py-20">
            <div className="rounded-[28px] border border-gray-100 bg-white p-7 text-sm text-gray-500 shadow-sm md:p-10">
              Memuat informasi kontak...
            </div>
          </section>
        }
      >
        <KontakContent />
      </Suspense>
    </main>
  );
}
