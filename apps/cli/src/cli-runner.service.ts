import {
  type CloudAuthSession,
  type CloudSdkResult,
  HookvizCloudClient,
} from "@hookviz/open-cloud-sdk";
import { readMovieDuration } from "@hookviz/open-local-extractor";
import { parseCommand } from "./arguments.js";
import {
  assertValidHookvizCloudSessionToken,
  getDefaultCliConfigPath,
  loadCliSession,
  saveCliSession,
} from "./cli-config.service.js";
import { readCredential } from "./credentials.js";

export interface CliExecutionDeps {
  readonly configPath?: string;
  readonly fetchFn?: typeof fetch;
  readonly stdout?: (line: string) => void;
  readonly stderr?: (line: string) => void;
  readonly readSecret?: (prompt: boolean) => Promise<string>;
}

function apiOrigin(value: string) {
  const invalid = "Use an HTTPS API origin or a local development address. Run login --help.";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw Error(invalid);
  }
  if (
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    (url.protocol !== "https:" &&
      !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))
  )
    throw Error(invalid);
  return url.origin;
}

function result<T>(response: CloudSdkResult<T>): T {
  if (response.ok) return response.data;
  switch (response.error.status) {
    case 401:
      throw Error("AUTH_REQUIRED: Check your sign-in details or run login again.");
    case 402:
      throw Error("Your plan limit was reached. Check usage in Studio.");
    case 403:
      throw Error("Access denied. Check your workspace with whoami.");
    case 404:
      throw Error("Unavailable for this workspace. Check channels and the API address.");
    case 429:
      throw Error("Too many requests. Wait before trying again.");
    case 400:
    case 422:
      throw Error("Cloud could not accept the request. Check your inputs and try again.");
    default:
      throw Error("Cloud could not confirm the request. Check your API address and connection.");
  }
}

