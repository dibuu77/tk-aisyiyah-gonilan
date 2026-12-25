import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="max-w-lg text-center">
        <p className="font-bold tracking-widest text-[#246b45]">404</p>
        <h1 className="mt-3 text-3xl font-extrabold text-gray-900">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-4 text-gray-600">
          Halaman yang dicari tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="mt-7 inline-block rounded-xl bg-[#246b45] px-5 py-3 font-semibold text-white"
        >
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
