import "server-only";
import { createHmac, randomUUID } from "node:crypto";

function config() {
  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY } = process.env;
  if (!IMAGEKIT_PUBLIC_KEY || !IMAGEKIT_PRIVATE_KEY || !process.env.IMAGEKIT_URL_ENDPOINT) {
    throw new Error("Missing IMAGEKIT_URL_ENDPOINT, IMAGEKIT_PUBLIC_KEY or IMAGEKIT_PRIVATE_KEY. See .env.example");
  }
  return { publicKey: IMAGEKIT_PUBLIC_KEY, privateKey: IMAGEKIT_PRIVATE_KEY };
}

/** One-time permission for a browser upload. The private key never leaves the server. */
export function signUpload() {
  const { publicKey, privateKey } = config();
  const token = randomUUID();
  const expire = String(Math.floor(Date.now() / 1000) + 600);
  return {
    url: "https://upload.imagekit.io/api/v1/files/upload",
    fields: {
      publicKey,
      token,
      expire,
      signature: createHmac("sha1", privateKey).update(token + expire).digest("hex"),
      folder: "/products",
    },
  };
}

export function imageUrl(path: string | null, transformation = "") {
  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT?.replace(/\/$/, "");
  if (!path || !endpoint) return null;
  return `${endpoint}${path}${transformation ? `?tr=${transformation}` : ""}`;
}

/** A failed cleanup only leaves an unused file behind, so it is logged and not thrown. */
export async function destroyImage(fileId: string) {
  try {
    const authorization = `Basic ${Buffer.from(`${config().privateKey}:`).toString("base64")}`;
    const response = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
      method: "DELETE",
      headers: { authorization },
    });
    if (!response.ok) console.error("ImageKit delete failed", fileId, response.status);
  } catch (error) {
    console.error("ImageKit delete failed", fileId, error);
  }
}
