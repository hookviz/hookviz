# Contributing to Hookviz Open-Source

Thank you for helping improve Hookviz Local Studio, `@hookviz/cli`, and the Hookviz Agent Skill. Every contribution helps video creators keep multi-gigabyte master cuts on their own hardware while diagnosing `0:00-0:03` retention drop-offs and rendering Safe-Zone SVG thumbnails.

## Local Development Setup

### Prerequisites

- Node.js `22+`
- `pnpm` `9+` (via `corepack enable`)
- Optional: Docker Desktop or Docker Engine for container testing

### Running from Source (`http://localhost:3100`)

```bash
git clone https://github.com/hookviz/hookviz.git
cd hookviz
cp pnpm-workspace.standalone.yaml pnpm-workspace.yaml
pnpm install
pnpm dev
```

Local Studio starts on **`http://localhost:3100`**.

To build and execute the CLI locally:

```bash
pnpm build
node apps/cli/dist/cli.js --help
```

### Running via Docker Compose (`http://localhost:3000`)

```bash
docker compose up --build
```

The containerized Local Studio listens on **`http://localhost:3000`**.

## Pull Request Standards & Quality Gates

Before opening a pull request, run the build and checks:

1. **Build:**
   ```bash
   pnpm build
   ```
2. **Strict TypeScript (`exactOptionalPropertyTypes` + `noUncheckedIndexedAccess`, zero `any`):**
   ```bash
   pnpm typecheck
   ```
3. **Unit & Isolation Test Suite (Vitest):**
   ```bash
   pnpm test
   ```

Additional code guidelines:
- Keep every TypeScript module strictly typed with zero `any` casts and zero silent empty `catch {}` blocks.
- Keep user-facing UI and documentation clear, creator-friendly, and free of internal infrastructure jargon or em-dashes.

## Clean-Room Public Repository Boundary

This repository contains ONLY the public `Apache-2.0` packages and applications:
- `apps/local-studio` (`@hookviz/open-local-studio`)
- `apps/cli` (`@hookviz/cli`)
- `packages/local-extractor` (`@hookviz/open-local-extractor`)
- `packages/cloud-sdk` (`@hookviz/open-cloud-sdk`)
- `skills/hookviz/SKILL.md` and public MCP / funding manifests (`server.json`, `glama.json`, `funding.json`)

Never introduce private cloud service dependencies, server-side OAuth client secrets, payment webhook secrets, or proprietary admin/warehouse references into this repository. `apps/local-studio/src/repo-isolation.test.ts` runs automatically on every test pass to guarantee 100% clean-room isolation.

## License

By submitting a pull request or contribution to this repository, you agree that your contribution will be licensed under the [Apache License, Version 2.0](LICENSE).
