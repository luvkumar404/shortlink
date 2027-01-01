# Shortlink

## Objective

Shortlink turns long web addresses into short, shareable URLs. Link owners can choose a memorable alias, copy a short URL, and see how often people open it. Anyone can follow a short link without creating an account.

## Tech stack

![Next.js](https://img.shields.io/badge/Next.js-111111?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-153447?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-036985?style=flat-square&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-18181B?style=flat-square&logo=shadcnui&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-6246CD?style=flat-square&logo=clerk&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-27374D?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white)

| Layer | Role |
| --- | --- |
| Next.js 16, React 19, TypeScript | App Router pages, Server Actions, and the public redirect handler |
| Tailwind CSS 4 and shadcn/ui | Responsive layouts, buttons, and form inputs |
| Clerk | Sign-in and sign-up forms, sessions, and user identity |
| Prisma 6 and PostgreSQL | Link storage, unique aliases, and atomic click increments |

## Architecture

A browser sends requests to the Next.js App Router. Clerk identifies the owner, and the Next.js server uses Prisma to read and write PostgreSQL. Visitors can open a short URL without a Clerk session.

![Request sequence showing how the browser submits a URL, Next.js creates a code, PostgreSQL stores the mapping, and the browser follows a 302 redirect.](docs/architecture.svg)

[View the full diagram](docs/architecture.svg) | [Download the editable Excalidraw file](docs/architecture.excalidraw?raw=1) and open it in [Excalidraw](https://excalidraw.com/).

### HTTP routes and Server Actions

Shortlink has **no separate REST API for link management**. The dashboard invokes [Next.js Server Actions](src/app/actions.ts) through framework-managed POST requests. Next.js identifies the action to run, so sending a plain JSON POST to `/dashboard` won't invoke it.

| Client request | Server code | What happens |
| --- | --- | --- |
| `GET /` | [Landing page](src/app/page.tsx) | Shows Clerk login and signup options or redirects signed-in users to the dashboard. |
| `GET /dashboard` | [Dashboard page](src/app/dashboard/page.tsx) | Checks the session and fetches the owner's links, newest first. Signed-out users return to `/`. |
| `POST /dashboard` | `createLink(form)` | Validates the destination and optional alias, inserts the link, and refreshes the dashboard. |
| `POST /dashboard` | `deleteLink(id)` | Deletes a row only when both its ID and its owner match the request and Clerk session. |
| `GET /[code]` | [Public route handler](src/app/%5Bcode%5D/route.ts) | Increments clicks and redirects with `302`, or returns `404` for an invalid or missing code. |

Search and copy run in the [browser](src/app/dashboard.tsx) without an API request.

### How a short link is created and stored

Suppose Shortlink runs at `https://s.example`. An owner submits `https://example.org/guide` with the alias `guide`.

1. The browser sends the URL and alias as form data. The server takes the owner ID from the Clerk session and validates the HTTP or HTTPS destination.
2. The server uses the alias as the code. If the alias is blank, it encodes six random bytes as an eight-character URL-safe string.
3. Prisma inserts a row into the [PostgreSQL Link table](prisma/schema.prisma). The unique index on `code` prevents duplicates. A taken custom alias returns an error. For generated codes, the server makes up to five attempts.
4. The dashboard reloads the owner's links. **Copy** combines the browser's origin with the stored code to produce `https://s.example/guide`.

| id | ownerId | code | url | clicks | createdAt |
| --- | --- | --- | --- | ---: | --- |
| Generated CUID | `user_123` | `guide` | `https://example.org/guide` | 0 | Insertion time |

Aliases are case-sensitive and accept 1 to 48 ASCII letters, digits, hyphens, or underscores. [Reserved names](src/lib/code.ts) include `dashboard`.

### How the redirect works

When a visitor opens `https://s.example/guide`, the browser sends `GET /guide`. Prisma increments `clicks` from 0 to 1 and returns the destination in the same database operation. The server responds with the following headers.

```http
HTTP/1.1 302 Found
Location: https://example.org/guide
Cache-Control: no-store
```

The browser then requests `https://example.org/guide` directly from the destination website. Each successful lookup counts as a click, including repeat visits and automated requests.

## Local setup

Use Node.js 22.13 or later, npm, an empty PostgreSQL database (local or hosted), and a [Clerk application](https://dashboard.clerk.com/). Run the commands from the project root.

### 1. Install dependencies

```sh
npm ci
```

### 2. Configure the environment

Copy [`.env.example`](.env.example) to `.env`. In PowerShell, use `Copy-Item .env.example .env`. On macOS or Linux, use `cp .env.example .env`.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string for the development database |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Publishable key from your Clerk application |
| `CLERK_SECRET_KEY` | Secret key from the same Clerk application |

Keep `.env` private. Without both Clerk keys, you can preview the landing page, but authentication and the dashboard are unavailable.

### 3. Initialize the database

```sh
npx prisma generate
npx prisma migrate deploy
```

The first command generates Prisma Client. The second applies the [committed migrations](prisma/migrations) and creates the `Link` table and indexes. If Prisma reports that `public.Link` is missing, check that `DATABASE_URL` points to the intended database and run `npx prisma migrate status` to identify pending migrations.

### 4. Start the app

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000), sign in, and create a link. **Copy** uses the current site's origin, so links copied from localhost are for local use. Use a publicly accessible deployment to share links with others.

## Continuous integration

The [GitHub Actions workflow](.github/workflows/ci.yml) runs on pull requests and pushes to `master`. You can also start it from **Actions → CI → Run workflow** once the workflow is on the default branch.

CI installs locked dependencies on Node.js 22, validates the Prisma schema, generates Prisma Client, runs ESLint, and builds Next.js with TypeScript checks. It applies migrations to a fresh PostgreSQL 16 database and fails if the resulting schema differs from `prisma/schema.prisma`.

The database lasts for one job. CI requires no Clerk keys or Neon credentials and does not deploy the app.

## Contributing

1. Fork the repository, clone your fork, and follow the local setup steps.
2. Create a branch with `git switch -c feature/your-change`.
3. Make a focused change. If you modify the [Prisma schema](prisma/schema.prisma), create a migration with `npx prisma migrate dev --name describe_change` and include it in your commit.
4. Run `npm run lint` and `npm run build`. Check the affected flow in your browser.
5. Open a pull request describing the change and how you verified it. Include screenshots for UI changes.

## Author

**Love Kumar Chaudhary**
