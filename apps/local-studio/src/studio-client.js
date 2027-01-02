import { startChannels } from "./channels.js";
import {
  ApiIssue,
  api,
  authorized,
  button,
  consent,
  element,
  field,
  form,
  request,
  text,
} from "./cloud.js";
import { setupPreview } from "./preview.js";

/** @typedef {import("./cloud.js").Session} Session */
/** @typedef {{finalTitle:string,finalHookLine:string,thumbnailTextOverlay:string,id:string,displayRank:number,launchPackId:string}} Candidate */

const root = document.documentElement;
const mode = window.matchMedia("(prefers-color-scheme:dark)");
const theme = button("themeToggleBtn");
function themeLabel() {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : mode.matches;
  theme.title = dark ? "Use light theme" : "Use dark theme";
  theme.setAttribute("aria-label", theme.title);
}
theme.onclick = () => {
  root.dataset.theme = theme.title === "Use light theme" ? "light" : "dark";
  themeLabel();
};
themeLabel();
mode.addEventListener("change", themeLabel);

const resetVideo = setupPreview();
const gate = element("authGateCard");
const workspace = element("workspaceMain");
const restoring = element("restoring");
const email = field("emailInput");
const password = field("passwordInput");
const agreement = field("consentCheck");
const optional = field("aiOptInCheck");
const login = button("loginBtn");
const google = button("googleSignInBtn");
const signOut = button("signOutBtn");
const authError = element("authError");
const progress = element("authProgress");
const key = `hv_local_studio_token:${api}:${consent}`;
const pending = `${key}:google`;
const plans = new Map([
  ["free", "Free"],
  ["solo_19", "Solo"],
  ["agency_49", "Agency"],
]);
/** @type {AbortController|null} */
let lifetime = null;

/** @param {string} name @param {string|null} [value] */
function store(name, value) {
  try {
    if (value === null) sessionStorage.removeItem(name);
    else if (value !== undefined) sessionStorage.setItem(name, value);
    return sessionStorage.getItem(name);
  } catch {
    return null;
  }
}

/** @param {boolean} busy */
function signingIn(busy) {
  login.disabled =
    google.disabled =
    agreement.disabled =
    optional.disabled =
    email.disabled =
    password.disabled =
      busy;
  progress.textContent = busy ? "Checking your Cloud account…" : "";
}

/** @param {string} [message] */
function lock(message = "") {
  lifetime?.abort();
  lifetime = null;
  form("pitchForm").onsubmit = null;
  button("withdraw").onclick = null;
  button("refresh").onclick = null;
  store(key, null);
  store(pending, null);
  resetVideo();
  form("loginForm").reset();
  form("pitchForm").reset();
  element("pitchResult").replaceChildren();
  element("results").hidden = element("plans").hidden = element("withdraw").hidden = true;
  for (const id of ["draftStatus", "pitchError", "sourceTitle", "aiStatus", "accountName", "plan"])
    element(id).textContent = "";
  workspace.hidden = signOut.hidden = restoring.hidden = true;
  gate.hidden = false;
  signingIn(false);
  authError.textContent = message;
  element("welcome").focus();
}

signOut.onclick = async () => {
  lock();
  signingIn(true);
  progress.textContent = "Signing out…";
  try {
    await request("auth/logout", { body: {} });
  } catch {
    authError.textContent =
      "Signed out of this tab. Cloud sign-out couldn’t be confirmed. Check your account in Studio.";
  } finally {
    signingIn(false);
  }
};

/** @param {string} token @param {{workspaceId:string,email:string}} [expected] */
async function unlock(token, expected) {
  if (!text(token) || !token.startsWith("hv_jwt_")) throw new Error();
  const me = await request("auth/me", { token });
  if (
    !text(me?.email) ||
    !text(me.workspaceId) ||
    !plans.has(me.planTier) ||
    me.consentScopeVersion !== consent ||
    typeof me.aiTrainingOptIn !== "boolean" ||
    (expected !== undefined &&
      (expected.workspaceId !== me.workspaceId || expected.email !== me.email.toLowerCase()))
  )
    throw new Error();
  lifetime = new AbortController();
  const session = {
    token,
    workspaceId: me.workspaceId,
    signal: lifetime.signal,
    expire: () => lock("Your session changed. Sign in again to continue."),
  };
  store(key, token);
  element("accountName").textContent = me.email;
  element("plan").textContent = plans.get(me.planTier) ?? "";
  form("loginForm").reset();
  signingIn(false);
  gate.hidden = restoring.hidden = true;
  workspace.hidden = signOut.hidden = false;
  setupDrafts(session);
  startChannels(session);
  setupPrivacy(session, me.aiTrainingOptIn);
  element("draftHeading").focus();
}

