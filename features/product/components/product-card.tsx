import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "../types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <li>
      <Link
        href={`/products/${product.slug}`}
        className="block h-full rounded-xl border border-neutral-300 bg-white p-4 hover:border-emerald-800"
      >
        <h2 className="font-semibold break-words">{product.name}</h2>
        <p className="mt-1 line-clamp-2 text-sm break-words text-neutral-700">{product.description}</p>
        <p className="mt-3 font-semibold text-emerald-800">{formatPrice(product.price)}</p>
      </Link>
    </li>
  );
}
