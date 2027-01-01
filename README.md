# Shortlink

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Clerk, and PostgreSQL via Prisma.

## Local setup

1. Use Node.js 22.13+ and run `npm ci`.
2. Copy `.env.example` to `.env`. In PowerShell, run `Copy-Item .env.example .env`.
3. Set `DATABASE_URL` to a PostgreSQL database you created. Add the publishable and secret keys from the same [Clerk application](https://dashboard.clerk.com/).
4. Run `npx prisma generate`, then `npx prisma migrate deploy`.
5. Run `npm run dev` and open [localhost:3000](http://localhost:3000). Sign in to create and manage links.

Log in and Sign up open Clerk forms on the landing page. Both send you to the protected /dashboard. Without Clerk keys only the landing page is available. Set the keys before building for production. Share links from your public deployment since Copy uses the current origin.

The alias `dashboard` is reserved. Aliases are case-sensitive and accept 1–48 ASCII letters, digits, underscores or hyphens. Leave the alias blank for a random code. Public GET requests count as clicks, including automated visits. Refresh the dashboard to see updated totals.
