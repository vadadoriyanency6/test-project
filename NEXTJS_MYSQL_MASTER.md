# Next.js + MySQL Master File (SEO + Performance)

Use this for every new project. Versions checked on 30 Dec 2026. Re-check them before starting a project.

**Target:** Lighthouse SEO 95+ and Performance 95+ on **mobile**, on every public page.

## 0. Rules for whoever writes the code (developer or AI)

- Read this file before writing code. Read the docs bundled in `node_modules/next/dist/docs/` for the installed version.
- Server Component by default. Add `"use client"` only for state, events or browser APIs, on the smallest component possible.
- A page is not done until it passes the checklist in section 12.
- Do not add a library without checking its size and whether plain code is enough.

## 1. Stack

| Part | Use |
|---|---|
| Next.js | 16.5 (App Router, Turbopack) |
| React | 19.3 |
| Node.js | Current LTS (minimum 20.9) |
| TypeScript | The version `create-next-app` installs |
| CSS | Tailwind CSS 4 |
| Database | MySQL with `mysql2` 3 |

Start: `npx create-next-app@latest`

Do not use `--webpack` in a new project: Next.js 17 (announced for early 2027) removes it.

## 2. Folder structure

```
app/(web)/          public pages (no business logic)
app/(admin)/        admin pages
app/api/            API routes, webhooks
features/<name>/    one folder per main module in the requirement
  components/       UI used only by this feature
  queries.ts        read queries (cached, server only)
  actions.ts        writes (Server Actions)
  schema.ts         input validation
  types.ts
components/ui/      Button, Input, Modal
components/shared/  DataTable, FormField, Pagination, EmptyState
hooks/              shared React hooks
lib/                db.ts, auth.ts, seo.ts, env, formatting
mysql/              numbered migration files
tests/
proxy.ts            redirects and light checks (replaces middleware.ts)
```

A small site (3-4 pages) does not need `features/`.

## 3. Config

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    remotePatterns: [
      // { protocol: "https", hostname: "your-image-host.com" },
    ],
  },
};

