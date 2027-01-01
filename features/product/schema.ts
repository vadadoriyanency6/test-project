import type { ProductInput } from "./types.ts";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** Checked in the browser before a photo is uploaded. */
export function checkImageFile(file: { type: string; size: number }) {
  if (!IMAGE_TYPES.includes(file.type)) return "Choose a JPG, PNG or WebP image.";
  if (file.size > IMAGE_MAX_BYTES) return "Image must be 5 MB or smaller.";
  return null;
}

export function readProductForm(form: FormData) {
  const values = {
    name: String(form.get("name") ?? "").trim(),
    price: String(form.get("price") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
    image: String(form.get("image") ?? "").trim(),
    imageFileId: String(form.get("imageFileId") ?? "").trim(),
  };

  const errors: Partial<Record<keyof ProductInput, string>> = {};
  if (values.name.length < 2 || values.name.length > 120) errors.name = "Name must be 2 to 120 characters.";
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(values.price) || Number(values.price) <= 0) errors.price = "Enter a price above 0.";
  if (values.description.length < 10 || values.description.length > 2000) {
    errors.description = "Description must be 10 to 2000 characters.";
  }

  // Only IDs this app created are accepted.
  const validImage = values.imageFileId
    ? /^\/products\/[\w.-]+$/.test(values.image) && /^[a-zA-Z0-9]{10,64}$/.test(values.imageFileId)
    : !values.image || /^(products\/[0-9a-f-]{36}|netlify\/[0-9a-f-]{36}\.(jpeg|png|webp))$/.test(values.image);
  if (!validImage) errors.image = "Upload the image again.";

  const data: ProductInput = {
    name: values.name,
    price: Number(values.price),
    description: values.description,
    image: values.image || null,
    imageFileId: values.imageFileId || null,
  };
  return { values, errors, data, ok: Object.keys(errors).length === 0 };
}
