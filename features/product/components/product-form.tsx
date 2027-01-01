"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";
import { saveProduct } from "../actions";
import type { Product } from "../types";
import { ImageField } from "./image-field";

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), {});
  const [uploading, setUploading] = useState(false);
  // After a failed submit, keep what the user typed.
  const value = (key: "name" | "price" | "description") => state.values?.[key] ?? String(product?.[key] ?? "");

  return (
    <form action={action} className="max-w-lg space-y-4">
      <FormField label="Name" name="name" defaultValue={value("name")} error={state.errors?.name} required />
      <FormField label="Price (₹)" name="price" inputMode="decimal" defaultValue={value("price")} error={state.errors?.price} required />
      <FormField label="Description" name="description" multiline defaultValue={value("description")} error={state.errors?.description} required />
      <ImageField
        defaultId={product?.image ?? null}
        defaultFileId={product?.imageFileId ?? null}
        defaultUrl={product?.imageUrl ?? null}
        error={state.errors?.image}
        busy={uploading}
        onBusyChange={setUploading}
      />
      <Button type="submit" disabled={pending || uploading}>
        {pending ? "Saving..." : "Save product"}
      </Button>
    </form>
  );
}
