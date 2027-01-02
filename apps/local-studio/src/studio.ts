const mark = `<svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M 58.0 8.0 L 6.0 28.0 L 27.0 34.5 Z" fill="currentColor" />
          <path d="M 58.0 13.5 L 30.0 38.0 L 36.0 57.0 Z" fill="currentColor" opacity="0.58" />
        </svg>`;
const google = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>`;
const icon = (path: string) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const monitor = icon("M4 4h16q1 0 1 1v11H3V5q0-1 1-1ZM1 19h22M10 8l4 2-4 2Z");
const cloud = icon("M6 18a5 5 0 0 1-.4-10 7 7 0 0 1 13.2 2A4 4 0 1 1 19 18ZM12 15V9m-3 3 3-3 3 3");
const chevron = icon("m6 9 6 6 6-6");
const arrow = icon("M5 12h14m-6-6 6 6-6 6");
const moon = icon("M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z");
const sun = icon(
  "M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 19l-1.5-1.5M5 19l1.5-1.5M19 5l-1.5 1.5",
);
const film = icon("M4 4h16v16H4ZM8 4v16m8-16v16M4 9h4m8 0h4M4 15h4m8 0h4m-12-3h8");
const muted = icon("M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6");
const audible = icon("M11 4 5 9H2v6h3l6 5ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14");
const refresh = icon("M19 10a8 8 0 1 0-.3 5M19 4v6h-6");
const close = icon("m6 6 12 12M6 18 18 6");

export function studioHtml(api: string, web: string) {
  return `<!doctype html>
<html lang="en" data-api="${api}" data-consent="2026-12-v1">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <meta name="color-scheme" content="light dark">
 <title>Local Studio | Hookviz</title>
 <link rel="stylesheet" href="/studio.css">
 <script type="module" src="/studio-client.js"></script>
