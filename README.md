# test-folder: Product CRUD (Next.js + MySQL)

## Chalavva
1. MySQL server chalu karo (XAMPP, MySQL installer ke online MySQL).
2. `.env.local` ma DB_USER, DB_PASSWORD ane ADMIN_PASSWORD lakho (sample: `.env.example`).
3. `pnpm install`
4. `pnpm db:setup` (database ane table banave)
5. `pnpm dev` pachi http://localhost:3000

Admin: http://localhost:3000/admin/products (login: ADMIN_USER / ADMIN_PASSWORD)

## Check
`pnpm check` = lint + test + build + Lighthouse. Chalu database joiye, ane
`lighthouserc.cjs` ma lakhelu product URL database ma hovu joiye.

## Folder
- `app/` fakt page
- `features/product/` product nu badhu (queries, actions, validation, components)
- `components/ui`, `components/shared` reusable UI
- `lib/` database, auth, SEO, format
- `mysql/` table ni SQL files
