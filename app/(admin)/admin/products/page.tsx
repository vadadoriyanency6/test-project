import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { DeleteButton } from "@/features/product/components/delete-button";
import { getAdminProducts } from "@/features/product/queries";
import { formatPrice } from "@/lib/format";

async function ProductRows() {
  await connection(); // always read at request time
  const products = await getAdminProducts();
  if (products.length === 0) return <EmptyState message="No products yet. Add your first one." />;

  return (
    <ul className="space-y-3">
      {products.map((product) => (
        <li key={product.id} className="flex flex-col gap-3 rounded-xl border border-neutral-300 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-medium break-words">{product.name}</p>
            <p className="text-sm text-neutral-700">{formatPrice(product.price)}</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/products/${product.id}/edit`} prefetch={false} aria-label={`Edit ${product.name}`} className={buttonClass("outline")}>
              Edit
            </Link>
            <DeleteButton id={product.id} name={product.name} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminProductsPage() {
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Manage products</h1>
        <Link href="/admin/products/new" prefetch={false} className={buttonClass()}>
          Add product
        </Link>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <ProductRows />
      </Suspense>
    </>
  );
}
