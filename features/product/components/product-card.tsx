import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "../types";

/** `preload` is for the one image that is likely the largest on screen. */
export function ProductCard({ product, preload = false }: { product: Product; preload?: boolean }) {
  return (
    <li>
      <Link
        href={`/products/${product.slug}`}
        className="block h-full rounded-xl border border-neutral-300 bg-white p-4 hover:border-emerald-800"
      >
        {product.imageUrl && (
          <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-lg">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
              preload={preload}
              className="object-cover"
            />
          </div>
        )}
        <h2 className="font-semibold break-words">{product.name}</h2>
        <p className="mt-1 line-clamp-2 text-sm break-words text-neutral-700">{product.description}</p>
        <p className="mt-3 font-semibold text-emerald-800">{formatPrice(product.price)}</p>
      </Link>
    </li>
  );
}
