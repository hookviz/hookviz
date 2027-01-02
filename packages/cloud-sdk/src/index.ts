/**
 * @hookviz/open-cloud-sdk
 * Public Open-Source Thin Client for `hookviz-core` (`HOOKVIZ_CLOUD_API_URL`).
 *
 * SECURITY & ARCHITECTURE INVARIANTS:
 * 1. Contains ZERO social OAuth Client IDs/Secrets and ZERO raw upstream OAuth tokens.
 * 2. Contains ZERO proprietary AI prompts, scoring weights, Rescue Doctor, or paywall logic.
 * 3. Every operation requires a valid signed `hv_jwt_...` workspace session token from `hookviz-core`
 *    obtained via mandatory Sign-Up / Sign-In with explicit Terms & Data Collection Consent.
 */

export type OpenDeploymentSurface = "oss_local" | "cli";

export interface CloudAuthSession {
  readonly token: string;
  readonly userId: string;
  readonly workspaceId: string;
  readonly email: string;
  readonly planTier: "free" | "solo_19" | "agency_49";
  readonly consentScopeVersion: string;
}

export interface CloudPlatformCatalogEntry {
  readonly id: string;
  readonly displayName: string;
  readonly category: string;
  readonly canConnect: boolean;
  readonly capability: "live" | "beta" | "webhook_share_ready";
}

export interface CloudConnectedChannel {
  readonly workspaceId: string;
  readonly mode: string;
  readonly connectionId: string;
  readonly platform: string;
  readonly displayName: string;
  readonly accountHandle: string;
  readonly capability: string;
  readonly connectedAtIso: string;
}

export interface LocalExtractedFramePayload {
  readonly second: number;
  readonly mimeType: "image/jpeg" | "image/png";
  readonly base64Data: string;
}

export interface StarterLaunchPackRequest {
  readonly titleHint: string;
  readonly durationSec?: number;
  readonly ingestionSurface?: "cli" | "studio_web";
  readonly transcriptText?: string;
  readonly originalCreationTool?: string;
  readonly containsSyntheticMedia: boolean;
  readonly keyframes?: readonly LocalExtractedFramePayload[];
}

export interface CloudApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly upgradeRequired?: boolean;
  readonly upgradeUrl?: string;
}

export type CloudSdkResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: CloudApiError };

export class HookvizCloudClient {
  public readonly baseUrl: string;
  private readonly surface: OpenDeploymentSurface;
  private readonly fetchFn: typeof fetch;

  constructor(options: {
    readonly baseUrl?: string;
    readonly surface: OpenDeploymentSurface;
    readonly fetchFn?: typeof fetch;
  }) {
    this.baseUrl = (
      options.baseUrl ??
      process.env.HOOKVIZ_CLOUD_API_URL ??
      "http://localhost:4000"
    ).replace(/\/+$/, "");
    this.surface = options.surface;
    this.fetchFn = options.fetchFn ?? globalThis.fetch;
  }

  public async signupOrLogin(input: {
    readonly email: string;
    readonly password: string;
    readonly displayName?: string;
    readonly acceptedTermsOfService: boolean;
    readonly acceptedDataCollectionConsent: boolean;
    readonly aiImprovementOptIn: boolean;
    readonly consentScopeVersion?: string;
  }): Promise<CloudSdkResult<CloudAuthSession>> {
    if (!input.acceptedTermsOfService || !input.acceptedDataCollectionConsent) {
      return {
        ok: false,
        error: {
          status: 422,
          code: "CONSENT_REQUIRED",
          message:
            "You must accept Hookviz Terms of Service and Data Collection Consent to sign in or unlock your workspace.",
        },
      };
    }

    return this.request<CloudAuthSession>("/api/auth/session", {
      method: "POST",
      body: JSON.stringify({
        ...input,
        consentScopeVersion: input.consentScopeVersion ?? "2026-12-v1",
        deploymentSurface: this.surface,
      }),
    });
  }

  public getProfile(token: string): Promise<CloudSdkResult<Omit<CloudAuthSession, "token">>> {
    return this.authenticatedRequest(token, "/api/auth/me", { method: "GET" });
  }

  public startChannelConnection(
    token: string,
    platform: string,
  ): Promise<
    CloudSdkResult<{
      readonly workspaceId: string;
      readonly authorizeUrl: string;
    }>
  > {
    return this.authenticatedRequest(
      token,
      `/api/connectors/${encodeURIComponent(platform)}/start`,
      { method: "POST", body: "{}" },
    );
  }

  public async listPlatformCatalog(token: string): Promise<
    CloudSdkResult<{
      readonly workspaceId: string;
      readonly platforms: readonly CloudPlatformCatalogEntry[];
      readonly connected: readonly CloudConnectedChannel[];
      readonly maxConnectedChannels: number;
      readonly planTier: string;
    }>
  > {
    return this.authenticatedRequest(token, "/api/connectors/catalog", { method: "GET" });
  }

  public async generateLaunchPack(
    token: string,
    payload: StarterLaunchPackRequest,
  ): Promise<CloudSdkResult<Record<string, unknown>>> {
    return this.authenticatedRequest(token, "/api/packs/pitch", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        deploymentSurface: this.surface,
      }),
    });
  }

  public async previewRescueDoctorTeaser(
    token: string,
    mediaAssetId: string,
  ): Promise<CloudSdkResult<Record<string, unknown>>> {
    return this.authenticatedRequest(
      token,
      `/api/rescue/diagnose?mediaAssetId=${encodeURIComponent(mediaAssetId)}&surface=${this.surface}`,
      { method: "GET" },
    );
  }

  private async authenticatedRequest<T>(
    token: string,
    path: string,
    init: RequestInit,
  ): Promise<CloudSdkResult<T>> {
    if (!token || !token.startsWith("hv_jwt_")) {
      return {
        ok: false,
        error: {
          status: 401,
          code: "AUTH_REQUIRED",
          message:
            "Hookviz account sign-in is mandatory. Run `hookviz login` or sign in through the Local Studio UI.",
        },
      };
    }

    return this.request<T>(path, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        Authorization: `Bearer ${token}`,
        "X-Hookviz-Surface": this.surface,
      },
    });
  }

  private async request<T>(path: string, init: RequestInit): Promise<CloudSdkResult<T>> {
    try {
      const res = await this.fetchFn(`${this.baseUrl}${path}`, {
        ...init,
        redirect: "error",
        signal: AbortSignal.timeout(path.startsWith("/api/packs/") ? 90000 : 15000),
        headers: {
          "Content-Type": "application/json",
          "X-Hookviz-Surface": this.surface,
          ...(init.headers ?? {}),
        },
      });
      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        return {
          ok: false,
          error: {
            status: res.status,
            code: typeof json.code === "string" ? json.code : "CLOUD_API_ERROR",
            message:
              typeof json.message === "string"
                ? json.message
                : `Hookviz Cloud returned HTTP ${res.status}`,
            ...(typeof json.upgradeRequired === "boolean"
              ? { upgradeRequired: json.upgradeRequired }
              : {}),
            ...(typeof json.upgradeUrl === "string" ? { upgradeUrl: json.upgradeUrl } : {}),
          },
        };
      }
      return { ok: true, data: json as T };
    } catch (cause) {
      return {
        ok: false,
        error: {
          status: 503,
          code: "CLOUD_UNREACHABLE",
          message: `Cannot reach Hookviz Cloud (${this.baseUrl}): ${cause instanceof Error ? cause.message : "network error"}`,
        },
      };
    }
  }
}
