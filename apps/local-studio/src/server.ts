import { type IncomingMessage, type ServerResponse, createServer } from "node:http";
import { pathToFileURL } from "node:url";

function renderDirectorMascotSvg(prefix: string, size: number): string {
  return `<button type="button" class="director-stage-btn" data-director-mascot="v2-3" aria-label="Director AI producer mascot, click for Action clap">
    <span class="director-action-toast timecode" aria-hidden="true">ACTION!</span>
    <svg viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${prefix}-body" cx="34%" cy="24%" r="76%">
          <stop offset="0%" stop-color="#688EFF" />
          <stop offset="36%" stop-color="#2F5BFF" />
          <stop offset="76%" stop-color="#1B41D4" />
          <stop offset="100%" stop-color="#0E237F" />
        </radialGradient>
        <linearGradient id="${prefix}-foot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#132DA0" />
          <stop offset="40%" stop-color="#2B56F6" />
          <stop offset="100%" stop-color="#0E227C" />
        </linearGradient>
        <linearGradient id="${prefix}-bezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#11288E" />
          <stop offset="55%" stop-color="#234AE2" />
          <stop offset="100%" stop-color="#5B82FF" />
        </linearGradient>
        <linearGradient id="${prefix}-visor" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stop-color="#05070D" />
          <stop offset="68%" stop-color="#090F1E" />
          <stop offset="100%" stop-color="#101A33" />
        </linearGradient>
        <linearGradient id="${prefix}-gloss" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
        <radialGradient id="${prefix}-pearl" cx="32%" cy="25%" r="76%">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="58%" stop-color="#E4EAF6" />
          <stop offset="100%" stop-color="#B4C0D6" />
        </radialGradient>
        <linearGradient id="${prefix}-stripe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3E68FF" />
          <stop offset="52%" stop-color="#2B57F5" />
          <stop offset="100%" stop-color="#1636AE" />
        </linearGradient>
        <filter id="${prefix}-eyeglow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0.58 0 0 0 0.35  0 0.78 0 0 0.55  0 0 1 0 0.85  0 0 0 0.85 0"
            result="tint"
          />
          <feMerge>
            <feMergeNode in="tint" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="${prefix}-clapclip">
          <rect x="23" y="19" width="74" height="13" rx="6.5" />
        </clipPath>
      </defs>

      <ellipse cx="60" cy="110" rx="36" ry="5.5" fill="var(--hv-director-floor)" />
      <ellipse cx="13" cy="106" rx="6.5" ry="2" fill="var(--hv-director-floor)" opacity="0.65" />
      <ellipse cx="107" cy="106" rx="6.5" ry="2" fill="var(--hv-director-floor)" opacity="0.65" />

      <g class="director-body-rig">
        <rect x="37" y="85" width="20" height="22" rx="10" fill="url(#${prefix}-foot)" />
        <rect x="63" y="85" width="20" height="22" rx="10" fill="url(#${prefix}-foot)" />
        <ellipse cx="60" cy="91" rx="23" ry="3.8" fill="#07134A" opacity="0.55" />

        <rect x="22" y="33" width="76" height="60" rx="22" fill="url(#${prefix}-body)" />
        <rect
          x="22.75"
          y="33.75"
          width="74.5"
          height="58.5"
          rx="21.25"
          stroke="rgba(198, 218, 255, 0.36)"
          stroke-width="1.2"
        />

        <rect x="33" y="42" width="54" height="42" rx="15" fill="url(#${prefix}-bezel)" />
        <rect x="35" y="44" width="50" height="38" rx="13.5" fill="url(#${prefix}-visor)" />
        <path
          d="M 54 47 C 69 47 79 50 81 60 C 78 53 69 50 54 49 Z"
          fill="url(#${prefix}-gloss)"
        />

        <g class="director-eyes" filter="url(#${prefix}-eyeglow)">
          <ellipse cx="51" cy="63" rx="4.5" ry="6.8" fill="#FFFFFF" />
          <ellipse cx="69" cy="63" rx="4.5" ry="6.8" fill="#FFFFFF" />
        </g>

        <g class="director-clapper">
          <g clip-path="url(#${prefix}-clapclip)">
            <rect x="23" y="19" width="74" height="13" rx="6.5" fill="url(#${prefix}-pearl)" />
            <polygon points="19,33 30,18 41,18 30,33" fill="url(#${prefix}-stripe)" />
            <polygon points="41,33 52,18 63,18 52,33" fill="url(#${prefix}-stripe)" />
            <polygon points="63,33 74,18 85,18 74,33" fill="url(#${prefix}-stripe)" />
            <polygon points="85,33 96,18 105,18 94,33" fill="url(#${prefix}-stripe)" />
            <rect x="23" y="19" width="74" height="3" fill="#FFFFFF" opacity="0.34" />
          </g>
          <rect
            x="23.5"
            y="19.5"
            width="73"
            height="12"
            rx="6"
            stroke="rgba(255, 255, 255, 0.38)"
            stroke-width="0.9"
          />
        </g>

        <g class="director-clap-spark" aria-hidden="true">
          <line x1="98" y1="22" x2="106" y2="16" stroke="#96C8FF" stroke-width="2.2" stroke-linecap="round" />
          <line x1="100" y1="27" x2="109" y2="26" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
          <line x1="96" y1="31" x2="104" y2="36" stroke="#96C8FF" stroke-width="2" stroke-linecap="round" />
        </g>

        <g class="director-hand-left">
          <rect
            x="6"
            y="71"
            width="12"
            height="22"
            rx="6"
            transform="rotate(-14 12 82)"
            fill="url(#${prefix}-pearl)"
          />
        </g>
        <g class="director-hand-right">
          <rect
            x="102"
            y="70"
            width="12"
            height="22"
            rx="6"
            transform="rotate(14 108 81)"
            fill="url(#${prefix}-pearl)"
          />
        </g>
      </g>
    </svg>
  </button>`;
}

