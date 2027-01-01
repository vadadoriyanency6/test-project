import "server-only";
import * as cloudinary from "./cloudinary";
import * as imagekit from "./imagekit";
import * as blobs from "./netlify-blobs";

// IMAGE_STORE picks where new photos go. Saved photos are read from wherever they were uploaded:
// ImageKit photos have a file ID, Netlify Blobs names start with "netlify/", the rest are Cloudinary.
const isBlob = (image: string | null) => image?.startsWith("netlify/") ?? false;
const blobUrl = (image: string) => `/api/images/${image.slice("netlify/".length)}`;

export function signUpload() {
  // Netlify Blobs has no browser upload, so the file goes through this app's own route.
  if (process.env.IMAGE_STORE === "netlify") return { store: "netlify" as const, url: "/api/upload", fields: {} };
  return process.env.IMAGE_STORE === "imagekit"
    ? { store: "imagekit" as const, ...imagekit.signUpload() }
    : { store: "cloudinary" as const, ...cloudinary.signUpload() };
}

export function imageUrl(image: string | null, fileId: string | null) {
  if (image && isBlob(image)) return blobUrl(image);
  return fileId ? imagekit.imageUrl(image) : cloudinary.imageUrl(image);
}

/** 1200x630 version for social sharing. */
export function shareImageUrl(image: string | null, fileId: string | null) {
  if (image && isBlob(image)) return blobUrl(image);
  return fileId ? imagekit.imageUrl(image, "w-1200,h-630") : cloudinary.imageUrl(image, "c_fill,w_1200,h_630");
}

export async function destroyImage(image: string, fileId: string | null) {
  if (isBlob(image)) {
    await blobs.remove(image).catch((error) => console.error("Netlify Blobs delete failed", image, error));
    return;
  }
  await (fileId ? imagekit.destroyImage(fileId) : cloudinary.destroyImage(image));
}
