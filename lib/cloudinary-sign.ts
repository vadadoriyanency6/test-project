import { createHash } from "node:crypto";

/** Cloudinary request signature: SHA-1 of the sorted parameters followed by the API secret. */
export function signParams(params: Record<string, string>, secret: string) {
  const text = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(text + secret).digest("hex");
}
