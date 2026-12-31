import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link href="/" className="mt-3 inline-block py-2 underline">
        Back to products
      </Link>
    </>
  );
}
