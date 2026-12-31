import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} - Browse Products and Prices`, template: `%s | ${SITE_NAME}` },
  description: "Browse our products with clear prices and descriptions.",
  openGraph: { siteName: SITE_NAME, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
        <header className="border-b border-neutral-300 bg-white">
          <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center justify-between px-4">
            <Link href="/" className="py-3 font-semibold">
              {SITE_NAME}
            </Link>
            <Link href="/admin/products" prefetch={false} className="py-3 text-sm">
              Admin
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