</head>
<body>
 <header><div class="bar wrap">
   <div class="wordmark">${mark}Hookviz<span>Local Studio</span></div>
   <div class="bar-actions">
    <button id="signOutBtn" class="plain" hidden>Sign out</button>
    <button id="themeToggleBtn" class="plain icon" aria-label="Switch color theme"><span class="moon">${moon}</span><span class="sun">${sun}</span></button>
   </div>
 </div></header>
 <main class="wrap">
  <noscript>Turn on JavaScript to sign in and use Local Studio.</noscript>
  <div id="restoring" hidden role="status">Checking your Cloud session…</div>
  <section id="authGateCard" aria-labelledby="welcome">
   <div class="access">
    <h1 id="welcome" tabindex="-1">Sign in to Local Studio</h1>
    <p>Use your Hookviz Cloud account or create one with email.</p>
    <form id="loginForm" method="post" autocomplete="off">
     <label class="choice"><input type="checkbox" id="consentCheck" required><span>I accept the Terms of Service, Privacy Policy and required data collection.</span></label>
     <button type="button" id="googleSignInBtn">${google}Continue with Google</button>
     <div class="divider">or use email</div>
     <label>Email<input id="emailInput" type="email" required autocomplete="email" autocapitalize="none" spellcheck="false"></label>
     <label>Password<input id="passwordInput" type="password" required autocomplete="current-password"></label>
     <label class="choice"><input type="checkbox" id="aiOptInCheck"><span>Allow AI training on my edits when I sign in by email <span class="muted">(optional)</span></span></label>
     <button type="submit" class="primary" id="loginBtn">Continue with email ${arrow}</button>
    </form>
    <div id="authError" class="issue" role="alert"></div>
    <div id="authProgress" role="status"></div>
   </div>
   <aside aria-labelledby="boundary">
     <h2 id="boundary">Your video stays on this device.</h2>
     <div class="boundary">${monitor}<div><h3>On this device</h3><p>Play a finished cut in your browser. The file, its name and its frames stay here.</p></div></div>
     <div class="boundary">${cloud}<div><h3>In Hookviz Cloud</h3><p>Cloud handles sign-in and channel connections. When you request drafts, it receives your title, any opening line and your AI disclosure.</p></div></div>
     <p>Google uses your workspace’s AI setting. Check your saved choice or turn it off in Studio.</p>
     <a href="${web}/privacy" target="_blank" rel="noopener noreferrer">Read the privacy policy ${arrow}</a>
   </aside>
  </section>
  <div id="workspaceMain" hidden>
   <div class="heading">
    <h1 id="draftHeading" tabindex="-1">Draft titles and hooks</h1>
    <div class="account"><span id="accountName"></span><span id="plan" class="badge"></span><a id="aiLink" href="#privacyHeading" hidden>AI training on</a></div>
   </div>
   <div class="editor">
    <section class="compose" aria-labelledby="cloudLabel">
     <h2 id="cloudLabel">Send to Hookviz Cloud</h2>
     <form id="pitchForm" method="post">
      <label>Working title<input type="text" id="pitchTitle" required minlength="3" maxlength="180" placeholder="What’s your video about?"></label>
      <label>Opening line <span class="muted">(optional)</span><textarea id="opening" rows="2" maxlength="50000" placeholder="How does your video start?"></textarea></label>
      <label class="choice"><input type="checkbox" id="synthetic"><span>This video includes AI-generated media.</span></label>
      <p>Cloud uses these details to create and save four drafts. It can’t see your preview.</p>
      <button class="primary" type="submit" id="create">Create four drafts</button>
     </form>
     <div class="issue" role="alert" id="pitchError"></div>
     <a href="${web}/pricing" target="_blank" rel="noopener noreferrer" id="plans" hidden>Compare plans ${arrow}</a>
    </section>
    <section class="preview" aria-labelledby="previewLabel">
     <div class="section-heading"><h2 id="previewLabel">Local preview</h2><button type="button" id="removeFile" hidden class="plain icon" title="Remove video" aria-label="Remove video">${close}</button></div>
     <div id="drop">
      <div id="pick">
       ${film}
       <strong>Preview your opening</strong>
       <p>Drop a video here or choose a file.</p>
       <input type="file" id="localVideoFile" accept="video/*" hidden>
       <button id="chooseFile" type="button">Choose video</button>
      </div>
      <div id="player" hidden>
       <video playsinline preload="metadata" muted id="video" aria-label="Local video preview"></video>
       <div class="controls">
        <button class="plain" id="play">Play</button>
        <input type="range" id="timeline" min="0" value="0" step="0.1" aria-label="Video position">
        <span id="clock">0:00</span>
        <button class="plain icon" id="sound" title="Unmute" aria-label="Unmute"><span>${muted}</span><span hidden>${audible}</span></button>
       </div>
      </div>
     </div>
     <div role="status" id="fileStatus"></div>
     <p class="note">${monitor} <span>Optional preview. Your video stays on this device.</span></p>
    </section>
   </div>
   <div id="draftStatus" role="status"></div>
   <section id="results" aria-labelledby="draftsLabel" hidden>
    <div class="section-heading"><h2 id="draftsLabel" tabindex="-1">Four drafts</h2><a href="${web}/app" target="_blank" rel="noopener noreferrer">Open Studio ${arrow}</a></div>
    <p id="sourceTitle"></p>
    <div id="pitchResult"></div>
   </section>
   <section class="connections" aria-labelledby="channelsLabel">
    <div class="section-heading"><h2 id="channelsLabel">Channels</h2><button id="refresh" class="plain icon" title="Refresh channels" aria-label="Refresh channels">${refresh}</button></div>
    <p id="channelCount"></p>
    <div id="channelState" role="status"></div>
    <div id="platformGrid"></div>
    <details id="other" hidden><summary>Other channels <span id="unavailableCount"></span>${chevron}</summary>
     <p>These channels aren’t available for connection here.</p>
     <ul id="unavailable"></ul>
    </details>

    <div id="connectStatus" role="status"></div>
    <a id="channelPlans" href="${web}/pricing" hidden target="_blank" rel="noopener noreferrer">Compare plans ${arrow}</a>
   </section>
   <section class="privacy" aria-labelledby="privacyHeading">
    <div><h2 id="privacyHeading" tabindex="-1">AI improvement</h2><p id="aiStatus" role="status"></p></div>
    <button id="withdraw" hidden>Turn off AI improvement</button>
   </section>
   <a href="${web}/privacy" target="_blank" rel="noopener noreferrer">Privacy policy ${arrow}</a>
  </div>
 </main>
</body>
</html>`;
}
