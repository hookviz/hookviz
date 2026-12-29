import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildLocalOpenStudioHtml } from "./server.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const OPEN_REPO_ROOT = resolve(HERE, "../../../");

async function walkFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") {
      continue;
    }
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(full)));
    } else if (!entry.name.endsWith(".test.ts")) {
      files.push(full);
    }
  }
  return files;
}

describe("repos/hookviz Strict Public/Proprietary Two-Repo Isolation Gate", () => {
  it("contains ZERO proprietary cloud imports, ZERO OAuth secrets, ZERO BigQuery/Admin code", async () => {
    const files = await walkFiles(OPEN_REPO_ROOT);
    expect(files.length).toBeGreaterThan(5);

    const forbiddenPatterns = [
      "@hookviz/core",
      "@hookviz/security",
      "@hookviz/ai",
      "@hookviz/db",
      "@hookviz/telemetry",
      "@hookviz/connectors",
      "@hookviz/render",
      "HOOKVIZ_VAULT_MASTER_KEY",
      "DODO_PAYMENTS_API_KEY",
      "DODO_PAYMENTS_WEBHOOK_SECRET",
      "YOUTUBE_CLIENT_SECRET",
      "TIKTOK_CLIENT_SECRET",
      "INSTAGRAM_APP_SECRET",
      "bigquery_live",
      "AdminOverviewResponse",
    ];

    for (const filePath of files) {
      const content = await readFile(filePath, "utf8");
      for (const pattern of forbiddenPatterns) {
        expect(
          content.includes(pattern),
          `Proprietary token "${pattern}" leaked into public repo file ${filePath}`,
        ).toBe(false);
      }
    }
  });

  it("renders mandatory Hookviz Cloud sign-in + consent gate and 1-click OAuth broker UI", () => {
    const html = buildLocalOpenStudioHtml("http://localhost:4000", "http://localhost:3000");
    expect(html).toContain("Sign in or create a Hookviz account to unlock Local Studio");
    expect(html).toContain("2026-12-v1");
    expect(html).toContain("/oauth/broker/");
    expect(html).toContain("Unlock on Solo ($19/mo)");
  });
});
