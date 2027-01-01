import type { Metadata } from "next";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/features/product/components/product-card";
import { getProducts } from "@/features/product/queries";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Our products</h1>
      {products.length === 0 ? (
        <EmptyState message="No products yet." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} preload={index === 0} />
          ))}
        </ul>
      )}
    </>
  );
}
