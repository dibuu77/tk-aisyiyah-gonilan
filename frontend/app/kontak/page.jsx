
"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

export default function KontakPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [contactInfo, setContactInfo] = useState(null);
  const [contactError, setContactError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadContactInfo() {
      if (!API_URL) {
        setContactError("Alamat API belum dikonfigurasi.");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/profil/`, {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(`Gagal memuat kontak (${response.status}).`);
        }
        const result = await response.json();
        if (active) setContactInfo(result);
      } catch (error) {
        console.error("Kontak sekolah gagal dimuat:", error);
        if (active) setContactError("Kontak resmi belum dapat dimuat.");
      }
    }

    void loadContactInfo();
    return () => {
      active = false;
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setErrors({});
    setMessage("");

    try {
      if (!API_URL) {
        setMessage("Alamat API belum dikonfigurasi.");
        return;
      }

      const response = await fetch(`${API_URL}/api/pesan/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        const validationErrors =
          result.errors || result.data || result;

        const fieldErrors = {};

        ["nama", "email", "subjek", "pesan"].forEach((field) => {
          if (validationErrors[field]) {
            fieldErrors[field] = Array.isArray(validationErrors[field])
              ? validationErrors[field][0]
              : validationErrors[field];
          }
        });

        setErrors(fieldErrors);

        if (Object.keys(fieldErrors).length === 0) {
          setMessage(result.message || "Pesan gagal dikirim.");
        }

        return;
      }

      setForm(INITIAL_FORM);
      setMessage(
        result.message ||
          "Pesan berhasil dikirim. Terima kasih telah menghubungi kami!"
      );
    } catch (error) {
      console.error("Gagal mengirim pesan:", error);
      setMessage("Terjadi kesalahan koneksi. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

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

      {/* FORM */}
      <section className="mx-auto max-w-3xl px-6 py-16 md:py-20">
        <div className="card-lift rounded-[28px] border border-gray-100 bg-white p-7 shadow-sm md:p-10">
          <section aria-labelledby="official-contact-heading" className="mb-8">
            <h2 id="official-contact-heading" className="text-xl font-bold text-gray-800">
              Kontak resmi
            </h2>
            {contactError ? (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {contactError}
              </p>
            ) : (
              <dl className="mt-3 space-y-2 text-sm text-gray-600">
                <div>
                  <dt className="inline font-semibold">Alamat: </dt>
                  <dd className="inline">
                    {contactInfo?.alamat || "Menunggu konfirmasi pihak sekolah."}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Jam layanan: </dt>
                  <dd className="inline">
                    {contactInfo?.jam_layanan || "Menunggu konfirmasi."}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Telepon: </dt>
                  <dd className="inline">
                    {contactInfo?.telepon || "Kontak resmi menunggu konfirmasi."}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Email: </dt>
                  <dd className="inline">
                    {contactInfo?.email || "Kontak resmi menunggu konfirmasi."}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          <h2 className="text-2xl font-bold text-gray-800">
            Kirim Pesan
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Isi formulir berikut untuk menghubungi TK Aisyiyah Gonilan.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="nama" className="mb-2 block text-sm font-semibold text-gray-700">
                Nama Lengkap
              </label>
              <input
                id="nama"
                name="nama"
                type="text"
                value={form.nama}
                onChange={handleChange}
                required
                placeholder="Masukkan nama lengkap"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#246b45] focus:ring-2 focus:ring-green-100"
              />
              {errors.nama && (
                <p className="mt-1 text-sm text-red-600">{errors.nama}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#246b45] focus:ring-2 focus:ring-green-100"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="subjek" className="mb-2 block text-sm font-semibold text-gray-700">
                Subjek
              </label>
              <input
                id="subjek"
                name="subjek"
                type="text"
                value={form.subjek}
                onChange={handleChange}
                required
                placeholder="Subjek pesan"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#246b45] focus:ring-2 focus:ring-green-100"
              />
              {errors.subjek && (
                <p className="mt-1 text-sm text-red-600">{errors.subjek}</p>
              )}
            </div>

            <div>
              <label htmlFor="pesan" className="mb-2 block text-sm font-semibold text-gray-700">
                Isi Pesan
              </label>
              <textarea
                id="pesan"
                name="pesan"
                value={form.pesan}
                onChange={handleChange}
                required
                rows={6}
                placeholder="Tuliskan pesan Anda..."
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#246b45] focus:ring-2 focus:ring-green-100"
              />
              {errors.pesan && (
                <p className="mt-1 text-sm text-red-600">{errors.pesan}</p>
              )}
            </div>

            {message && (
              <div
                role="status"
                className={`rounded-xl p-4 text-sm ${
                  message.toLowerCase().includes("berhasil")
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#246b45] px-6 py-3.5 font-semibold text-white transition hover:bg-[#194f32] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Mengirim Pesan..." : "Kirim Pesan →"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
