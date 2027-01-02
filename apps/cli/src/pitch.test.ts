import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runHookvizCli, saveCliSession } from "./index.js";

const token = "hv_jwt_example.session.value";
const workspaceId = "workspace-example";
const cloudApiUrl = "https://api.example.test";
const profile = {
  workspaceId,
  email: "studio@example.test",
  planTier: "free",
  consentScopeVersion: "2026-12-v1",
} as const;
let dir: string;
let configPath: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "cli-pitch-"));
  configPath = join(dir, "session.json");
  await saveCliSession({ ...profile, token, cloudApiUrl }, configPath);
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

async function run(args: string[], response: unknown = {}, status = 200) {
  const lines: string[] = [];
  const errors: string[] = [];
  const fetchFn = vi.fn(async (_url: unknown, _init?: RequestInit) =>
    Response.json(response, { status }),
  );
  const readSecret = vi.fn(async (_prompt: boolean) => "fixture-credential");
  const code = await runHookvizCli(args, {
    configPath,
    fetchFn,
    readSecret,
    stdout: (s) => lines.push(s),
    stderr: (s) => errors.push(s),
  });
  return { code, lines, errors, readSecret, calls: fetchFn.mock.calls };
}
function box(type: string, body: Buffer, wide = false) {
  const h = Buffer.alloc(wide ? 16 : 8);
  h.writeUInt32BE(wide ? 1 : body.length + 8);
  h.write(type, 4);
  if (wide) h.writeBigUInt64BE(BigInt(body.length + 16), 8);
  return Buffer.concat([h, body]);
}

function movie(version: number, seconds: number, scale = 1000) {
  const header = Buffer.alloc(version ? 112 : 100);
  header[0] = version;
  header.writeUInt32BE(scale, version ? 20 : 12);
  if (version) header.writeBigUInt64BE(BigInt(seconds * scale), 24);
  else header.writeUInt32BE(seconds * scale, 16);
  return box("moov", box("mvhd", header), version === 1);
}

