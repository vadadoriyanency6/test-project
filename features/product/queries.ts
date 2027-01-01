import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { RowDataPacket } from "mysql2";
import { imageUrl } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import type { Product } from "./types";

const COLUMNS = "id, name, slug, price, description, image, updated_at AS updatedAt";

async function select(sql: string, params: (string | number)[] = []) {
  const [rows] = await db().execute<(Product & RowDataPacket)[]>(sql, params);
  return rows.map((row) => ({ ...row, imageUrl: imageUrl(row.image) }) as Product);
}

/** Public list, cached until an admin changes a product. */
export async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return select(`SELECT ${COLUMNS} FROM products ORDER BY id DESC LIMIT 100`);
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return (await select(`SELECT ${COLUMNS} FROM products WHERE slug = ? LIMIT 1`, [slug]))[0] ?? null;
}

/** Admin reads are never cached. */
export async function getAdminProducts() {
  return select(`SELECT ${COLUMNS} FROM products ORDER BY id DESC LIMIT 100`);
}

export async function getProductById(id: number) {
  return (await select(`SELECT ${COLUMNS} FROM products WHERE id = ? LIMIT 1`, [id]))[0] ?? null;
}
