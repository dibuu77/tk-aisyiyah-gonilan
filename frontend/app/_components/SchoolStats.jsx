import { BookOpen, GraduationCap, Sparkles, Users } from "lucide-react";

const statisticStyles = [
  { Icon: BookOpen, tone: "bg-[#e6f4e8] text-[#18764d]" },
  { Icon: Sparkles, tone: "bg-[#fff0d0] text-[#d68c17]" },
  { Icon: Users, tone: "bg-[#ffe8e1] text-[#e56e55]" },
  { Icon: GraduationCap, tone: "bg-[#e6f0fb] text-[#2c66a8]" },
];

export default function SchoolStats({
  profil,
  className = "relative z-10 -mt-5 px-5 pb-10 sm:px-8",
}) {
  const statistik = [1, 2, 3]
    .map((number) => ({
      label: profil?.[`statistik_${number}_label`],
      value: profil?.[`statistik_${number}_nilai`],
    }))
    .filter(
      (item) =>
        item.label &&
        item.label !== "Data demo" &&
        item.value &&
        item.value !== "Belum tersedia"
    );

  const hasGuruAktif = statistik.some(
    (item) => item.label?.toLowerCase() === "guru aktif"
  );

  if (profil?.guru_aktif != null && !hasGuruAktif) {
    statistik.push({
      label: "Guru Aktif",
      value: String(profil.guru_aktif),
    });
  }

  if (statistik.length === 0) return null;

  return (
    <section className={className}>
      <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2">
        {statistik.map((item, index) => {
          const { Icon, tone } =
            statisticStyles[index % statisticStyles.length];
          return (
            <article
              key={`${item.label}-${index}`}
              className="card-lift rounded-[26px] border border-white bg-white p-5 shadow-[0_12px_35px_rgba(27,62,43,0.08)] sm:p-6"
            >
              <div className="flex items-center gap-4">
                <span
                  className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}
                >
                  <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#849286]">
                    {item.label || `Info ${index + 1}`}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-[#264c37]">
                    {item.value || "Menunggu konfirmasi"}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