describe("CLI contracts", () => {
  it("prints the documented public checkout example without authentication or network requests", async () => {
    const example =
      'node apps/cli/dist/cli.js pitch --title "Desk lamp" --transcript "Watch the light move."';
    const help = await run(["pitch", "--help"]);
    expect(help.lines[0]).toContain(example);
    expect(help.calls).toHaveLength(0);
    for (const file of ["README.md", "skills/hookviz/SKILL.md"]) {
      const doc = await readFile(new URL(`../../../${file}`, import.meta.url), "utf8");
      expect(doc).toContain(example);
      expect(doc).not.toContain(' --password "');
    }
  });
  it.each([0, 1])(
    "uses the version %i movie duration and sends no path, frames or bytes",
    async (version) => {
      const path = join(dir, "Private Sora Master.mp4");
      await writeFile(
        path,
        Buffer.concat([
          box("mdat", Buffer.from("synthid,private sample"), true),
          movie(version, 2.625),
        ]),
      );
      const { code, calls, lines } = await run(
        [
          "pitch",
          "--file",
          path,
          "--title",
          "Desk lamp",
          "--transcript",
          "Watch the light move.",
          "--synthetic",
        ],
        { drafts: 4 },
      );
      expect(code).toBe(0);
      expect(calls).toHaveLength(1);
      const [url, init] = calls[0] ?? [];
      expect(url).toBe(`${cloudApiUrl}/api/packs/pitch`);
      expect(JSON.parse(String(init?.body))).toEqual({
        titleHint: "Desk lamp",
        transcriptText: "Watch the light move.",
        durationSec: 2.625,
        containsSyntheticMedia: true,
        deploymentSurface: "cli",
        ingestionSurface: "cli",
      });
      expect(JSON.parse(lines.join(""))).toEqual({ drafts: 4 });
    },
  );

  it("refuses unknown, truncated, oversized or unbounded timing without sending guesses", async () => {
    const path = join(dir, "bad.mov");
    for (const data of [
      Buffer.alloc(0),
      Buffer.from("truncated"),
      movie(1, 4).subarray(0, 20),
      movie(0, 0),
      movie(0, 4, 0),
      movie(1, 14401),
      movie(2, 15),
      Buffer.concat([...Array(129).fill(box("free", Buffer.alloc(0))), movie(0, 3)]),
    ]) {
      await writeFile(path, data);
      const r = await run(["pitch", "--file", path, "--title", "Desk lamp"]);
      expect(r.code).toBe(1);
      expect(r.calls).toHaveLength(0);
      expect(r.errors[0]).toContain("--file");
    }
  });
  it.each([
    ["pitch"],
    ["pitch", "--title", "   "],
    ["pitch", "--title", "one", "--title", "two"],
    ["pitch", "--title", "Cut", "--file"],
    ["pitch", "--title", "Cut", "--file", "missing.mov"],
    ["pitch", "--title", "Cut", "--schedule", "peak"],
    ["connect"],
    ["connect", "--platform", "../other"],
    ["channels", "--api-url", "https://other.example"],
    ["login", "--token", token, "--email", "user@example.test"],
    ["login", "--token", token, "--api-url", "http://other.example"],
    ["login", "--token", token, "--api-url", "https://user:password@other.example"],
  ])("fails locally on incomplete or unsafe input (%s)", async (...args) => {
    const r = await run(args);
    expect(r.code).toBe(1);
    expect(r.calls).toHaveLength(0);
    expect(r.lines).toHaveLength(0);
    expect(r.errors.join("")).not.toContain(token);
  });

  it("requires consent before reading a password and leaves AI opt-in off", async () => {
    const args = ["login", "--email", profile.email, "--password-stdin"];
    const refused = await run(args);
    expect(refused.readSecret).not.toHaveBeenCalled();
    const signed = await run([...args, "--accept-terms-and-consent"], { ...profile, token });
    expect(signed.code).toBe(0);
    expect(signed.readSecret).toHaveBeenCalledWith(false);
    expect(JSON.parse(String(signed.calls[0]?.[1]?.body))).toMatchObject({
      password: "fixture-credential",
      aiImprovementOptIn: false,
    });
    expect(signed.lines.join("")).not.toContain("fixture-credential");
  });
  it("verifies session tokens before saving and checks identity online", async () => {
    const previous = await readFile(configPath, "utf8");
    expect((await run(["login", "--token", "hv_jwt_expired"], {}, 401)).code).toBe(1);
    expect(await readFile(configPath, "utf8")).toBe(previous);
    const signed = await run(["login", "--token", token], profile);
    expect(signed.calls[0]?.[0]).toBe(`${cloudApiUrl}/api/auth/me`);
    expect(signed.code).toBe(0);
    expect((await run(["whoami"], {}, 401)).code).toBe(1);
    const me = await run(["whoami"], { ...profile, planTier: "solo_19" });
    expect(JSON.parse(me.lines.join("")).planTier).toBe("solo_19");
    expect(me.lines.join("")).not.toContain(token);
  });
  it("counts live accounts separately from catalog entries", async () => {
    const r = await run(["channels"], {
      ...profile,
      maxConnectedChannels: 2,
      platforms: [
        { id: "x", canConnect: false },
        { id: "youtube", canConnect: true },
      ],
      connected: [
        { workspaceId, mode: "local_sandbox" },
        { workspaceId, mode: "live_oauth" },
      ],
    });
    expect(JSON.parse(r.lines.join(""))).toMatchObject({
      connectablePlatforms: ["youtube"],
      availablePlatformsCount: 1,
      connectedCount: 1,
    });
  });
  it("authenticates channel requests in headers and refuses unsafe provider links", async () => {
    const args = ["connect", "--platform", "youtube"];
    const url = "https://example.test/authorize";
    const r = await run(args, { workspaceId, authorizeUrl: url });
    expect(r.calls[0]?.[0]).toBe(`${cloudApiUrl}/api/connectors/youtube/start`);
    expect(r.calls[0]?.[1]).toMatchObject({
      method: "POST",
      redirect: "error",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(r.lines.join("")).toContain(url);
    expect(r.lines.join("")).not.toContain(token);
    for (const bad of [
      { workspaceId, authorizeUrl: `${url}?token=${token}` },
      { workspaceId, authorizeUrl: "http://example.test" },
      { workspaceId: "other", authorizeUrl: url },
    ]) {
      expect((await run(args, bad)).code).toBe(1);
    }
  });
});
