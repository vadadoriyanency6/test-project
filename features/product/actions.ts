"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { destroyImage, signUpload } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { isAdminHeader } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { readProductForm } from "./schema";
import type { FormState, ProductInput } from "./types";

async function requireAdmin() {
  if (!isAdminHeader((await headers()).get("authorization"))) throw new Error("Not allowed");
}

export async function getImageUpload() {
  await requireAdmin();
  return signUpload();
}

async function currentImage(id: number) {
  const [rows] = await db().execute<RowDataPacket[]>("SELECT image FROM products WHERE id = ? LIMIT 1", [id]);
  return (rows[0]?.image as string | null) ?? null;
}

async function insert({ name, price, description, image }: ProductInput) {
  const base = slugify(name);
  // The UNIQUE index decides; on a clash, try again with a suffix.
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await db().execute<ResultSetHeader>(
        "INSERT INTO products (name, slug, price, description, image) VALUES (?, ?, ?, ?, ?)",
        [name, slug, price, description, image],
      );
      return;
    } catch (error) {
      if ((error as { code?: string }).code !== "ER_DUP_ENTRY") throw error;
    }
  }
  throw new Error("Could not create a unique URL for this product");
}

/** Creates when id is null, otherwise updates. The slug stays the same so old links keep working. */
export async function saveProduct(id: number | null, _state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { ok, data, errors, values } = readProductForm(form);
  if (!ok) return { errors, values };

  if (id === null) {
    await insert(data);
  } else {
    const oldImage = await currentImage(id);
    await db().execute("UPDATE products SET name = ?, price = ?, description = ?, image = ? WHERE id = ?", [
      data.name,
      data.price,
      data.description,
      data.image,
      id,
    ]);
    if (oldImage && oldImage !== data.image) await destroyImage(oldImage);
  }
  updateTag("products");
  redirect("/admin/products");
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const image = await currentImage(id);
  await db().execute("DELETE FROM products WHERE id = ?", [id]);
  if (image) await destroyImage(image);
  updateTag("products");
}
