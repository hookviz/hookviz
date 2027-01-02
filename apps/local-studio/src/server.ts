import { readFileSync } from "node:fs";
import { type IncomingMessage, type ServerResponse, createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { studioHtml } from "./studio.js";
import { styles } from "./styles.js";

// Serve the same browser modules under tsx and from the compiled public package.
const assets = new Map(
  ["studio-client", "preview", "channels", "cloud"].map((name) => [
    `/${name}.js`,
    readFileSync(new URL(`./${name}.js`, import.meta.url), "utf8"),
  ]),
);

function serviceOrigin(value: string) {
  const url = new URL(value);
  if (
    url.username ||
    url.password ||
    (url.protocol !== "https:" &&
      !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))
  )
    throw Error("Use HTTPS or a local development address for Hookviz.");
  return url.origin;
}

export function buildLocalOpenStudioHtml(cloudApiUrl: string, cloudWebUrl: string) {
  return studioHtml(serviceOrigin(cloudApiUrl), serviceOrigin(cloudWebUrl));
}

export function createLocalOpenStudioServer(options?: {
  readonly cloudApiUrl?: string;
  readonly cloudWebUrl?: string;
}) {
  const cloudApiUrl =
    options?.cloudApiUrl ?? process.env.HOOKVIZ_CLOUD_API_URL ?? "http://localhost:4000";
  const cloudWebUrl =
    options?.cloudWebUrl ?? process.env.HOOKVIZ_CLOUD_WEB_URL ?? "http://localhost:3000";

  const api = serviceOrigin(cloudApiUrl);
  const html = buildLocalOpenStudioHtml(api, cloudWebUrl);
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      `default-src 'none'; script-src 'self'; style-src 'self'; media-src blob:; connect-src ${api}; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
    );
    const path = req.url?.split("?")[0] ?? "/";
    if (path === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          ok: true,
          edition: "hookviz-local-starter",
          cloudApiUrl: api,
          mandatoryCloudAuth: true,
        }),
      );
      return;
    }

    if (path === "/studio.css") {
      res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
      res.end(styles);
    } else if (assets.has(path)) {
      res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" });
      res.end(assets.get(path));
    } else if (path === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    } else {
      res.writeHead(404);
      res.end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3100);
  const srv = createLocalOpenStudioServer();
  srv.listen(port, () => {
    console.log(`[hookviz] Local Studio running on http://localhost:${port}`);
  });
}
