export default function Loading() {
  return (
    <main className="flex min-h-[50vh] flex-1 items-center justify-center px-6 py-16">
      <div role="status" className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fff0d2] text-[#c88716]">
          <span className="animate-spin text-2xl" aria-hidden="true">✿</span>
        </span>
        <p className="mt-4 font-bold text-[#315b40]">Sebentar ya, sedang memuat...</p>
      </div>
    </main>
  );
}