form("loginForm").onsubmit = async (event) => {
  event.preventDefault();
  if (login.disabled || !agreement.checked) return;
  authError.textContent = "";
  const body = {
    email: email.value.trim(),
    password: password.value,
    acceptedTermsOfService: agreement.checked,
    acceptedDataCollectionConsent: agreement.checked,
    aiImprovementOptIn: optional.checked,
    behavioralAnalyticsOptIn: false,
    consentScopeVersion: consent,
    deploymentSurface: "oss_local",
  };
  signingIn(true);
  try {
    const result = await request("auth/session", { body });
    if (!text(result?.workspaceId) || result.email?.toLowerCase() !== body.email.toLowerCase())
      throw Error();
    await unlock(result.token, {
      workspaceId: result.workspaceId,
      email: body.email.toLowerCase(),
    });
  } catch (error) {
    signingIn(false);
    const code = error instanceof ApiIssue ? error.status : 0;
    authError.textContent =
      code === 401
        ? "Check your email and password, or use Google if you signed up with it."
        : code === 400
          ? "Check your email and agreement, then try again."
          : "Couldn’t verify your Cloud account. Check your connection and try again.";
    password.focus();
    authError.scrollIntoView({ block: "nearest" });
  }
};

google.onclick = () => {
  if (!agreement.reportValidity() || google.disabled) return;
  const nonce = crypto.randomUUID();
  if (!store(pending, JSON.stringify({ nonce, time: Date.now() }))) {
    authError.textContent = "Allow tab storage for Google sign-in, or continue with email.";
    return;
  }
  const returnTo = new URL("/", location.origin);
  returnTo.searchParams.set("studio", nonce);
  const target = new URL(`${api}/api/auth/google/start`);
  target.searchParams.set("returnTo", returnTo.href);
  target.searchParams.set("surface", "oss_local");
  location.assign(target);
};

async function restore() {
  const url = new URL(location.href);
  const callback = new URLSearchParams(url.hash.slice(1)).get("hv_token");
  const failed = url.searchParams.get("auth_error");
  const returning =
    callback !== null ||
    failed ||
    url.searchParams.has("hv_token") ||
    url.searchParams.has("hv_auth") ||
    url.searchParams.has("studio");
  if (returning) history.replaceState(null, "", url.pathname);
  const saved = store(key);
  // Discard pre-migration sessions that did not enforce agreement for both paths.
  store("hv_local_studio_token", null);
  if (!returning && !saved) return;
  restoring.hidden = false;
  gate.hidden = true;
  try {
    if (returning) {
      const entry = JSON.parse(store(pending) ?? "null");
      store(pending, null);
      if (failed)
        return lock(
          failed === "google_oauth_not_configured"
            ? "Google sign-in is unavailable. Continue with email."
            : "Google sign-in stopped. Try again or continue with email.",
        );
      if (
        !callback ||
        !entry ||
        entry.nonce !== url.searchParams.get("studio") ||
        !Number.isFinite(entry.time) ||
        Date.now() - entry.time > 600000
      )
        return lock("Start Google sign-in from this tab and confirm the agreement.");
      await unlock(callback);
    } else if (saved) await unlock(saved);
  } catch {
    lock("Couldn’t verify your session. Check your connection and sign in again.");
  }
}
void restore();

/** @param {Session} session @param {boolean} allowed */
function setupPrivacy(session, allowed) {
  const status = element("aiStatus");
  const withdraw = button("withdraw");
  const off = "AI training is off for this workspace.";
  status.textContent = allowed ? "Hookviz can use your edits to improve suggestions." : off;
  const aiLink = element("aiLink");
  aiLink.hidden = withdraw.hidden = !allowed;
  withdraw.disabled = false;
  withdraw.onclick = async () => {
    if (withdraw.disabled || session.signal.aborted) return;
    withdraw.disabled = true;
    status.textContent = "Updating your choice…";
    try {
      const result = await authorized(session, "auth/revoke-ai-consent", {});
      if (
        !result?.ok ||
        result.workspaceId !== session.workspaceId ||
        result.aiTrainingOptIn !== false ||
        !text(result.token) ||
        !result.token.startsWith("hv_jwt_")
      )
        throw Error();
      session.token = result.token;
      store(key, session.token);
      status.textContent = off;
      aiLink.hidden = withdraw.hidden = true;
      element("privacyHeading").focus();
    } catch {
      if (!session.signal.aborted) {
        status.textContent = "Couldn’t confirm your choice. Try again.";
        withdraw.disabled = false;
      }
    }
  };
}

