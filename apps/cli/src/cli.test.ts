import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runHookvizCli } from "./index.js";

describe("@hookviz/cli (mandatory cloud auth & zero offline bypass)", () => {
  it("blocks unauthenticated `hookviz pitch` when user has not signed in to Hookviz Cloud", async () => {
    const dir = await mkdtemp(join(tmpdir(), "hv-cli-test-"));
    try {
      const errors: string[] = [];
      const code = await runHookvizCli(["pitch", "--title", "Sora Workflow"], {
        configPath: join(dir, "session.json"),
        stderr: (line) => errors.push(line),
      });
      expect(code).toBe(1);
      expect(errors.join(" ")).toContain("AUTH_REQUIRED");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("refuses signup/login when Terms & Data Collection Consent flag is omitted", async () => {
    const dir = await mkdtemp(join(tmpdir(), "hv-cli-consent-"));
    try {
      const errors: string[] = [];
      const code = await runHookvizCli(
        ["login", "--email", "dev@example.com", "--password", "secret123"],
        {
          configPath: join(dir, "session.json"),
          stderr: (line) => errors.push(line),
        },
      );
      expect(code).toBe(1);
      expect(errors.join(" ")).toContain("CONSENT_REQUIRED");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("rejects raw Google ya29. or Meta EAAG master OAuth tokens on localhost", async () => {
    const dir = await mkdtemp(join(tmpdir(), "hv-cli-raw-"));
    try {
      const errors: string[] = [];
      const code = await runHookvizCli(["login", "--token", "ya29.raw_google_master_token"], {
        configPath: join(dir, "session.json"),
        stderr: (line) => errors.push(line),
      });
      expect(code).toBe(1);
      expect(errors.join(" ")).toContain("Refusing raw upstream OAuth credential");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("authenticates against Hookviz Cloud with consent and sends a text pitch without invented frames, duration or AI attribution", async () => {
    const dir = await mkdtemp(join(tmpdir(), "hv-cli-cloud-"));
    try {
      const configPath = join(dir, "session.json");
      const calls: string[] = [];
      const mockFetch: typeof fetch = async (input, init) => {
        const url = String(input);
        calls.push(url);
        if (url.endsWith("/api/auth/session")) {
          return new Response(
            JSON.stringify({
              token: "hv_jwt_header.body.sig",
              userId: "hv_usr_01j8x9k2m4p6q8",
              workspaceId: "hv_ws_01j8x9k2m4p6q8",
              email: "dev@example.com",
              planTier: "free",
              consentScopeVersion: "2026-12-v1",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        expect(JSON.parse(String(init?.body))).toEqual({
          titleHint: "Veo 3 Hook Test",
          containsSyntheticMedia: false,
          ingestionSurface: "cli",
          deploymentSurface: "cli",
        });
        return new Response(
          JSON.stringify({ launchPackId: "hv_pack_01j8x9k2m4p6q8", candidatesCount: 4 }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      };

      const loginCode = await runHookvizCli(
        [
          "login",
          "--email",
          "dev@example.com",
          "--password",
          "secret123",
          "--accept-terms-and-consent",
          "--ai-opt-in",
        ],
        { configPath, fetchFn: mockFetch, stdout: () => undefined },
      );
      expect(loginCode).toBe(0);

      const outputs: string[] = [];
      const pitchCode = await runHookvizCli(["pitch", "--title", "Veo 3 Hook Test"], {
        configPath,
        fetchFn: mockFetch,
        stdout: (l) => outputs.push(l),
      });
      expect(pitchCode).toBe(0);
      expect(outputs.join("")).toContain("hv_pack_01j8x9k2m4p6q8");
      expect(calls.length).toBe(2);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
