
# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 1
**Shipped today:** Created the repo and monorepo folders (client, server, shared). Scaffolded the React + TypeScript client with Vite and got the dev server running on localhost:5173.
**Learned:** PowerShell's mkdir takes one name at a time (use commas for several folders). Vite's setup prompts change between versions, so I skipped the experimental options (DevTools, rolldown). npm workspaces need every listed folder to have its own package.json before npm install works.
**Stuck on:** "Missing script: dev:client". The root package.json still had the default contents from npm init, so my scripts were never added.
**Tomorrow:** Set up the shared package and Express server, then lint, CI and doc stubs.

### Assumptions
- Chose Express + React for familiarity; share-page meta tags will be injected by Express.
- Project name: TokenTrim.
- Using npm workspaces with a shared package so the client and server can use the same cost engine later.

## Day 2 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Shared package with a first test, Express server with a /api/health endpoint, root ESLint config, CI workflow, and stubs for all required docs.
**Learned:** I ran npm commands from the outer folder and got ENOENT, so now I check the prompt path first. With two ESLint configs in a monorepo, typescript-eslint needs tsconfigRootDir set, and the client's own config should be linted separately.
**Stuck on:** The lint "multiple candidate TSConfigRootDirs" error. Fixed by setting tsconfigRootDir in the root config and ignoring client/** there.
**Tomorrow:** Collect official model prices and write the cost engine with tests.