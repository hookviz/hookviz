import { readFile } from "node:fs/promises";
import { HookvizCloudClient } from "@hookviz/open-cloud-sdk";
import { preExtractLocalMediaHeader } from "@hookviz/open-local-extractor";
import {
  assertValidHookvizCloudSessionToken,
  getDefaultCliConfigPath,
  loadCliSession,
  saveCliSession,
} from "./cli-config.service.js";

export interface CliExecutionDeps {
  readonly configPath?: string;
  readonly fetchFn?: typeof fetch;
  readonly stdout?: (line: string) => void;
  readonly stderr?: (line: string) => void;
}

function readFlag(args: readonly string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx < 0) return undefined;
  return args[idx + 1];
}

export async function runHookvizCli(
  argv: readonly string[],
  deps: CliExecutionDeps = {},
): Promise<number> {
  const out = deps.stdout ?? ((line: string) => console.log(line));
  const errOut = deps.stderr ?? ((line: string) => console.error(line));
  const configPath = deps.configPath ?? getDefaultCliConfigPath();
  const cmd = argv[0] ?? "--help";

  if (cmd === "--help" || cmd === "-h" || cmd === "help") {
    out(
      [
        "Hookviz CLI (@hookviz/cli) - Cloud-Authenticated Creator & MCP Companion",
        "Commands:",
        "  hookviz version",
        "  hookviz login --email <email> --password <pw> --accept-terms-and-consent [--ai-opt-in] [--api-url <url>]",
        "  hookviz login --token <hv_jwt_...> [--api-url <url>]",
        "  hookviz whoami",
        "  hookviz channels",
        "  hookviz connect --platform <youtube|tiktok|instagram|facebook|x|linkedin|...>",
        "  hookviz pitch --title <title> [--file <local.mp4>] [--transcript <text>]",
      ].join("\n"),
    );
    return 0;
  }

  if (cmd === "version" || cmd === "--version" || cmd === "-v") {
    out("0.1.0");
    return 0;
  }

  const stored = await loadCliSession(configPath);
  const apiUrl = readFlag(argv, "--api-url") ?? stored.cloudApiUrl;
  const client = new HookvizCloudClient({
    baseUrl: apiUrl,
    surface: "cli",
    ...(deps.fetchFn !== undefined ? { fetchFn: deps.fetchFn } : {}),
  });

  if (cmd === "login") {
    const directToken = readFlag(argv, "--token");
    if (directToken) {
      try {
        assertValidHookvizCloudSessionToken(directToken);
        await saveCliSession({ cloudApiUrl: apiUrl, token: directToken }, configPath);
        out("Authenticated with Hookviz Cloud session token.");
        return 0;
      } catch (cause) {
        errOut(cause instanceof Error ? cause.message : "Invalid token.");
        return 1;
      }
    }

    const email = readFlag(argv, "--email");
    const password = readFlag(argv, "--password");
    const accepted = argv.includes("--accept-terms-and-consent");
    const aiOptIn = argv.includes("--ai-opt-in");

    if (!email || !password) {
      errOut("Usage: hookviz login --email <email> --password <pw> --accept-terms-and-consent");
      return 1;
    }

    const loginRes = await client.signupOrLogin({
      email,
      password,
      acceptedTermsOfService: accepted,
      acceptedDataCollectionConsent: accepted,
      aiImprovementOptIn: aiOptIn,
    });
    if (!loginRes.ok) {
      errOut(`[${loginRes.error.code}] ${loginRes.error.message}`);
      return 1;
    }

    await saveCliSession(
      {
        cloudApiUrl: apiUrl,
        token: loginRes.data.token,
        email: loginRes.data.email,
        workspaceId: loginRes.data.workspaceId,
        planTier: loginRes.data.planTier,
        consentScopeVersion: loginRes.data.consentScopeVersion,
      },
      configPath,
    );
    out(
      `Signed in as ${loginRes.data.email} (workspace: ${loginRes.data.workspaceId}, tier: ${loginRes.data.planTier})`,
    );
    return 0;
  }

  // MANDATORY AUTH GATE: Zero unauthenticated offline bypass allowed!
  if (!stored.token) {
    errOut(
      "AUTH_REQUIRED: Hookviz account sign-in is mandatory (no anonymous offline mode). Run `hookviz login --email <you> --password <pw> --accept-terms-and-consent`.",
    );
    return 1;
  }

  if (cmd === "whoami") {
    out(
      JSON.stringify({
        authenticated: true,
        cloudApiUrl: stored.cloudApiUrl,
        email: stored.email ?? "token-session",
        workspaceId: stored.workspaceId ?? "cloud-bound",
        planTier: stored.planTier ?? "free",
      }),
    );
    return 0;
  }

  if (cmd === "channels") {
    const res = await client.listPlatformCatalog(stored.token);
    if (!res.ok) {
      errOut(`[${res.error.code}] ${res.error.message}`);
      return 1;
    }
    out(
      JSON.stringify({
        planTier: res.data.planTier,
        connectedCount: res.data.connected.length,
        maxConnectedChannels: res.data.maxConnectedChannels,
        availablePlatformsCount: res.data.platforms.length,
        connected: res.data.connected,
      }),
    );
    return 0;
  }

  if (cmd === "connect") {
    const platform = readFlag(argv, "--platform") ?? "youtube";
    const url = client.buildOneClickOAuthPopupUrl({
      token: stored.token,
      platform,
      returnOrigin: "http://localhost:3100",
    });
    out(`Open 1-Click Hookviz Managed OAuth link (zero client keys needed): ${url}`);
    return 0;
  }

  if (cmd === "pitch") {
    const title = readFlag(argv, "--title") ?? "Untitled Creator Video";
    const transcript = readFlag(argv, "--transcript");
    const filePath = readFlag(argv, "--file");

    let headerBytes: Uint8Array = new Uint8Array(64);
    if (filePath) {
      const buf = await readFile(filePath);
      headerBytes = new Uint8Array(buf.subarray(0, 8192));
    }
    const extracted = preExtractLocalMediaHeader(headerBytes, filePath ?? title, 48);

    const res = await client.generateLaunchPack(stored.token, {
      titleHint: title,
      durationSec: extracted.estimatedDurationSec,
      ...(transcript !== undefined ? { transcriptText: transcript } : {}),
      originalCreationTool: extracted.inferredCreationTool,
      containsSyntheticMedia: extracted.containsSyntheticMedia,
      keyframes: extracted.compactFrames,
    });
    if (!res.ok) {
      errOut(`[${res.error.code}] ${res.error.message}`);
      return 1;
    }
    out(JSON.stringify(res.data, null, 2));
    return 0;
  }

  errOut(`Unknown command "${cmd}". Run "hookviz --help".`);
  return 1;
}
