export const api = document.documentElement.dataset.api;
export const consent = document.documentElement.dataset.consent;
if (!api || !consent) throw new Error("Missing Local Studio configuration.");

/** @param {string} id */
export function element(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error("Missing control");
  return el;
}
/** @param {string} id */
export function field(id) {
  const el = element(id);
  if (!(el instanceof HTMLInputElement)) throw new Error("Missing input");
  return el;
}
/** @param {string} id */
export function button(id) {
  const el = element(id);
  if (!(el instanceof HTMLButtonElement)) throw new Error("Missing button");
  return el;
}
/** @param {string} id */
export function form(id) {
  const el = element(id);
  if (!(el instanceof HTMLFormElement)) throw new Error("Missing form");
  return el;
}

/** @param {unknown} value @returns {value is string} */
export function text(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export class ApiIssue extends Error {
  /** @param {number} status */
  constructor(status) {
    super("Cloud request failed");
    this.status = status;
  }
}

/**
 * @param {string} path
 * @param {{token?:string,body?:object,signal?:AbortSignal}} options
 */
export async function request(path, { token, body, signal } = {}) {
  const timeout = AbortSignal.timeout(path.startsWith("packs/") ? 90000 : 15000);
  const response = await fetch(`${api}/api/${path}`, {
    method: body ? "POST" : "GET",
    credentials: "include",
    cache: "no-store",
    redirect: "error",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: {
      "X-Hookviz-Surface": "oss_local",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new ApiIssue(response.status);
  return response.json();
}

/** @typedef {{token:string, workspaceId:string,signal:AbortSignal,expire:()=>void}} Session */
/** @param {Session} session @param {string} path @param {object} [body] */
export async function authorized(session, path, body) {
  try {
    const result = await request(path, {
      token: session.token,
      signal: session.signal,
      ...(body ? { body } : {}),
    });
    session.signal.throwIfAborted();
    if (result?.workspaceId !== undefined && result.workspaceId !== session.workspaceId)
      throw new ApiIssue(403);
    return result;
  } catch (error) {
    if (!session.signal.aborted && error instanceof ApiIssue && [401, 403].includes(error.status))
      session.expire();
    throw error;
  }
}
