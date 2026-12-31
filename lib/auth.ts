/** HTTP Basic auth for the admin area. Denies everything when ADMIN_PASSWORD is not set. */
export function isAdminHeader(header: string | null) {
  const user = process.env.ADMIN_USER || "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !header?.startsWith("Basic ")) return false;
  return header.slice(6) === Buffer.from(`${user}:${password}`).toString("base64");
}