function text(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function checkProfile(
  profile: { email: string; workspaceId: string; planTier: string; consentScopeVersion: string },
  expected?: string,
) {
  if (
    !text(profile?.email) ||
    !text(profile.workspaceId) ||
    (expected && expected !== profile.workspaceId) ||
    !["free", "solo_19", "agency_49"].includes(profile.planTier) ||
    profile.consentScopeVersion !== "2026-12-v1"
  ) {
    throw Error("Could not verify the workspace and consent. Sign in again with email.");
  }
}

async function execute(
  argv: readonly string[],
  deps: CliExecutionDeps,
  out: (line: string) => void,
) {
  const parsed = parseCommand(argv);
  if (parsed.help !== undefined) return out(parsed.help);
  const { name, values } = parsed;
  if (name === "version") return out("0.1.0");
  const configPath = deps.configPath ?? getDefaultCliConfigPath();
  const stored = await loadCliSession(configPath);
  const apiUrl = apiOrigin(
    typeof values["api-url"] === "string" ? values["api-url"] : stored.cloudApiUrl,
  );
  const client = new HookvizCloudClient({
    baseUrl: apiUrl,
    surface: "cli",
    ...(deps.fetchFn ? { fetchFn: deps.fetchFn } : {}),
  });
  if (name === "login") {
    const read = deps.readSecret ?? readCredential;
    const byToken = values.token !== undefined || values["token-stdin"];
    let token: string;
    let profile: Omit<CloudAuthSession, "token">;
    if (byToken) {
      if (
        Object.keys(values).some((k) => !["token", "token-stdin", "api-url"].includes(k)) ||
        (values.token && values["token-stdin"])
      )
        throw Error("Choose a single token or email sign-in method. Run login --help.");
      token = typeof values.token === "string" ? values.token : await read(false);
      assertValidHookvizCloudSessionToken(token);
      profile = result(await client.getProfile(token));
    } else {
      if (!values["accept-terms-and-consent"])
        throw Error(
          "CONSENT_REQUIRED: Review the terms and required data collection before using --accept-terms-and-consent.",
        );
      if (
        !text(values.email) ||
        !/^\S+@\S+\.\S+$/.test(values.email.trim()) ||
        (values.password && values["password-stdin"])
      )
        throw Error("Provide your email and choose one password method. Run login --help.");
      const email = values.email.trim();
      const password =
        typeof values.password === "string"
          ? values.password
          : await read(!values["password-stdin"]);
      if (!password) throw Error("Enter a non-empty password.");
      const signed = result(
        await client.signupOrLogin({
          email,
          password,
          acceptedTermsOfService: true,
          acceptedDataCollectionConsent: true,
          aiImprovementOptIn: values["ai-opt-in"] === true,
        }),
      );
      if (!text(signed?.token) || signed.email?.toLowerCase() !== email.toLowerCase())
        throw Error("Could not verify the signed-in account.");
      token = signed.token;
      profile = signed;
    }
    checkProfile(profile);
    const { email, workspaceId, planTier, consentScopeVersion } = profile;
    await saveCliSession(
      { cloudApiUrl: apiUrl, token, email, workspaceId, planTier, consentScopeVersion },
      configPath,
    );
    return out(`Signed in as ${email}.`);
  }

  if (!stored.token)
    throw Error("AUTH_REQUIRED: Sign in to Hookviz Cloud first. Run login --help.");
  const token = stored.token;
  assertValidHookvizCloudSessionToken(token);
  if (name === "whoami") {
    const profile = result(await client.getProfile(token));
    checkProfile(profile, stored.workspaceId);
    const { email, workspaceId, planTier } = profile;
    return out(
      JSON.stringify({ authenticated: true, cloudApiUrl: apiUrl, email, workspaceId, planTier }),
    );
  }
  if (name === "channels") {
    const data = result(await client.listPlatformCatalog(token));
    if (
      !text(data?.workspaceId) ||
      (stored.workspaceId && data.workspaceId !== stored.workspaceId) ||
      !Array.isArray(data.connected) ||
      !Array.isArray(data.platforms) ||
      !Number.isSafeInteger(data.maxConnectedChannels) ||
      data.connected.some((account) => account.workspaceId !== data.workspaceId)
    )
      throw Error("Could not verify the channel catalog. Run whoami and try again.");
    const connected = data.connected.filter((c) => c.mode === "live_oauth");
    const connectablePlatforms = data.platforms
      .filter((p) => p.canConnect === true)
      .map((p) => p.id);
    return out(
      JSON.stringify({
        planTier: data.planTier,
        connectedCount: connected.length,
        maxConnectedChannels: data.maxConnectedChannels,
        availablePlatformsCount: connectablePlatforms.length,
        connectablePlatforms,
        connected,
      }),
    );
  }
  if (name === "connect") {
    const platform = values.platform;
    if (!text(platform) || !/^\w+$/.test(platform))
      throw Error("Choose --platform <id> from channels.");
    const response = result(await client.startChannelConnection(token, platform));
    const link = URL.parse(response?.authorizeUrl);
    if (
      !text(response?.workspaceId) ||
      (stored.workspaceId && response.workspaceId !== stored.workspaceId) ||
      !link ||
      link.protocol !== "https:" ||
      link.username ||
      link.password ||
      link.href.includes(token)
    )
      throw Error("Could not verify the authorization link. Run channels and try again.");
    return out(
      `Open this private link in your browser. Run channels afterward to verify the connection.\n${link.href}`,
    );
  }

  const title = typeof values.title === "string" ? values.title.trim() : "";
  if (title.length < 3 || title.length > 180)
    throw Error("Provide --title with 3 to 180 characters. Run pitch --help.");
  const transcript = values.transcript;
  if (transcript !== undefined && (!text(transcript) || transcript.length > 50000))
    throw Error("Use 1 to 50,000 characters for --transcript or omit it.");
  let duration: number | undefined;
  if (typeof values.file === "string") {
    duration = await readMovieDuration(values.file);
    if (duration > 14400)
      throw Error("The video exceeds four hours. Choose a shorter file or omit --file.");
  }
  const pack = result(
    await client.generateLaunchPack(token, {
      titleHint: title,
      ...(duration !== undefined ? { durationSec: duration } : {}),
      ...(typeof transcript === "string" ? { transcriptText: transcript } : {}),
      containsSyntheticMedia: values.synthetic === true,
      ingestionSurface: "cli",
    }),
  );
  out(JSON.stringify(pack, null, 2));
}

export async function runHookvizCli(
  argv: readonly string[],
  deps: CliExecutionDeps = {},
): Promise<number> {
  try {
    await execute(argv, deps, deps.stdout ?? console.log);
    return 0;
  } catch (error) {
    const message =
      error instanceof Error && !("code" in error) && !(error instanceof TypeError)
        ? error.message
        : "Could not read the file or session. Check the path and permissions.";
    (deps.stderr ?? console.error)(message);
    return 1;
  }
}
