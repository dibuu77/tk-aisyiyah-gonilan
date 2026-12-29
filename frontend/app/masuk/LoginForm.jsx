"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/$/, "");

export default function LoginForm({ expired = false }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!API_URL) {
      setError("Alamat API belum dikonfigurasi.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(
          result.detail ||
            "Login gagal. Periksa username, password, atau akses staf Anda."
        );
        return;
      }

      sessionStorage.setItem("access", result.access);
      sessionStorage.setItem("refresh", result.refresh);
      router.replace("/kelola");
    } catch (requestError) {
      console.error("Login API gagal:", requestError);
      setError("API tidak dapat dihubungi. Coba lagi setelah koneksi pulih.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-[#fffdf7] px-6 py-16">
      <section className="card-lift w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl shadow-green-900/10">
        <p className="font-bold tracking-widest text-[#246b45]">
          AREA PENGURUS
        </p>
        <h1 className="mt-3 text-3xl font-extrabold text-gray-900">
          Masuk
        </h1>
        <p className="mt-3 text-sm text-gray-600">
          Gunakan akun staf Django untuk mengelola berita dan pesan.
        </p>
        {expired && (
          <p role="status" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Sesi berakhir. Silakan masuk kembali.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm font-semibold">
              Username
            </label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#246b45] px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Memeriksa akun…" : "Masuk"}
          </button>
        </form>
      </section>
    </main>
  );
}
