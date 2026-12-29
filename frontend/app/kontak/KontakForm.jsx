"use client";

import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

const MIN_PESAN_LENGTH = 20;

export default function KontakForm({
  contactInfo = null,
  mapsUrl = "",
  contactError = "",
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const pesanLength = form.pesan.trim().length;
  const resolvedMapsUrl =
    mapsUrl ||
    (contactInfo?.alamat
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactInfo.alamat)}`
      : "");
  const cleanPhone = contactInfo?.telepon?.replace(/[^\d+]/g, "") || "";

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
    setMessageType("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setErrors({});
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch("/api/pesan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const responseText = await response.text();
      let result = {};
      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch {
          result = {};
        }
      }

      if (!response.ok) {
        if (response.status === 429) {
          setMessageType("error");
          setMessage(
            "Terlalu banyak pesan dikirim dalam waktu singkat. Silakan coba lagi nanti."
          );
          return;
        }

        const validationErrors = result.errors || result.data || result;
        const fieldErrors = {};

        ["nama", "email", "subjek", "pesan"].forEach((field) => {
          if (validationErrors?.[field]) {
            fieldErrors[field] = Array.isArray(validationErrors[field])
              ? validationErrors[field][0]
              : validationErrors[field];
          }
        });

        setErrors(fieldErrors);

        if (Object.keys(fieldErrors).length === 0) {
          const nonFieldError = Array.isArray(validationErrors?.non_field_errors)
            ? validationErrors.non_field_errors[0]
            : validationErrors?.non_field_errors;

          setMessageType("error");
          setMessage(
            nonFieldError ||
              result.message ||
              result.detail ||
              "Pesan gagal dikirim. Silakan coba kembali."
          );
        }

        return;
      }

      setForm(INITIAL_FORM);
      setMessageType("success");
      setMessage(
        result.message ||
          "Pesan berhasil dikirim. Terima kasih telah menghubungi kami!"
      );
    } catch (error) {
      console.error("Gagal mengirim pesan:", error);
      setMessageType("error");
      setMessage("Terjadi kesalahan koneksi. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:py-20">
      <div className="card-lift rounded-[28px] border border-gray-100 bg-white p-7 shadow-sm md:p-10">
        <section aria-labelledby="official-contact-heading" className="mb-10">
          <h2 id="official-contact-heading" className="text-xl font-bold text-gray-800">
            Kontak resmi
          </h2>
          {contactError ? (
            <p
              role="alert"
              className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {contactError}
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl bg-[#f4f9ef] p-4">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#246b45] shadow-sm">
                  <MapPin size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-gray-800">Alamat</p>
                  <p className="mt-1 leading-relaxed text-gray-600">
                    {contactInfo?.alamat || "Menunggu konfirmasi pihak sekolah."}
                  </p>
                  {resolvedMapsUrl && (
                    <a
                      href={resolvedMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block font-semibold text-[#246b45] hover:underline"
                    >
                      Lihat di Google Maps →
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#fff8eb] p-4">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#b77925] shadow-sm">
                  <Clock size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-gray-800">Jam layanan</p>
                  <p className="mt-1 text-gray-600">
                    {contactInfo?.jam_layanan || "Menunggu konfirmasi."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#f4f9ef] p-4">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#246b45] shadow-sm">
                  <Phone size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-gray-800">Telepon</p>
                  {contactInfo?.telepon && cleanPhone ? (
                    <a
                      href={`tel:${cleanPhone}`}
                      className="mt-1 inline-block text-gray-600 hover:text-[#246b45] hover:underline"
                    >
                      {contactInfo.telepon}
                    </a>
                  ) : (
                    <p className="mt-1 text-gray-600">
                      Kontak resmi menunggu konfirmasi.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#fff2ee] p-4">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#b84c35] shadow-sm">
                  <Mail size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-gray-800">Email</p>
                  {contactInfo?.email ? (
                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="mt-1 inline-block break-all text-gray-600 hover:text-[#246b45] hover:underline"
                    >
                      {contactInfo.email}
                    </a>
                  ) : (
                    <p className="mt-1 text-gray-600">
                      Kontak resmi menunggu konfirmasi.
                    </p>
                  )}
                </div>
              </div>
            </div>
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
              placeholder="Tuliskan pesan Anda (minimal 20 karakter)..."
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#246b45] focus:ring-2 focus:ring-green-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Minimal {MIN_PESAN_LENGTH} karakter ({pesanLength}/{MIN_PESAN_LENGTH}).
            </p>
            {errors.pesan && (
              <p className="mt-1 text-sm text-red-600">{errors.pesan}</p>
            )}
          </div>

          {message && (
            <div
              role={messageType === "success" ? "status" : "alert"}
              className={`rounded-xl p-4 text-sm ${
                messageType === "success"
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
  );
}
