"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteProduct } from "../actions";

export function DeleteButton({ id, name }: { id: number; name: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      disabled={pending}
      aria-label={`Delete ${name}`}
      onClick={() => {
        if (confirm(`Delete "${name}"?`)) start(() => deleteProduct(id));
      }}
    >
      {pending ? "Deleting..." : "Delete"}
    </Button>
  );
}
