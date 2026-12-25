import { Suspense } from "react";

import LoginForm from "./LoginForm";

export const metadata = {
  title: "Masuk pengurus",
  description: "Masuk ke dashboard pengurus website tugas kuliah.",
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center">
          Memuat…
        </main>
      }
    >
      <LoginForm expired={params?.expired === "1"} />
    </Suspense>
  );
}