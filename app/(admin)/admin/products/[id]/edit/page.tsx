import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { ProductForm } from "@/features/product/components/product-form";
import { getProductById } from "@/features/product/queries";

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const id = Number((await params).id);
  const product = Number.isInteger(id) && id > 0 ? await getProductById(id) : null;
  if (!product) notFound();
  return <ProductForm product={product} />;
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Edit product</h1>
      <Suspense fallback={<ListSkeleton />}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}
