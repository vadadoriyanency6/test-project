"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-bold">Something went wrong</h1>
      <Button onClick={reset}>Try again</Button>
    </>
  );
}
