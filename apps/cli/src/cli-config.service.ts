import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

export interface OpenCliStoredSession {
  readonly cloudApiUrl: string;
  readonly token?: string;
  readonly email?: string;
  readonly workspaceId?: string;
  readonly planTier?: "free" | "solo_19" | "agency_49";
  readonly consentScopeVersion?: string;
}

const FORBIDDEN_RAW_OAUTH_PREFIXES = ["ya29.", "1//", "EAAG", "EAA", "act_"] as const;

export function getDefaultCliConfigPath(): string {
  return join(homedir(), ".config", "hookviz", "session.json");
}

export function assertValidHookvizCloudSessionToken(token: string): void {
  for (const prefix of FORBIDDEN_RAW_OAUTH_PREFIXES) {
    if (token.startsWith(prefix)) {
      throw new Error(
        `Refusing raw upstream OAuth credential (${prefix}...). Hookviz CLI stores only scoped Hookviz Cloud tokens (hv_jwt_...).`,
      );
    }
  }
  if (!/^hv_jwt_[A-Za-z0-9._-]+$/.test(token)) {
    throw new Error(
      "Use a Hookviz Cloud session token or sign in with email. Studio access tokens are for MCP.",
    );
  }
}

export async function loadCliSession(
  configPath = getDefaultCliConfigPath(),
): Promise<OpenCliStoredSession> {
  try {
    const raw = await readFile(configPath, "utf8");
    return JSON.parse(raw) as OpenCliStoredSession;
  } catch {
    return {
      cloudApiUrl: process.env.HOOKVIZ_CLOUD_API_URL ?? "http://localhost:4000",
    };
  }
}

export async function saveCliSession(
  session: OpenCliStoredSession,
  configPath = getDefaultCliConfigPath(),
): Promise<void> {
  if (session.token !== undefined) {
    assertValidHookvizCloudSessionToken(session.token);
  }
  await mkdir(dirname(configPath), { recursive: true });
  await writeFile(configPath, JSON.stringify(session, null, 2), { mode: 0o600 });
  await chmod(configPath, 0o600);
}
