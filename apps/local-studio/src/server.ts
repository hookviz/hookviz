import { type IncomingMessage, type ServerResponse, createServer } from "node:http";
import { pathToFileURL } from "node:url";

export function buildLocalOpenStudioHtml(cloudApiUrl: string, cloudWebUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hookviz: Local Studio Companion</title>
  <style>
    /* frontend-design-plan: vernacular=nle-timecode-instrument | palette=apple-pro-titanium-p1 | mascot=maus-pod-c */
    :root, [data-theme="light"] {
      --hv-bg: oklch(0.984 0.003 255);
      --hv-surface: oklch(0.996 0.001 255);
      --hv-surface-raised: oklch(0.954 0.005 255);
      --hv-border: oklch(0.618 0.012 255);
      --hv-hairline: color-mix(in oklch, oklch(0.618 0.012 255) 34%, transparent);
      --hv-text: oklch(0.185 0.014 260);
      --hv-muted: oklch(0.455 0.014 258);
      --hv-accent: oklch(0.515 0.215 262);
      --hv-accent-fg: oklch(0.992 0.002 262);
      --hv-lift: oklch(0.460 0.135 160);
      --hv-rescue: oklch(0.515 0.200 24);
    }
    [data-theme="dark"] {
      --hv-bg: oklch(0.148 0.008 260);
      --hv-surface: oklch(0.188 0.010 260);
      --hv-surface-raised: oklch(0.232 0.012 260);
      --hv-border: oklch(0.535 0.014 260);
      --hv-hairline: color-mix(in oklch, oklch(0.75 0.01 260) 20%, transparent);
      --hv-text: oklch(0.968 0.004 255);
      --hv-muted: oklch(0.765 0.010 255);
      --hv-accent: oklch(0.710 0.175 258);
      --hv-accent-fg: oklch(0.140 0.014 260);
      --hv-lift: oklch(0.800 0.155 160);
      --hv-rescue: oklch(0.715 0.180 24);
    }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Instrument Sans", sans-serif;
      background: var(--hv-bg);
      color: var(--hv-text);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }
    .shell { max-width: 1160px; margin: 0 auto; padding: 24px 16px 80px; }
    .topbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 16px; padding-bottom: 16px; border-bottom: 1px solid var(--hv-hairline); margin-bottom: 32px;
    }
    .brand {
      display: inline-flex; align-items: center; gap: 12px; font-weight: 650;
      letter-spacing: -0.025em; font-size: 1.0625rem;
    }
    .pill {
      display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px;
      border-radius: 999px; border: 1px solid var(--hv-hairline);
      background: var(--hv-surface); font-size: 0.8125rem; color: var(--hv-muted);
      font-variant-numeric: tabular-nums;
    }
    .stage {
      display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
      gap: 32px; align-items: start;
    }
    @media (max-width: 860px) {
      .stage { grid-template-columns: minmax(0, 1fr); }
    }
    .panel {
      background: var(--hv-surface); border: 1px solid var(--hv-hairline);
      border-radius: 20px; padding: 24px; min-width: 0;
    }
    .prose { max-width: 64ch; }
    h1 {
      font-size: clamp(1.65rem, 1.3rem + 1.4vw, 2.35rem);
      line-height: 1.15; letter-spacing: -0.03em; margin: 0 0 12px;
    }
    h2 {
      font-size: clamp(1.15rem, 1.05rem + 0.4vw, 1.375rem);
      line-height: 1.25; letter-spacing: -0.02em; margin: 0 0 8px;
    }
    p { margin: 0 0 16px; color: var(--hv-muted); }
    .btn {
      min-height: 44px; padding: 10px 18px; border-radius: 12px; border: 1px solid transparent;
      background: var(--hv-accent); color: var(--hv-accent-fg); font-weight: 600;
      font-size: 0.9375rem; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
      text-decoration: none;
    }
    .btn-secondary {
      min-height: 44px; padding: 10px 16px; border-radius: 12px; border: 1px solid var(--hv-border);
      background: transparent; color: var(--hv-text); font-weight: 500; font-size: 0.875rem;
      cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center;
    }
    .btn-google {
      width: 100%; min-height: 44px; padding: 10px 16px; border-radius: 12px;
      border: 1px solid var(--hv-border); background: var(--hv-surface-raised); color: var(--hv-text);
      font-weight: 600; font-size: 0.9375rem; cursor: pointer; text-decoration: none;
      display: inline-flex; align-items: center; justify-content: center; gap: 10px;
    }
    .auth-divider {
      display: flex; align-items: center; gap: 12px; margin: 16px 0;
      color: var(--hv-muted); font-size: 0.8125rem;
    }
    .auth-divider::before, .auth-divider::after {
      content: ""; flex: 1; height: 1px; background: var(--hv-hairline);
    }
    button:focus-visible, a:focus-visible, input:focus-visible {
      outline: 2px solid var(--hv-accent); outline-offset: 2px;
    }
    label { display: block; font-size: 0.875rem; font-weight: 500; color: var(--hv-text); }
    input[type="email"], input[type="password"], input[type="text"], input[type="file"] {
      width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 10px;
      border: 1px solid var(--hv-border); background: var(--hv-bg); color: var(--hv-text);
      margin-top: 6px; font-size: 0.9375rem;
    }
    .timecode {
      font-family: "SF Mono", "JetBrains Mono", ui-monospace, monospace;
      font-variant-numeric: tabular-nums; font-size: 0.8125rem;
    }
    .channel-list {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 12px; margin-top: 16px;
    }
    .channel-row {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 12px 14px; border-radius: 14px; background: var(--hv-surface-raised);
      border: 1px solid var(--hv-hairline); min-width: 0;
    }
    .tier-ledger {
      margin-top: 32px; border-top: 1px solid var(--hv-hairline); padding-top: 24px;
      display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 24px;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-label="Hookviz mark">
          <path d="M 58.0 8.0 L 6.0 28.0 L 27.0 34.5 Z" fill="currentColor" />
          <path d="M 58.0 13.5 L 30.0 38.0 L 36.0 57.0 Z" fill="var(--hv-accent)" />
        </svg>
        <span>Hookviz</span>
        <span class="pill timecode">Local Open-Source Companion</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span id="authStatusBadge" class="pill">Locked: Cloud sign-in required</span>
        <button id="signOutBtn" type="button" class="btn-secondary hidden">Sign Out</button>
        <button id="themeToggleBtn" type="button" class="btn-secondary" aria-label="Switch color theme">Switch theme</button>
        <a class="btn-secondary" href="${cloudWebUrl}/pricing" target="_blank" rel="noopener">Unlock Solo ($19/mo)</a>
      </div>
    </header>

    <section id="authGateCard" class="stage">
      <div class="prose" style="padding-top:8px;">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
          <!-- Locked Mascot C: Maus Anodized Titanium Pod -->
          <svg viewBox="0 0 80 80" width="60" height="60" fill="none" aria-label="Maus studio companion">
            <line x1="40" y1="20" x2="40" y2="12" stroke="oklch(0.72 0.01 260)" stroke-width="2" stroke-linecap="round" />
            <circle cx="40" cy="10" r="3" fill="var(--hv-accent)" />
            <rect x="13" y="20" width="54" height="44" rx="20" fill="oklch(0.32 0.01 260)" stroke="oklch(0.92 0.005 260 / 0.32)" stroke-width="1.5" />
            <rect x="16" y="22" width="48" height="12" rx="10" fill="oklch(1 0 0 / 0.09)" />
            <rect x="20" y="31" width="40" height="20" rx="10" fill="oklch(0.13 0.008 260)" stroke="oklch(0.95 0.004 260 / 0.16)" stroke-width="1.2" />
            <circle cx="32" cy="41" r="3.2" fill="oklch(0.97 0.004 260)" />
            <circle cx="48" cy="41" r="3.2" fill="oklch(0.97 0.004 260)" />
          </svg>
          <span class="pill timecode">00:00.00 -> 00:03.00 local pre-extractor ready</span>
        </div>
        <h1>Sign in or create a Hookviz account to unlock Local Studio</h1>
        <p>
          Keep multi-gigabyte master cuts on your own drive. This local companion scans compact scene frames on your machine, then connects to Hookviz Cloud for one-click social linking across 32 platforms and launch pack generation.
        </p>
      </div>

      <div class="panel">
        <a
          id="googleSignInBtn"
          class="btn-google"
          href="${cloudApiUrl}/api/auth/google/start"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>
          <span>Continue with Google</span>
        </a>

        <div class="auth-divider">or sign in with email</div>

        <form id="loginForm" style="display:grid;gap:16px;">
          <label>Account email<input id="emailInput" type="email" required value="creator@hookviz.com" /></label>
          <label>Password<input id="passwordInput" type="password" required value="hookviz_demo_2026" /></label>
          <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;">
            <input id="consentCheck" type="checkbox" required style="width:20px;min-height:20px;margin-top:3px;" />
            <span>I agree to the Hookviz Terms of Service and Privacy Policy.</span>
          </label>
          <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;color:var(--hv-muted);">
            <input id="aiOptInCheck" type="checkbox" checked style="width:20px;min-height:20px;margin-top:3px;" />
            <span>Allow my own creative edits to help improve Hookviz suggestions (revocable anytime; your connected channel analytics are never used to train shared AI models).</span>
          </label>
          <button type="submit" class="btn">Sign in to Hookviz Cloud</button>
          <div id="authError" role="alert" style="color:var(--hv-rescue);font-size:0.875rem;"></div>
        </form>
      </div>
    </section>

    <main id="workspaceMain" class="hidden">
      <div class="stage">
        <section class="panel">
          <h2>Local frame pre-extractor and starter launch pack</h2>
          <p>Select a local video file to inspect container metadata on disk without uploading raw gigabytes.</p>
          <form id="pitchForm" style="display:grid;gap:16px;">
            <label>Working video title<input id="pitchTitle" type="text" required value="Why 91% of Sora and Veo cuts lose viewers at second 3" /></label>
            <label>Master video file (stays on this computer)<input id="localVideoFile" type="file" accept="video/*" /></label>
            <div>
              <button type="submit" class="btn">Generate Launch Pack</button>
            </div>
          </form>
          <pre id="pitchResult" class="timecode" style="margin-top:16px;padding:16px;border-radius:12px;background:var(--hv-bg);overflow-x:auto;border:1px solid var(--hv-hairline);"></pre>
        </section>

        <section class="panel">
          <h2>One-click social linking (zero client keys)</h2>
          <p>Free and local companion accounts include up to 2 linked channels with one-click sign-in.</p>
          <div id="platformGrid" class="channel-list"></div>
        </section>
      </div>

      <section class="tier-ledger" aria-label="Cloud Pro capabilities">
        <div>
          <span class="pill">Included on Solo ($19/mo)</span>
          <h2 style="margin-top:12px;">24/7 proactive channel watcher</h2>
          <p>Your laptop sleeps; Hookviz Cloud watches new channel uploads around the clock and drafts four launch angles automatically.</p>
          <a class="btn-secondary" href="${cloudWebUrl}/pricing" target="_blank" rel="noopener">Unlock on Solo ($19/mo)</a>
        </div>
        <div>
          <span class="pill">Teaser on Free</span>
          <h2 style="margin-top:12px;">Underperformance Rescue Doctor</h2>
          <p>Diagnose live CTR versus 0-10s hook drop-offs from Studio screenshots and ship metadata rescues in one click.</p>
          <a class="btn-secondary" href="${cloudWebUrl}/rescue-doctor" target="_blank" rel="noopener">Compare Rescue Doctor</a>
        </div>
        <div>
          <span class="pill">Generic window on Free</span>
          <h2 style="margin-top:12px;">Niche cohort timing predictor</h2>
          <p>Free accounts show generic Tue/Thu 17:00-19:00 windows. Paid workspaces unlock cohort velocity curves and winning hook word counts.</p>
          <a class="btn-secondary" href="${cloudWebUrl}/pricing" target="_blank" rel="noopener">View Solo and Agency plans</a>
        </div>
      </section>
    </main>
  </div>

  <script>
    const CLOUD_API = ${JSON.stringify(cloudApiUrl)};
    const TOKEN_STORAGE_KEY = "hv_local_studio_token";
    const CONSENT_SCOPE = "2026-12-v1";
    let sessionToken = "";

    function formatCapabilityLabel(capability) {
      if (capability === "live") return "Live";
      if (capability === "beta") return "Beta";
      if (capability === "webhook_share_ready") return "Webhook Ready";
      return String(capability || "Live")
        .split("_")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
    }

    function formatPlanTierLabel(planTier) {
      if (planTier === "solo_19") return "Solo Plan";
      if (planTier === "agency_49") return "Agency Plan";
      return "Free Plan";
    }

    function setAuthenticatedWorkspace(email, planTier) {
      document.getElementById("authStatusBadge").textContent =
        email + " (" + formatPlanTierLabel(planTier) + ")";
      document.getElementById("authGateCard").classList.add("hidden");
      document.getElementById("workspaceMain").classList.remove("hidden");
      document.getElementById("signOutBtn").classList.remove("hidden");
    }

    function clearAuthenticatedWorkspace() {
      sessionToken = "";
      try {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch (storageErr) {
        void storageErr;
      }
      document.getElementById("authStatusBadge").textContent = "Locked: Cloud sign-in required";
      document.getElementById("workspaceMain").classList.add("hidden");
      document.getElementById("authGateCard").classList.remove("hidden");
      document.getElementById("signOutBtn").classList.add("hidden");
    }

    const googleBtn = document.getElementById("googleSignInBtn");
    googleBtn.setAttribute(
      "href",
      CLOUD_API + "/api/auth/google/start?returnTo=" + encodeURIComponent(window.location.origin),
    );

    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      const root = document.documentElement;
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
    });

    document.getElementById("signOutBtn").addEventListener("click", async () => {
      try {
        await fetch(CLOUD_API + "/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });
      } catch (logoutErr) {
        void logoutErr;
      }
      clearAuthenticatedWorkspace();
    });

    async function hydrateFromToken(token) {
      sessionToken = token;
      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      } catch (storageErr) {
        void storageErr;
      }
      try {
        const meRes = await fetch(CLOUD_API + "/api/auth/me", {
          headers: {
            Authorization: "Bearer " + token,
            "X-Hookviz-Surface": "oss_local",
          },
          credentials: "include",
        });
        if (!meRes.ok) {
          clearAuthenticatedWorkspace();
          return;
        }
        const me = await meRes.json();
        setAuthenticatedWorkspace(me.email, me.planTier);
        await refreshPlatforms();
      } catch (hydrateErr) {
        void hydrateErr;
      }
    }

    (function bootstrapAuthFromUrl() {
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const queryParams = new URLSearchParams(window.location.search);
      const authError = queryParams.get("auth_error");
      const callbackToken = hashParams.get("hv_token") || queryParams.get("hv_token");

      if (authError) {
        const errEl = document.getElementById("authError");
        errEl.textContent =
          authError === "google_oauth_not_configured"
            ? "Google sign-in is not configured on this server yet. Please sign in with email."
            : "Google sign-in was cancelled or could not be completed.";
        window.history.replaceState(null, "", window.location.pathname);
        return;
      }

      if (callbackToken) {
        window.history.replaceState(null, "", window.location.pathname);
        hydrateFromToken(callbackToken);
        return;
      }

      try {
        const savedToken = sessionStorage.getItem(TOKEN_STORAGE_KEY);
        if (savedToken) {
          hydrateFromToken(savedToken);
        }
      } catch (storageErr) {
        void storageErr;
      }
    })();

    document.getElementById("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("authError");
      errEl.textContent = "";
      const res = await fetch(CLOUD_API + "/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Hookviz-Surface": "oss_local" },
        credentials: "include",
        body: JSON.stringify({
          email: document.getElementById("emailInput").value,
          password: document.getElementById("passwordInput").value,
          acceptedTermsOfService: document.getElementById("consentCheck").checked,
          acceptedDataCollectionConsent: document.getElementById("consentCheck").checked,
          aiImprovementOptIn: document.getElementById("aiOptInCheck").checked,
          consentScopeVersion: CONSENT_SCOPE,
          deploymentSurface: "oss_local"
        })
      });
      const data = await res.json();
      if (!res.ok) {
        errEl.textContent = data.message || "Sign-in failed. Check your credentials and consent selection.";
        return;
      }
      sessionToken = data.token;
      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      } catch (storageErr) {
        void storageErr;
      }
      setAuthenticatedWorkspace(data.email, data.planTier);
      await refreshPlatforms();
    });

    async function refreshPlatforms() {
      const res = await fetch(CLOUD_API + "/api/connectors/catalog", {
        headers: { Authorization: "Bearer " + sessionToken, "X-Hookviz-Surface": "oss_local" }
      });
      const data = await res.json();
      const grid = document.getElementById("platformGrid");
      grid.innerHTML = "";
      const connectedSet = new Set((data.connected || []).map((c) => c.platform));
      (data.platforms || []).slice(0, 10).forEach((p) => {
        const row = document.createElement("div");
        row.className = "channel-row";
        const isConn = connectedSet.has(p.id);
        const labelDiv = document.createElement("div");
        labelDiv.style.minWidth = "0";
        const titleDiv = document.createElement("div");
        titleDiv.style.fontWeight = "600";
        titleDiv.style.fontSize = "0.875rem";
        titleDiv.style.overflowWrap = "anywhere";
        titleDiv.textContent = p.displayName;
        const capDiv = document.createElement("div");
        capDiv.className = "timecode";
        capDiv.style.color = "var(--hv-muted)";
        capDiv.textContent = formatCapabilityLabel(p.capability);
        labelDiv.appendChild(titleDiv);
        labelDiv.appendChild(capDiv);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = isConn ? "btn-secondary" : "btn";
        btn.textContent = isConn ? "Linked" : "Link Channel";
        btn.onclick = () => {
          const url = CLOUD_API + "/oauth/broker/" + encodeURIComponent(p.id) + "/start?token=" + encodeURIComponent(sessionToken) + "&returnOrigin=" + encodeURIComponent(window.location.origin) + "&surface=oss_local";
          window.open(url, "hv_oauth", "width=560,height=640");
        };
        row.appendChild(labelDiv);
        row.appendChild(btn);
        grid.appendChild(row);
      });
    }

    window.addEventListener("message", (ev) => {
      if (ev.data && ev.data.type === "hookviz_oauth_connected") {
        refreshPlatforms();
      }
    });

    document.getElementById("pitchForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const out = document.getElementById("pitchResult");
      out.textContent = "Scanning local frames and requesting Hookviz Cloud launch pack...";
      const res = await fetch(CLOUD_API + "/api/packs/pitch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + sessionToken,
          "X-Hookviz-Surface": "oss_local"
        },
        body: JSON.stringify({
          titleHint: document.getElementById("pitchTitle").value,
          durationSec: 45,
          containsSyntheticMedia: true,
          deploymentSurface: "oss_local",
          keyframes: []
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
    });
  </script>
</body>
</html>`;
}

export function createLocalOpenStudioServer(options?: {
  readonly cloudApiUrl?: string;
  readonly cloudWebUrl?: string;
}) {
  const cloudApiUrl =
    options?.cloudApiUrl ?? process.env.HOOKVIZ_CLOUD_API_URL ?? "http://localhost:4000";
  const cloudWebUrl =
    options?.cloudWebUrl ?? process.env.HOOKVIZ_CLOUD_WEB_URL ?? "http://localhost:3000";

  return createServer((req: IncomingMessage, res: ServerResponse) => {
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          ok: true,
          edition: "hookviz-local-starter",
          cloudApiUrl,
          mandatoryCloudAuth: true,
        }),
      );
      return;
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(buildLocalOpenStudioHtml(cloudApiUrl, cloudWebUrl));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3100);
  const srv = createLocalOpenStudioServer();
  srv.listen(port, () => {
    console.log(`[hookviz] Local Starter Studio running on http://localhost:${port}`);
  });
}
