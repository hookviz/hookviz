# Contributing to Hookviz

Use [Discussions](https://github.com/hookviz/hookviz/discussions) for setup help, connector proposals, and examples of your workflow. Use [Issues](https://github.com/hookviz/hookviz/issues/new/choose) for reproducible bugs and scoped feature requests. Include the affected component and a short example. Share only media you have permission to distribute, and redact credentials, account identifiers, and personal data from logs.

The public workspace contains the Local Studio, CLI, local extractor, and cloud SDK. Changes to the public workspace should use its public packages and documented service interfaces.

## Build and verify

Run the following from a standalone checkout with Node.js 22 and pnpm installed.

```sh
cp pnpm-workspace.standalone.yaml pnpm-workspace.yaml
pnpm install
pnpm build
pnpm typecheck
pnpm exec vitest run apps/local-studio/src/repo-isolation.test.ts apps/local-studio/src/registry-manifests.test.ts apps/cli/src/cli.test.ts
```

Open a focused pull request against `main`. Explain the problem, what changed, and how you verified it. Update the relevant docs when you change a user-facing command, configuration option, or public interface.

Report security issues privately to `ansh_upadhyay@icloud.com`.
