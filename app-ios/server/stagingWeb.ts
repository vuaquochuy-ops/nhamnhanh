import { createReadStream, existsSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ico": "image/x-icon",
};
export function stagingWeb(req: IncomingMessage, res: ServerResponse) {
  if (process.env.APP_ENV !== "staging" || !process.env.STAGING_WEB_ROOT)
    return false;
  if (!["GET", "HEAD"].includes(req.method ?? "")) {
    res.writeHead(405);
    res.end();
    return true;
  }
  const root = resolve(process.env.STAGING_WEB_ROOT);
  let path: string;
  try {
    path = resolve(
      root,
      "." +
        decodeURIComponent(
          new URL(req.url ?? "/", "http://localhost").pathname,
        ),
    );
  } catch {
    res.writeHead(400);
    res.end();
    return true;
  }
  if (path !== root && !path.startsWith(root + sep)) {
    res.writeHead(403);
    res.end();
    return true;
  }
  if (!existsSync(path) || !statSync(path).isFile()) {
    if (extname(path)) {
      res.writeHead(404);
      res.end();
      return true;
    }
    path = resolve(root, "index.html");
  }
  if (!existsSync(path)) {
    res.writeHead(503);
    res.end("Staging web build missing");
    return true;
  }
  res.writeHead(200, {
    "Content-Type": mime[extname(path)] ?? "application/octet-stream",
    "Cache-Control":
      [".html",".webmanifest"].includes(extname(path))||path.endsWith("homescreen-sw.js") ? "no-store" : "public, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (req.method === "HEAD") res.end();
  else createReadStream(path).pipe(res);
  return true;
}
