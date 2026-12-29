export function getApiBaseUrl() {
  return (
    process.env.API_INTERNAL_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    ""
  ).replace(/\/$/, "");
}

export function getPublicImageUrl(path) {
  if (!path) return null;

  const internalUrl = process.env.API_INTERNAL_URL?.replace(/\/$/, "");
  const publicUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (
    internalUrl &&
    publicUrl &&
    (path === internalUrl || path.startsWith(`${internalUrl}/`))
  ) {
    return `${publicUrl}${path.slice(internalUrl.length)}`;
  }
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${publicUrl || getApiBaseUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}