/** @param {Candidate} draft */
function draftCard(draft) {
  const card = document.createElement("article");
  /** @param {string} tag @param {string} value */
  function append(tag, value) {
    const item = document.createElement(tag);
    item.textContent = value;
    card.append(item);
    return item;
  }
  append("small", `Draft ${draft.displayRank}`);
  append("h3", draft.finalTitle);
  append("small", "Opening line");
  append("p", draft.finalHookLine);
  append("small", "Thumbnail text");
  append("p", draft.thumbnailTextOverlay);
  const actions = append("div", "");
  actions.className = "section-heading";
  const copy = document.createElement("button");
  copy.textContent = "Copy draft";
  copy.setAttribute("aria-label", `Copy draft ${draft.displayRank}`);
  const status = document.createElement("small");
  status.setAttribute("role", "status");
  actions.append(copy, status);
  copy.onclick = async () => {
    copy.disabled = true;
    try {
      await navigator.clipboard.writeText(
        [draft.finalTitle, draft.finalHookLine, draft.thumbnailTextOverlay].join("\n"),
      );
      status.textContent = "Copied";
    } catch {
      status.textContent = "Select and copy the text manually.";
    } finally {
      copy.disabled = false;
    }
  };
  return card;
}

/** @param {Session} session */
function setupDrafts(session) {
  const title = field("pitchTitle");
  const opening = /** @type {HTMLTextAreaElement} */ (element("opening"));
  const synthetic = field("synthetic");
  const results = element("results");
  const list = element("pitchResult");
  const error = element("pitchError");
  const status = element("draftStatus");
  const create = button("create");
  let last = "";
  let requestId = "";
  /** @param {boolean} busy */
  function pendingDrafts(busy) {
    create.disabled = title.disabled = opening.disabled = synthetic.disabled = busy;
    create.textContent = busy ? "Creating drafts…" : "Create four drafts";
    status.textContent = busy ? "Waiting for four drafts from Hookviz Cloud…" : "";
  }
  pendingDrafts(false);
  title.setCustomValidity("");
  title.oninput = () => title.setCustomValidity("");
  form("pitchForm").onsubmit = async (e) => {
    e.preventDefault();
    if (create.disabled || session.signal.aborted) return;
    const titleHint = title.value.trim();
    if (titleHint.length < 3) {
      title.setCustomValidity("Enter at least three characters.");
      title.reportValidity();
      return;
    }
    const input = {
      titleHint,
      transcriptText: opening.value.trim(),
      containsSyntheticMedia: synthetic.checked,
    };
    const fingerprint = JSON.stringify(input);
    if (fingerprint !== last) {
      last = fingerprint;
      requestId = crypto.randomUUID();
    }
    pendingDrafts(true);
    error.textContent = "";
    element("plans").hidden = true;
    try {
      const result = await authorized(session, "packs/pitch?view=studio", {
        ...input,
        workspaceId: session.workspaceId,
        requestId,
      });
      const pack = result?.pack;
      /** @type {Candidate[]} */
      const drafts = pack?.candidates;
      if (
        result?.requestId !== requestId ||
        pack?.workspaceId !== session.workspaceId ||
        !text(pack.id) ||
        typeof pack.templateBased !== "boolean" ||
        !Array.isArray(drafts) ||
        drafts.length !== 4 ||
        new Set(drafts.map((d) => d?.id)).size !== 4 ||
        !drafts.every(
          (d, i) =>
            text(d?.id) &&
            d.launchPackId === pack.id &&
            d.displayRank === i + 1 &&
            text(d.finalTitle) &&
            text(d.finalHookLine) &&
            text(d.thumbnailTextOverlay),
        )
      )
        throw Error();
      list.replaceChildren(...drafts.map(draftCard));
      element("sourceTitle").textContent = pack.templateBased
        ? "Saved in Cloud. These examples use a template and may cover a different topic."
        : `Saved in Cloud for “${titleHint}”`;
      const heading = element("draftsLabel");
      heading.textContent = pack.templateBased ? "Four template drafts" : "Four drafts";
      results.hidden = false;
      heading.focus();
      last = "";
    } catch (cause) {
      if (session.signal.aborted) return;
      const code = cause instanceof ApiIssue ? cause.status : 0;
      element("plans").hidden = code !== 402;
      error.textContent =
        code === 402
          ? "You’ve reached your plan’s monthly draft limit."
          : code === 400 || code === 422
            ? "Check your title and opening line, then try again."
            : "Couldn’t confirm the new drafts. Retry with the same details to check the request.";
      if (!results.hidden) error.textContent += " Your previous drafts are still below.";
    } finally {
      if (!session.signal.aborted) {
        pendingDrafts(false);
        if (error.textContent) {
          create.focus({ preventScroll: true });
          error.scrollIntoView({ block: "nearest" });
        }
      }
    }
  };
}
