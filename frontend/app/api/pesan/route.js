import { NextResponse } from "next/server";

import { getApiBaseUrl } from "../../../lib/api";

export async function POST(request) {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    return NextResponse.json(
      {
        status: "error",
        message: "Alamat API belum dikonfigurasi.",
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Format data pesan tidak valid.",
      },
      { status: 400 }
    );
  }

  const payload = {
    nama: typeof body?.nama === "string" ? body.nama : "",
    email: typeof body?.email === "string" ? body.email : "",
    subjek: typeof body?.subjek === "string" ? body.subjek : "",
    pesan: typeof body?.pesan === "string" ? body.pesan : "",
  };

  const headers = {
    "Content-Type": "application/json",
  };
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  if (forwardedFor) {
    headers["X-Forwarded-For"] = forwardedFor;
  } else if (realIp) {
    headers["X-Forwarded-For"] = realIp;
  }

  try {
    const response = await fetch(`${apiUrl}/api/pesan/`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const text = await response.text();
    let result = null;
    if (text) {
      try {
        result = JSON.parse(text);
      } catch {
        result = null;
      }
    }

    if (result !== null) {
      return NextResponse.json(result, { status: response.status });
    }

    return NextResponse.json(
      {
        status: response.ok ? "success" : "error",
        message: response.ok
          ? "Pesan berhasil dikirim."
          : "Server API mengembalikan respons tidak valid.",
      },
      { status: response.ok ? response.status : response.status >= 400 ? response.status : 502 }
    );
  } catch (error) {
    console.error("Proxy POST /api/pesan/ gagal:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Tidak dapat terhubung ke server API. Silakan coba kembali.",
      },
      { status: 502 }
    );
  }
}