export default nextConfig;
```

## 4. Caching and data

- Cache public reads with `"use cache"`, `cacheLife` and `cacheTag`.
- Per-user data (cart, orders, account) is never put in a shared cache. Wrap it in `<Suspense>` with a skeleton of the same size.
- With `cacheComponents` on, do not use `export const revalidate` or `export const dynamic`.
- `params`, `searchParams`, `cookies()` and `headers()` are async: always `await` them.
- Run independent queries together with `Promise.all`.

```ts
// features/product/queries.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);

  const [rows] = await db.execute(
    "SELECT id, name, slug, price, image, description FROM products WHERE slug = ? LIMIT 1",
    [slug],
  );
  return (rows as Product[])[0] ?? null;
}
```

After a change:

| Where | Call |
|---|---|
| Server Action (admin must see it at once) | `updateTag("products")` |
| Route handler or webhook | `revalidateTag("products", "max")` |

## 5. MySQL

- One connection pool, reused (keep it on `globalThis` in development).
- Always use `?` parameters. Never build SQL by joining strings.
- Index every column used in `WHERE`, `ORDER BY` and `JOIN`. Slugs are `UNIQUE`.
- Select only the columns you need. No `SELECT *`.
- No query inside a loop; use a `JOIN` or `IN (...)`.
- Paginate every list. With `mysql2`, `LIMIT ?` can fail in `execute()`: use `query()` there, after validating the numbers.
- Use transactions for orders, payments and stock.
- `utf8mb4` charset, money as `DECIMAL`, never `FLOAT`.
- Database and app server in the same region, near the users.
- Check slow queries with `EXPLAIN`. Take daily backups and test a restore.

## 6. Performance

Core Web Vitals, "good" at the 75th percentile:

| Metric | Limit |
|---|---|
| LCP | 2.5 s or less |
| INP | 200 ms or less |
| CLS | 0.1 or less |

**Images**
- Always `next/image` with `sizes`, plus `width`/`height` or `fill`.
- Only the one main (LCP) image gets `preload={true}`. `priority` is deprecated.
- All other images stay lazy (the default).

**Fonts:** `next/font`, at most 2 families, only the weights used.

**JavaScript**
- Keep client components small.
- `dynamic()` for modals, charts, editors and anything below the fold.
- Third-party scripts through `next/script` with `strategy="lazyOnload"` where possible.
- Animations: CSS first. Animate only `transform` and `opacity`.

**Layout:** reserve space for images, banners, ads and skeletons.

**Video:** no autoplay video as the main element. Show a poster and load on tap.

## 7. SEO

- `metadataBase`, default title and title template in the root layout.
- Every public page has its own title, description and canonical URL.
- Clean slugs. If a slug changes, redirect the old URL permanently.
- One `H1` per page, correct heading order, `alt` on images, real `<Link>` for navigation.
- Content that must rank is rendered on the server.
- `app/sitemap.ts` (from the database) and `app/robots.ts`.
- Block admin, cart and account pages from indexing (`robots: { index: false }`).
- JSON-LD: `Organization`, `BreadcrumbList`, `Product`, `Article` as they apply.
- Open Graph image (1200×630) for shareable pages.
- A missing item returns `notFound()`.

```ts
// app/(web)/products/[slug]/page.tsx
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };

  return {
    title: product.name,
    description: product.description.slice(0, 155),
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { images: [product.image] },
  };
}
```

## 8. Security

- Check login and permission inside every Server Action and API route. `proxy.ts` alone is not enough.
- Validate all input on the server.
- Hash passwords. Session in an `httpOnly`, `secure` cookie.
- Secrets only in `.env.local` or host settings. Never in Git, never with `NEXT_PUBLIC_`.
- Verify payment amount and signature on the server.
- Rate limit login and OTP.

## 9. Login, errors and env

- Login: database sessions or signed tokens (`jose`) in an `httpOnly`, `secure`, `sameSite=lax` cookie. Passwords hashed with `bcryptjs`. Use one method across the project.
- `error.tsx`, `global-error.tsx` and `not-found.tsx` exist. Users never see stack traces or SQL errors.
- Log server errors with context, without passwords, tokens or personal data. Use an error monitoring service in production.
- Check all required env variables at startup and fail with a clear message. Keep `.env.example` up to date.
- Security headers in `next.config.ts`: `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and a Content Security Policy.

## 10. Accessibility

- Every input has a label. Every icon button has an `aria-label`.
- Everything works with the keyboard and has a visible focus.
- Text contrast at least 4.5:1. Tap targets large enough for a thumb.

## 11. Testing

- Unit tests for price, discount, stock and validation logic.
- Playwright tests for the main flows (login, order, payment, admin).
- Every bug fix gets a test. All old tests still pass after a new feature.

## 12. Checklist per page

- [ ] `npm run build` passes, with no errors
- [ ] Tested on the production build (`npm start`), not `npm run dev`
- [ ] Mobile Lighthouse: Performance 95+, SEO 95+
- [ ] Title, description, canonical, one H1, image alt
- [ ] No layout shift
- [ ] Loading, empty and error states work
- [ ] Works on a small phone screen

## 13. Before and after going live

- [ ] Staging is tested, and staging is set to `noindex`
- [ ] HTTPS, one domain version (www or non-www)
- [ ] Sitemap submitted in Google Search Console
- [ ] PageSpeed Insights run on the live URL
- [ ] Real user Core Web Vitals and errors are monitored
- [ ] Database backup is running

## Sources

- https://nextjs.org/docs/app/guides/production-checklist
- https://nextjs.org/docs/app/getting-started/caching
- https://nextjs.org/docs/app/api-reference/components/image
- https://web.dev/articles/vitals