export function buildLocalOpenStudioHtml(cloudApiUrl: string, cloudWebUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hookviz: Local Studio Companion</title>
  <style>
    /* frontend-design-plan: vernacular=nle-timecode-instrument | palette=apple-pro-titanium-p1 | mascot=director-v2-3 */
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
      --hv-director-floor: rgba(24, 38, 86, 0.16);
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
      --hv-director-floor: rgba(47, 91, 255, 0.30);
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
      font-size: clamp(1.75rem, 1.35rem + 1.5vw, 2.45rem);
      line-height: 1.14; letter-spacing: -0.03em; margin: 0 0 12px;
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
    .automation-steps {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 12px; margin-top: 20px;
    }
    .automation-step {
      padding: 14px; border-radius: 14px; background: var(--hv-surface);
      border: 1px solid var(--hv-hairline);
    }
    .automation-step strong {
      display: block; font-size: 0.875rem; margin-bottom: 4px; color: var(--hv-text);
    }
    .automation-step span {
      display: block; font-size: 0.8125rem; color: var(--hv-muted); line-height: 1.45;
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

    /* Locked V2-3 Director 3D Mascot & Click-to-Clap ACTION! Physics */
    .director-stage-btn {
      position: relative;
      appearance: none;
      border: 0;
      background: transparent;
      padding: 0;
      margin: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 20px;
      flex-shrink: 0;
    }
    .director-stage-btn svg { display: block; overflow: visible; }
    .director-body-rig {
      transform-origin: 60px 72px;
      animation: directorFloat 3.6s ease-in-out infinite;
    }
    .director-clapper {
      transform-origin: 27px 29px;
      transform: rotate(-14deg);
      animation: directorBrowHover 3.6s ease-in-out infinite;
    }
    .director-hand-left {
      transform-origin: 12px 82px;
      animation: directorHandLeft 3.2s ease-in-out infinite;
    }
    .director-hand-right {
      transform-origin: 108px 81px;
      animation: directorHandRight 3.2s ease-in-out infinite;
    }
    .director-eyes {
      transform-origin: 60px 63px;
      animation: directorBlink 5.4s ease-in-out infinite;
    }
    .director-clap-spark {
      opacity: 0;
      transform-origin: 98px 26px;
      transform: scale(0.6);
    }
    .director-action-toast {
      position: absolute;
      top: -10px;
      right: -14px;
      padding: 3px 8px;
      border-radius: 999px;
      background: #2F5BFF;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 0.6875rem;
      letter-spacing: 0.04em;
      box-shadow: 0 6px 16px rgba(47, 91, 255, 0.42);
      opacity: 0;
      transform: translateY(6px) scale(0.82);
      pointer-events: none;
    }
    .director-stage-btn.is-clapping .director-clapper {
      animation: directorActionClap 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .director-stage-btn.is-clapping .director-body-rig {
      animation: directorActionBounce 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .director-stage-btn.is-clapping .director-eyes {
      animation: directorActionSquint 760ms ease-out forwards;
    }
    .director-stage-btn.is-clapping .director-clap-spark {
      animation: directorActionSpark 760ms ease-out forwards;
    }
    .director-stage-btn.is-clapping .director-action-toast {
      animation: directorActionToast 820ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes directorFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }
    @keyframes directorBrowHover {
      0%, 100% { transform: rotate(-14deg) translateY(0); }
      50% { transform: rotate(-16deg) translateY(-1.5px); }
    }
    @keyframes directorHandLeft {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-2.5px); }
    }
    @keyframes directorHandRight {
      0%, 100% { transform: translateY(-1.5px); }
      50% { transform: translateY(1.5px); }
    }
    @keyframes directorBlink {
      0%, 44%, 48%, 92%, 96%, 100% { transform: scaleY(1); }
      46%, 94% { transform: scaleY(0.12); }
    }
    @keyframes directorActionClap {
      0% { transform: rotate(-14deg); }
      28% { transform: rotate(-24deg) translateY(-2px); }
      48% { transform: rotate(-1deg) translateY(2px); }
      68% { transform: rotate(-16deg); }
      100% { transform: rotate(-14deg); }
    }
    @keyframes directorActionBounce {
      0%, 100% { transform: translateY(0) scale(1); }
      28% { transform: translateY(-4px) scale(1.02); }
      48% { transform: translateY(2px) scale(0.98); }
    }
    @keyframes directorActionSquint {
      0%, 25%, 100% { transform: scaleY(1); }
      48%, 62% { transform: scaleY(0.28) scaleX(1.12); }
    }
    @keyframes directorActionSpark {
      0%, 40% { opacity: 0; transform: scale(0.5); }
      50% { opacity: 1; transform: scale(1.1); }
      82%, 100% { opacity: 0; transform: scale(1.35); }
    }
    @keyframes directorActionToast {
      0%, 36% { opacity: 0; transform: translateY(6px) scale(0.82); }
      50%, 76% { opacity: 1; transform: translateY(-4px) scale(1); }
      100% { opacity: 0; transform: translateY(-10px) scale(0.94); }
    }
    @media (prefers-reduced-motion: reduce) {
      .director-body-rig,
      .director-clapper,
      .director-hand-left,
      .director-hand-right,
      .director-eyes {
        animation: none;
      }
    }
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
        <span class="pill timecode">Local Post-Video Automation Companion</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span id="authStatusBadge" class="pill">Locked: Cloud sign-in required</span>
        <button id="signOutBtn" type="button" class="btn-secondary hidden">Sign Out</button>
        <button id="themeToggleBtn" type="button" class="btn-secondary" aria-label="Switch color theme">Switch Theme</button>
        <a class="btn-secondary" href="${cloudWebUrl}/pricing" target="_blank" rel="noopener">Unlock Solo ($19/mo)</a>
      </div>
    </header>

    <section id="authGateCard" class="stage">
      <div class="prose" style="padding-top:4px;">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;flex-wrap:wrap;">
          ${renderDirectorMascotSvg("hvDirGate", 82)}
          <div style="display:grid;gap:6px;">
            <span class="pill timecode">100% Post-Video Agent Automation</span>
            <span style="font-size:0.8125rem;color:var(--hv-muted);">Director AI Producer (click Director for Action clap)</span>
          </div>
        </div>
        <h1>Finish the video. Automate everything after.</h1>
        <p>
          Keep multi-GB 4K .mp4 masters on your local disk while your AI agent automates titles, safe-zone thumbnails, 32-platform publishing, and live retention rescues.
        </p>
        <div class="automation-steps" aria-label="Post-video automation workflow">
          <div class="automation-step">
            <strong>1. Local 4K Pre-Extract</strong>
            <span>Scan finished cuts from Veo, Sora, Higgsfield, Kling, CapCut, DaVinci, or Camera on disk.</span>
          </div>
          <div class="automation-step">
            <strong>2. Titles & Safe-Zone Art</strong>
            <span>Score the 00:00 to 00:03 hook and generate 4 tested titles plus 16:9 and 9:16 thumbnails.</span>
          </div>
          <div class="automation-step">
            <strong>3. 32 Platforms & Rescues</strong>
            <span>Publish in one click without API keys and ask how your latest upload is doing from chat or CLI.</span>
          </div>
        </div>
      </div>

      <div class="panel">
        <h2 style="margin-bottom:6px;">Sign in or create a Hookviz account to unlock Local Studio</h2>
        <p style="font-size:0.875rem;margin-bottom:16px;">
          Connect local keyframe extraction to your Hookviz agent workspace in one click.
        </p>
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
          <button type="submit" class="btn">Sign In to Hookviz Cloud</button>
          <div id="authError" role="alert" style="color:var(--hv-rescue);font-size:0.875rem;"></div>
        </form>
      </div>
    </section>

    <main id="workspaceMain" class="hidden">
      <div class="stage">
        <section class="panel">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
            ${renderDirectorMascotSvg("hvDirWork", 58)}
            <div>
              <h2 style="margin-bottom:2px;">Local 4K Pre-Extractor and Automated Launch Pack</h2>
              <p style="margin:0;font-size:0.875rem;">Inspect finished video masters on disk without uploading raw gigabytes, then automate titles and safe-zone thumbnails.</p>
            </div>
          </div>
          <form id="pitchForm" style="display:grid;gap:16px;">
            <label>Working video title<input id="pitchTitle" type="text" required value="Why 91% of Sora and Veo cuts lose viewers at second 3" /></label>
            <label>Master 4K video file (stays on this computer)<input id="localVideoFile" type="file" accept="video/*" /></label>
            <div>
              <button type="submit" class="btn">Automate Launch Pack</button>
            </div>
          </form>
          <pre id="pitchResult" class="timecode" style="margin-top:16px;padding:16px;border-radius:12px;background:var(--hv-bg);overflow-x:auto;border:1px solid var(--hv-hairline);"></pre>
        </section>

        <section class="panel">
          <h2>1-Click 32-Platform Automated Publishing</h2>
          <p>Link social destinations in one click with zero developer API keys. Free and local companion accounts include up to 2 linked channels.</p>
          <div id="platformGrid" class="channel-list"></div>
        </section>
      </div>

      <section class="tier-ledger" aria-label="Post-video cloud automation capabilities">
        <div>
          <span class="pill">Included on Solo ($19/mo)</span>
          <h2 style="margin-top:12px;">24/7 Post-Video Channel Watcher</h2>
          <p>Your laptop sleeps while your Hookviz agent watches new uploads around the clock and prepares four launch angles automatically.</p>
          <a class="btn-secondary" href="${cloudWebUrl}/pricing" target="_blank" rel="noopener">Unlock on Solo ($19/mo)</a>
        </div>
        <div>
          <span class="pill">Live Analytics & Rescue</span>
          <h2 style="margin-top:12px;">Live Retention Rescue Doctor</h2>
          <p>Ask how your latest upload is doing from chat, CLI, or web to pinpoint 0-10s hook drop-offs and ship metadata rescues in one click.</p>
          <a class="btn-secondary" href="${cloudWebUrl}/rescue-doctor" target="_blank" rel="noopener">Explore Rescue Doctor</a>
        </div>
        <div>
          <span class="pill">Generic Window on Free</span>
          <h2 style="margin-top:12px;">Audience Timing Predictor</h2>
          <p>Free accounts show standard Tue and Thu 17:00-19:00 slots. Paid workspaces unlock audience velocity curves and winning hook lengths.</p>
          <a class="btn-secondary" href="${cloudWebUrl}/pricing" target="_blank" rel="noopener">View Solo and Agency Plans</a>
        </div>
      </section>
    </main>
  </div>

  <script>
    const CLOUD_API = ${JSON.stringify(cloudApiUrl)};
    const TOKEN_STORAGE_KEY = "hv_local_studio_token";
    const CONSENT_SCOPE = "2026-12-v1";
    let sessionToken = "";

    function triggerDirectorClap(btn) {
      if (!btn) return;
      btn.classList.remove("is-clapping");
      void btn.offsetWidth;
      btn.classList.add("is-clapping");
      if (btn._clapTimer) {
        clearTimeout(btn._clapTimer);
      }
      btn._clapTimer = setTimeout(() => {
        btn.classList.remove("is-clapping");
      }, 840);
    }

    document.querySelectorAll(".director-stage-btn").forEach((btn) => {
      btn.addEventListener("click", () => triggerDirectorClap(btn));
    });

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
      triggerDirectorClap(document.querySelector("#workspaceMain .director-stage-btn"));
      const out = document.getElementById("pitchResult");
      out.textContent = "Director is scanning local frames and automating your 4-angle launch pack...";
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
