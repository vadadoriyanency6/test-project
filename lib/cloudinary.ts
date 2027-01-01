import "server-only";
import { randomUUID } from "node:crypto";
import { signParams } from "./cloudinary-sign";

function config() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY or CLOUDINARY_API_SECRET. See .env.example");
  }
  return { cloud: CLOUDINARY_CLOUD_NAME, key: CLOUDINARY_API_KEY, secret: CLOUDINARY_API_SECRET };
}

function signedRequest(action: "upload" | "destroy", params: Record<string, string>) {
  const { cloud, key, secret } = config();
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud}/image/${action}`,
    fields: { ...signed, api_key: key, signature: signParams(signed, secret) },
  };
}

/** Lets the browser upload one photo straight to Cloudinary. The secret never leaves the server. */
export function signUpload() {
  return signedRequest("upload", {
    public_id: `products/${randomUUID()}`,
    allowed_formats: "jpg,png,webp",
    transformation: "c_limit,w_1600,h_1600",
  });
}

export function imageUrl(publicId: string | null, transformation = "") {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!publicId || !cloud) return null;
  return `https://res.cloudinary.com/${cloud}/image/upload/${transformation ? `${transformation}/` : ""}${publicId}`;
}

/** A failed cleanup only leaves an unused file behind, so it is logged and not thrown. */
export async function destroyImage(publicId: string) {
  try {
    const { url, fields } = signedRequest("destroy", { public_id: publicId, invalidate: "true" });
    const response = await fetch(url, { method: "POST", body: new URLSearchParams(fields) });
    if (!response.ok) console.error("Cloudinary delete failed", publicId, response.status);
  } catch (error) {
    console.error("Cloudinary delete failed", publicId, error);
  }
}
