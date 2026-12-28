import Link from "next/link";

const JENIS_LABELS = {
  PRM: "PRM",
  AUM_PENDIDIKAN: "AUM Pendidikan",
  AUM_KESEHATAN: "AUM Kesehatan",
  AUM_SOSIAL: "AUM Sosial",
  AUM_EKONOMI: "AUM Ekonomi",
  AUM_LAINNYA: "AUM Lainnya",
};

export default function About({ profil, showLink = true }) {
  const jenisLabel = profil?.jenis
    ? JENIS_LABELS[profil.jenis] || profil.jenis
    : "Menunggu konfirmasi";

  return (
    <section id="profil" className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <p className="font-extrabold tracking-[0.18em] text-[#18764d]">
          CERITA TENTANG KAMI
        </p>
        <div className="mt-4 grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-[#234a35] sm:text-4xl">
              {profil?.nama || "Profil organisasi"}
            </h2>
            <p className="mt-5 whitespace-pre-line text-base leading-7 text-[#66766b]">
              {profil?.tentang || "Informasi profil menunggu konfirmasi."}
            </p>
            {showLink && (
              <Link
                href="/profil"
                className="group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#e8f4e8] px-5 font-bold text-[#18764d] transition hover:bg-[#d9ecd8]"
              >
                Baca profil, visi, misi, dan tujuan
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            )}
          </div>
          <dl className="grid gap-3 text-sm text-[#405c49] sm:grid-cols-2">
            <div className="card-lift rounded-[24px] border border-[#dcebd9] bg-[#eff8ee] p-5">
              <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#558269]">
                Jenis organisasi
              </dt>
              <dd className="mt-2 text-base font-bold">
                {jenisLabel}
              </dd>
            </div>
            <div className="card-lift rounded-[24px] border border-[#f4e2b9] bg-[#fff7e5] p-5">
              <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#a87b2a]">
                Organisasi induk
              </dt>
              <dd className="mt-2 text-base font-bold">
                {profil?.organisasi_induk || "Menunggu konfirmasi"}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
