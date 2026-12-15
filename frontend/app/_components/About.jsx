
import Image from "next/image";
import { CheckCircle2, BookOpen, Heart, Users } from "lucide-react";

const advantages = [
  "Pembelajaran yang menyenangkan dan interaktif",
  "Pendidikan karakter dan akhlak Islami",
  "Guru yang ramah dan berpengalaman",
  "Lingkungan belajar yang aman dan nyaman",
];

export default function About() {
  return (
    <section id="profil" className="bg-white py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6">

        {/* Section Heading */}
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-bold tracking-wider text-[#246b45] bg-[#e8f3e9] px-5 py-2 rounded-full mb-4">
            TENTANG KAMI
          </span>

          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800">
            Mengenal Lebih Dekat
            <span className="text-[#246b45]"> TK Aisyiyah</span>
          </h2>

          <p className="text-gray-500 mt-4 max-w-2xl mx-auto leading-relaxed">
            Membentuk generasi masa depan yang cerdas, mandiri,
            kreatif, dan berakhlak mulia.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-14 items-center">

          {/* Image */}
          <div className="relative">
            <div className="absolute -top-5 -left-5 w-28 h-28 bg-[#f8dcae] rounded-full opacity-60" />

            <div className="relative h-[350px] md:h-[470px] rounded-[30px] overflow-hidden shadow-xl">
              <Image
                src="/images/hero.jpeg"
                alt="Lingkungan TK Aisyiyah"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>

            <div className="absolute -bottom-6 -right-5 bg-[#246b45] text-white p-6 rounded-2xl shadow-xl">
              <p className="text-3xl font-bold">Islami</p>
              <p className="text-sm text-green-100">
                Berkarakter & Berprestasi
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <span className="text-[#f0a34a] font-bold text-sm">
              PROFIL SEKOLAH
            </span>

            <h3 className="text-3xl font-bold text-gray-800 mt-3 leading-snug">
              Tempat Anak Bertumbuh,
              <span className="text-[#246b45]"> Berkarya,</span>
              dan Berprestasi.
            </h3>

            <p className="text-gray-600 leading-relaxed mt-6">
              TK Aisyiyah Bustanul Athfal merupakan lembaga pendidikan
              anak usia dini yang berkomitmen memberikan pengalaman
              belajar yang menyenangkan dengan mengutamakan pendidikan
              karakter, nilai-nilai Islam, serta pengembangan potensi anak.
            </p>

            <p className="text-gray-600 leading-relaxed mt-4">
              Melalui lingkungan belajar yang positif dan didukung
              tenaga pendidik yang berdedikasi, kami membantu anak
              mengembangkan kemampuan sosial, emosional, kreativitas,
              dan kemandirian sejak dini.
            </p>

            {/* Advantages */}
            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              {advantages.map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2
                    size={20}
                    className="text-[#246b45] shrink-0 mt-0.5"
                  />
                  <span className="text-sm text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="grid sm:grid-cols-3 gap-6 mt-24">
          <div className="bg-[#f1f7f0] rounded-2xl p-7 text-center">
            <Heart size={34} className="text-[#246b45] mx-auto mb-4" />
            <h4 className="font-bold text-lg text-gray-800">
              Pendidikan Islami
            </h4>
            <p className="text-sm text-gray-500 mt-2">
              Menanamkan nilai agama dan akhlak mulia sejak dini.
            </p>
          </div>

          <div className="bg-[#fff6e9] rounded-2xl p-7 text-center">
            <BookOpen size={34} className="text-[#e99b39] mx-auto mb-4" />
            <h4 className="font-bold text-lg text-gray-800">
              Belajar Kreatif
            </h4>
            <p className="text-sm text-gray-500 mt-2">
              Mengembangkan potensi anak melalui kegiatan menyenangkan.
            </p>
          </div>

          <div className="bg-[#fdf0ef] rounded-2xl p-7 text-center">
            <Users size={34} className="text-[#d77d78] mx-auto mb-4" />
            <h4 className="font-bold text-lg text-gray-800">
              Lingkungan Positif
            </h4>
            <p className="text-sm text-gray-500 mt-2">
              Mendukung tumbuh kembang anak dengan penuh perhatian.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
