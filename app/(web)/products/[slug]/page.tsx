import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/features/product/queries";
import { shareImageUrl } from "@/lib/image-store";
import { formatPrice } from "@/lib/format";
import { jsonLd, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  // Cache Components needs at least one entry, even with an empty table.
  return products.length ? products.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };

  const description = product.description.slice(0, 155);
  const shareImage = shareImageUrl(product.image, product.imageFileId);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description, url: `/products/${product.slug}`, images: shareImage ? [shareImage] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <article className="max-w-2xl">
      <Link href="/" className="inline-block py-2 text-sm underline">
        All products
      </Link>
      <h1 className="mt-2 text-2xl font-bold break-words">{product.name}</h1>
      <p className="mt-2 text-xl font-semibold text-emerald-800">{formatPrice(product.price)}</p>
      {product.imageUrl && (
        <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-xl bg-white">
          <Image src={product.imageUrl} alt={product.name} fill sizes="(min-width: 720px) 672px, 100vw" preload className="object-contain" />
        </div>
      )}
      <p className="mt-4 whitespace-pre-line break-words text-neutral-800">{product.description}</p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.imageUrl ? new URL(product.imageUrl, SITE_URL).href : undefined,
            offers: { "@type": "Offer", price: product.price, priceCurrency: "INR", url: `${SITE_URL}/products/${product.slug}` },
          }),
        }}
      />
    </article>
  );
}
