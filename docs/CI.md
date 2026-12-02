# Continuous Integration (CI)

The backend is checked automatically when a pull request targets `main`. The workflow is in `.github/workflows/ci.yml`.

## What CI does

1. Checks out the pull request code.
2. Sets up Node.js 22 and caches npm packages using `server/package-lock.json`.
3. Installs dependencies using `npm ci`.
4. Runs `npx prisma generate` to create the TypeScript Prisma Client.
5. Runs `npm run typecheck` to check TypeScript without emitting code.
6. Runs `npm run build` to compile TypeScript into `server/dist`.

The build step verifies compilation. It does **not** prove the emitted JavaScript runs in production; runtime/startup testing and proper Node.js module resolution are follow-up work.

## Run the same checks locally

```bash
cd server
npm ci
npx prisma generate
npm run typecheck
npm run build
```

The baseline does not start PostgreSQL and does not perform database integration tests or migrations. Those can be added as a separate CI job in Phase 2.

## Configure required checks

After the first pull request workflow run appears, go to repository **Settings → Branches** (or **Rules → Rulesets**) and create protection for `main`. Enable **Require status checks to pass before merging** and choose the **backend** job from **Backend CI**. Also enable **Require a pull request before merging** if available.

## Future additions

- A frontend job with its own working directory and lockfile.
- ESLint checks (`npm run lint`).
- Unit tests (`npm test`, after replacing the placeholder test script).
- PostgreSQL service + migration and integration tests.
