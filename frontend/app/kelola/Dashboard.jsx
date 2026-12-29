"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/$/, "");
const EMPTY_FORM = {
  id: null,
  judul: "",
  ringkasan: "",
  isi: "",
  tanggal_terbit: "",
  status: "DRAFT",
  gambar_sampul: null,
  kredit_gambar: "",
};

function toLocalDateTime(value) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [berita, setBerita] = useState([]);
  const [pesan, setPesan] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const logout = useCallback(() => {
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");
    router.replace("/masuk");
  }, [router]);

  const apiRequest = useCallback(
    async (path, options = {}) => {
      if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
      }
      const access = sessionStorage.getItem("access");
      if (!access) {
        logout();
        throw new Error("Sesi berakhir. Silakan masuk kembali.");
      }

      const sendRequest = (token) => {
        const headers = new Headers(options.headers || {});
        headers.set("Authorization", `Bearer ${token}`);
        return fetch(`${API_URL}${path}`, { ...options, headers });
      };

      let response = await sendRequest(access);
      if (response.status === 401) {
        const refresh = sessionStorage.getItem("refresh");
        if (!refresh) {
          logout();
          throw new Error("Sesi berakhir. Silakan masuk kembali.");
        }

        const refreshResponse = await fetch(
          `${API_URL}/api/auth/token/refresh/`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh }),
          }
        );
        if (!refreshResponse.ok) {
          logout();
          throw new Error("Sesi berakhir. Silakan masuk kembali.");
        }
        const tokens = await refreshResponse.json();
        sessionStorage.setItem("access", tokens.access);
        response = await sendRequest(tokens.access);
      }

      if (response.status === 401) {
        logout();
        throw new Error("Sesi berakhir. Silakan masuk kembali.");
      }
      if (!response.ok) {
        const result = await response.json();
        throw new Error(
          result.detail ||
            JSON.stringify(result.errors || result) ||
            "Permintaan gagal."
        );
      }
      return response.status === 204 ? null : response.json();
    },
    [logout]
  );

  const fetchDashboard = useCallback(() => {
    return Promise.all([
      apiRequest("/api/auth/me/"),
      apiRequest("/api/kelola/berita/"),
      apiRequest("/api/kelola/pesan/"),
    ]);
  }, [apiRequest]);

  const setDashboard = useCallback(([me, news, messages]) => {
    setUser(me.user);
    setBerita(Array.isArray(news) ? news : []);
    setPesan(Array.isArray(messages) ? messages : []);
  }, []);

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      setDashboard(await fetchDashboard());
    } catch (loadError) {
      console.error("Dashboard gagal dimuat:", loadError);
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard, setDashboard]);

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then((dashboard) => {
        if (active) setDashboard(dashboard);
      })
      .catch((loadError) => {
        if (!active) return;
        console.error("Dashboard gagal dimuat:", loadError);
        setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchDashboard, setDashboard]);

  function updateForm(event) {
    const { name, value, files } = event.target;
    if (name === "gambar_sampul" && files?.[0]?.size > 4 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 4 MB.");
      event.target.value = "";
      return;
    }
    setForm((current) => ({
      ...current,
      [name]: name === "gambar_sampul" ? files?.[0] || null : value,
    }));
  }

  function editNews(item) {
    setError("");
    setNotice("");
    setForm({
      id: item.id,
      judul: item.judul,
      ringkasan: item.ringkasan,
      isi: item.isi,
      tanggal_terbit: toLocalDateTime(item.tanggal_terbit),
      status: item.status,
      gambar_sampul: null,
      kredit_gambar: item.kredit_gambar || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveNews(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    if (form.gambar_sampul && !form.kredit_gambar.trim()) {
      setError("Isi kredit/sumber gambar sebelum mengunggah.");
      setSaving(false);
      return;
    }

    const body = new FormData();
    body.set("judul", form.judul);
    body.set("ringkasan", form.ringkasan);
    body.set("isi", form.isi);
    body.set("tanggal_terbit", new Date(form.tanggal_terbit).toISOString());
    body.set("status", form.status);
    body.set("kredit_gambar", form.kredit_gambar);
    if (form.gambar_sampul) {
      body.set("gambar_sampul", form.gambar_sampul);
    }

    try {
      const path = form.id
        ? `/api/kelola/berita/${form.id}/`
        : "/api/kelola/berita/";
      await apiRequest(path, {
        method: form.id ? "PATCH" : "POST",
        body,
      });
      setForm(EMPTY_FORM);
      setNotice("Berita berhasil disimpan.");
      await loadDashboard();
    } catch (saveError) {
      console.error("Berita gagal disimpan:", saveError);
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNews(id) {
    if (!window.confirm("Hapus berita ini?")) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/kelola/berita/${id}/`, { method: "DELETE" });
      setNotice("Berita berhasil dihapus.");
      await loadDashboard();
    } catch (deleteError) {
      console.error("Berita gagal dihapus:", deleteError);
      setError(deleteError.message);
    }
  }

  async function markAsRead(id) {
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/kelola/pesan/${id}/dibaca/`, {
        method: "POST",
      });
      setPesan((current) =>
        current.map((item) =>
          item.id === id ? { ...item, sudah_dibaca: true } : item
        )
      );
      setNotice("Pesan ditandai sudah dibaca.");
    } catch (markError) {
      console.error("Pesan gagal ditandai:", markError);
      setError(markError.message);
    }
  }

  return (
    <main className="flex-1 bg-[#fffdf7] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold tracking-widest text-[#246b45]">
              DASHBOARD PENGURUS
            </p>
            <h1 className="mt-2 text-3xl font-extrabold">Kelola konten</h1>
            {user && (
              <p className="mt-2 text-sm text-gray-600">{user.username}</p>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-gray-300 px-4 py-2 font-semibold"
          >
            Keluar
          </button>
        </header>

        {notice && (
          <p role="status" className="mb-5 rounded-xl bg-green-50 p-4 text-green-800">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-800">
            {error}
          </p>
        )}
        {loading ? (
          <p role="status" className="py-12 text-center">
            Memuat data pengurus…
          </p>
        ) : (
          <div className="grid gap-8 xl:grid-cols-[1fr_1.2fr]">
            <section className="rounded-[26px] bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">
                {form.id ? "Ubah berita" : "Tambah berita"}
              </h2>
              <form onSubmit={saveNews} className="mt-5 space-y-4">
                <label className="block text-sm font-semibold">
                  Judul
                  <input
                    name="judul"
                    required
                    value={form.judul}
                    onChange={updateForm}
                    className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Ringkasan
                  <input
                    name="ringkasan"
                    required
                    value={form.ringkasan}
                    onChange={updateForm}
                    className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Isi berita
                  <textarea
                    name="isi"
                    required
                    rows={6}
                    value={form.isi}
                    onChange={updateForm}
                    className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Tanggal terbit
                  <input
                    name="tanggal_terbit"
                    type="datetime-local"
                    required
                    value={form.tanggal_terbit}
                    onChange={updateForm}
                    className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateForm}
                    className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
                  >
                    <option value="DRAFT">Draf</option>
                    <option value="PUBLISHED">Terbit</option>
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Gambar sampul (opsional)
                  <input
                    name="gambar_sampul"
                    type="file"
                    accept="image/*"
                    onChange={updateForm}
                    className="mt-1 block w-full text-sm font-normal"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Kredit/sumber gambar
                  <input
                    name="kredit_gambar"
                    value={form.kredit_gambar}
                    onChange={updateForm}
                    placeholder="Sumber atau pemilik gambar"
                    className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#246b45] px-5 py-3 font-semibold text-white disabled:opacity-60"
                  >
                    {saving ? "Menyimpan…" : "Simpan berita"}
                  </button>
                  {form.id && (
                    <button
                      type="button"
                      onClick={() => setForm(EMPTY_FORM)}
                      className="rounded-xl border px-5 py-3 font-semibold"
                    >
                      Batal ubah
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="space-y-8">
              <div className="rounded-[26px] bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold">Berita ({berita.length})</h2>
                {berita.length === 0 ? (
                  <p className="mt-4 text-gray-600">Belum ada berita.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {berita.map((item) => (
                      <article key={item.id} className="rounded-xl border p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold">{item.judul}</h3>
                            <p className="mt-1 text-sm text-gray-600">
                              {item.status === "DRAFT" ? "Draf" : "Terbit"} ·{" "}
                              {new Date(item.tanggal_terbit).toLocaleDateString(
                                "id-ID"
                              )}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => editNews(item)}
                              className="rounded-lg border px-3 py-2 text-sm"
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteNews(item.id)}
                              className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[26px] bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold">
                  Pesan masuk ({pesan.length})
                </h2>
                {pesan.length === 0 ? (
                  <p className="mt-4 text-gray-600">Belum ada pesan masuk.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {pesan.map((item) => (
                      <article
                        key={item.id}
                        className={`rounded-xl border p-4 ${
                          item.sudah_dibaca
                            ? "border-gray-200 bg-white"
                            : "border-amber-200 bg-amber-50/40"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold">{item.subjek}</h3>
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  item.sudah_dibaca
                                    ? "bg-gray-100 text-gray-600"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {item.sudah_dibaca
                                  ? "Sudah dibaca"
                                  : "Belum dibaca"}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-gray-700">
                              {item.nama} · {item.email}
                            </p>
                            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                              {item.pesan}
                            </p>
                          </div>
                          {!item.sudah_dibaca && (
                            <button
                              type="button"
                              onClick={() => void markAsRead(item.id)}
                              className="rounded-lg bg-[#246b45] px-3 py-2 text-sm font-semibold text-white"
                            >
                              Tandai dibaca
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
