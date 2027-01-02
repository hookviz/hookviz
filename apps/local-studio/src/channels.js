import { ApiIssue, api, authorized, button, element, text } from "./cloud.js";

/** @typedef {import("./cloud.js").Session} Session */
/** @typedef {{id:string,displayName:string,canConnect:boolean}} Platform */
/** @typedef {{platform:string,connectionId:string,accountHandle:string}} Account */

/** @param {Session} session */
async function catalog(session) {
  const data = await authorized(session, "connectors/catalog");
  if (
    data?.workspaceId !== session.workspaceId ||
    !Array.isArray(data.platforms) ||
    !Array.isArray(data.connected) ||
    !Number.isSafeInteger(data.maxConnectedChannels) ||
    data.maxConnectedChannels < 0
  )
    throw new Error();
  /** @type {Map<string,Platform>} */
  const platforms = new Map();
  for (const item of data.platforms) {
    if (
      !text(item?.id) ||
      !/^[a-z0-9_]+$/.test(item.id) ||
      platforms.has(item.id) ||
      !text(item.displayName) ||
      typeof item.canConnect !== "boolean"
    )
      throw new Error();
    platforms.set(item.id, item);
  }
  /** @type {Account[]} */
  const accounts = [];
  for (const row of data.connected) {
    if (row?.mode === "local_sandbox") continue;
    if (
      row?.mode !== "live_oauth" ||
      row.workspaceId !== session.workspaceId ||
      !platforms.has(row.platform) ||
      !text(row.accountHandle) ||
      !text(row.connectionId) ||
      accounts.some((a) => a.connectionId === row.connectionId)
    )
      throw new Error();
    accounts.push(row);
  }
  return { platforms: [...platforms.values()], accounts, limit: data.maxConnectedChannels };
}

/** @param {Session} session @param {Platform} platform @param {Window} popup */
async function authorize(session, platform, popup) {
  const events = new AbortController();
  try {
    const data = await authorized(session, `connectors/${platform.id}/start`, {});
    if (data?.workspaceId !== session.workspaceId || !text(data.authorizeUrl)) throw Error();
    const target = new URL(data.authorizeUrl);
    if (
      target.protocol !== "https:" ||
      target.username ||
      target.password ||
      target.href.includes(session.token)
    )
      throw Error();
    if (popup.closed) return null;
    return await new Promise((resolve, reject) => {
      const signal = events.signal;
      session.signal.addEventListener("abort", () => reject(new Error()), { signal });
      window.addEventListener(
        "message",
        (event) => {
          if (
            event.source !== popup ||
            event.origin !== api ||
            event.data?.platform !== platform.id
          )
            return;
          const { type, connectionId } = event.data;
          if (type === "hookviz_oauth_connected" && text(connectionId)) resolve(connectionId);
          if (type === "hookviz_oauth_failed") reject(new Error());
          if (type === "hookviz_oauth_cancelled") resolve(null);
        },
        { signal },
      );
      let closedAt = 0;
      const check = window.setInterval(() => {
        if (!popup.closed) return;
        closedAt ||= Date.now();
        if (Date.now() - closedAt > 450) resolve(null);
      }, 250);
      const timeout = window.setTimeout(() => resolve(null), 900000);
      signal.addEventListener("abort", () => {
        window.clearInterval(check);
        window.clearTimeout(timeout);
      });
      popup.location.replace(target.href);
    });
  } finally {
    events.abort();
    if (!popup.closed) popup.close();
  }
}

/** @param {Session} session */
export function startChannels(session) {
  const grid = element("platformGrid");
  const state = element("channelState");
  const count = element("channelCount");
  const more = /** @type {HTMLDetailsElement} */ (element("other"));
  const unavailable = element("unavailable");
  const plans = element("channelPlans");
  const notice = element("connectStatus");
  const refresh = button("refresh");
  let busy = false;
  function clear() {
    grid.replaceChildren();
    plans.hidden = true;
    count.textContent = state.textContent = notice.textContent = "";
    unavailable.replaceChildren();
    more.open = false;
    more.hidden = true;
    refresh.disabled = false;
  }
  session.signal.addEventListener("abort", clear, { once: true });
  /** @param {Platform} [platform] */
  async function load(platform) {
    if (busy || session.signal.aborted) return;
    busy = true;
    refresh.disabled = true;
    notice.textContent = "";
    const buttons = grid.querySelectorAll("button");
    for (const b of buttons) b.disabled = true;
    /** @type {string|null} */
    let expected = null;
    try {
      if (platform) {
        const popup = window.open("about:blank", "_blank", "popup,width=520,height=660");
        if (!popup || popup.closed) {
          notice.textContent = "Allow pop-ups for Local Studio, then try again.";
          return;
        }
        notice.textContent = `Finish connecting ${platform.displayName} in the new window.`;
        expected = await authorize(session, platform, popup);
      }
      if (session.signal.aborted) return;
      state.textContent = "Checking channels…";
      const { platforms, accounts, limit } = await catalog(session);
      if (session.signal.aborted) return;
      clear();
      count.textContent = `${accounts.length} of ${limit} connections used. Linking a channel won’t publish anything.`;
      plans.hidden = accounts.length < limit;
      for (const item of platforms) {
        const linked = accounts.filter((a) => a.platform === item.id);
        if (!item.canConnect && !linked.length) {
          const li = document.createElement("li");
          li.textContent = item.displayName;
          unavailable.append(li);
          continue;
        }
        const row = document.createElement("div");
        row.className = "channel";
        const label = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = item.displayName;
        label.append(name);
        row.append(label);
        if (linked.length) {
          for (const account of linked) {
            const line = document.createElement("span");
            line.textContent = `Connected as ${account.accountHandle}`;
            label.append(line);
          }
        } else if (accounts.length >= limit) {
          const status = document.createElement("span");
          status.textContent = "Plan limit reached";
          label.append(status);
        } else {
          const add = document.createElement("button");
          add.textContent = "Connect";
          add.setAttribute("aria-label", `Connect ${item.displayName}`);
          add.onclick = () => void load(item);
          row.append(add);
        }
        grid.append(row);
      }
      element("unavailableCount").textContent = String(unavailable.childElementCount);
      more.hidden = !unavailable.childElementCount;
      if (!grid.childElementCount)
        state.textContent = "No channels are available to connect right now.";
      if (platform) {
        const confirmed = accounts.find(
          (a) => a.platform === platform.id && (!expected || a.connectionId === expected),
        );
        notice.textContent = confirmed
          ? `${platform.displayName} connected as ${confirmed.accountHandle}.`
          : "Connection unconfirmed. Refresh channels to check again.";
        refresh.focus({ preventScroll: true });
      }
    } catch (error) {
      if (session.signal.aborted) return;
      if (!platform || state.textContent === "Checking channels…") {
        clear();
        state.textContent = "Couldn’t load channels. Refresh to try again.";
      } else {
        if (error instanceof ApiIssue && error.status === 402) plans.hidden = false;
        notice.textContent =
          error instanceof ApiIssue && error.status === 402
            ? "Channel limit reached. Review your plan in Studio."
            : "Couldn’t connect. Check your browser and try again.";
      }
    } finally {
      if (!session.signal.aborted) {
        busy = false;
        refresh.disabled = false;
        for (const b of buttons) b.disabled = false;
      }
    }
  }
  refresh.onclick = () => void load();
  void load();
}
