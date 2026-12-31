"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";
import { isAdminHeader } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { readProductForm } from "./schema";
import type { FormState } from "./types";

async function requireAdmin() {
  if (!isAdminHeader((await headers()).get("authorization"))) throw new Error("Not allowed");
}

async function insert(name: string, price: number, description: string) {
  const base = slugify(name);
  // The UNIQUE index decides; on a clash, try again with a suffix.
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await db().execute<ResultSetHeader>(
        "INSERT INTO products (name, slug, price, description) VALUES (?, ?, ?, ?)",
        [name, slug, price, description],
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
    await insert(data.name, data.price, data.description);
  } else {
    await db().execute("UPDATE products SET name = ?, price = ?, description = ? WHERE id = ?", [
      data.name,
      data.price,
      data.description,
      id,
    ]);
  }
  updateTag("products");
  redirect("/admin/products");
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  await db().execute("DELETE FROM products WHERE id = ?", [id]);
  updateTag("products");
}
