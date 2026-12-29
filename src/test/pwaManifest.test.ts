import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const manifest = JSON.parse(
  readFileSync("public/manifest.json", "utf8"),
) as {
  id: string;
  start_url: string;
  scope: string;
  display: string;
  icons: Array<{ src: string; sizes: string; type: string }>;
  shortcuts: Array<{ name: string; url: string }>;
};

const worker = readFileSync("public/sw.js", "utf8");

describe("Betwise PWA install contract", () => {
  it("has a stable app identity and standalone scope", () => {
    expect(manifest.id).toBe("/");
    expect(manifest.start_url).toBe("/");
    expect(manifest.scope).toBe("/");
    expect(manifest.display).toBe("standalone");
  });

  it("provides 192px and 512px PNG install icons", () => {
    expect(manifest.icons).toContainEqual(expect.objectContaining({
      src: "/logo-192.png",
      sizes: "192x192",
      type: "image/png",
    }));
    expect(manifest.icons).toContainEqual(expect.objectContaining({
      src: "/logo-512.png",
      sizes: "512x512",
      type: "image/png",
    }));
  });

  it("exposes only football-intelligence shortcuts", () => {
    expect(manifest.shortcuts.map((item) => item.url)).toEqual(["/", "/sports", "/intelligence"]);
    expect(manifest.shortcuts.some((item) => /wallet|casino|crash|bet/i.test(item.url))).toBe(false);
  });
});

describe("Betwise service-worker cache boundary", () => {
  it("precaches the app shell, install metadata and offline fallback", () => {
    expect(worker).toContain('"/index.html"');
    expect(worker).toContain('"/offline.html"');
    expect(worker).toContain('"/manifest.json"');
  });

  it("keeps credential-bearing, auth-callback and API requests network-only", () => {
    expect(worker).toContain("SENSITIVE_QUERY_KEYS");
    expect(worker).toContain("AUTH_CALLBACK_PATHS");
    expect(worker).toContain("API_PATHS");
    expect(worker).toContain("request.headers.has(\"authorization\")");
    expect(worker).toContain("if (hasSensitiveQuery || hasAuthorization || isAuthCallback || isApiPath)");
    expect(worker).toContain("event.respondWith(fetch(request))");
  });

  it("does not cache navigation URLs or their query strings", () => {
    const navigationHandler = worker
      .split('if (request.mode === "navigate")')[1]
      ?.split("const isPublicStatic")[0] ?? "";
    expect(navigationHandler).toContain("fetch(request).catch");
    expect(navigationHandler).toContain('caches.match("/index.html")');
    expect(navigationHandler).not.toContain("cache.put(request");
  });

  it("only removes caches owned by this app", () => {
    expect(worker).toContain('key.startsWith(CACHE_PREFIX)');
    expect(worker).toContain('const CACHE_PREFIX = "betwise-"');
  });
});
