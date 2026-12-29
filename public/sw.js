const CACHE_NAME = "betwise-v4";
const CACHE_PREFIX = "betwise-";
const PRECACHE_URLS = [
  "/index.html",
  "/offline.html",
  "/manifest.json",
  "/betwise-mark.svg",
  "/logo-192.png",
  "/logo-512.png",
];
const SENSITIVE_QUERY_KEYS = ["code", "token", "token_hash", "access_token", "refresh_token", "state", "otp"];
const AUTH_CALLBACK_PATHS = [/^\/\.lovable\/oauth(?:\/|$)/, /^\/auth\/callback(?:\/|$)/];
const API_PATHS = [/^\/api(?:\/|$)/, /^\/rest\/v1(?:\/|$)/, /^\/auth\/v1(?:\/|$)/, /^\/functions\/v1(?:\/|$)/];
const HASHED_ASSET_PATH = /^\/assets\/.+-[A-Za-z0-9_-]{8,}\.(?:js|css|svg|png|webp|woff2?)$/;
const PUBLIC_STATIC_PATHS = new Set(PRECACHE_URLS);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellResponse = await fetch("/index.html", { cache: "no-cache" });
    if (!shellResponse.ok) throw new Error("Betwise app shell could not be precached.");

    await cache.put("/index.html", shellResponse.clone());
    const html = await shellResponse.text();
    const entryAssets = Array.from(
      html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g),
      (match) => match[1],
    );
    await cache.addAll([...PRECACHE_URLS.filter((url) => url !== "/index.html"), ...entryAssets]);
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheKeys = await caches.keys();
    await Promise.all(
      cacheKeys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const hasSensitiveQuery = SENSITIVE_QUERY_KEYS.some((key) => url.searchParams.has(key));
  const hasAuthorization = request.headers.has("authorization");
  const isAuthCallback = AUTH_CALLBACK_PATHS.some((pattern) => pattern.test(url.pathname));
  const isApiPath = API_PATHS.some((pattern) => pattern.test(url.pathname));

  // OAuth callbacks, credentials and all API requests are never cached.
  if (hasSensitiveQuery || hasAuthorization || isAuthCallback || isApiPath) {
    event.respondWith(fetch(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const shell = await caches.match("/index.html");
        if (shell) return shell;
        const offlinePage = await caches.match("/offline.html");
        if (offlinePage) return offlinePage;
        return new Response("Betwise is offline. Reconnect and try again.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }),
    );
    return;
  }

  const isPublicStatic = PUBLIC_STATIC_PATHS.has(url.pathname);
  const isHashedAsset = HASHED_ASSET_PATH.test(url.pathname);
  if (isPublicStatic || isHashedAsset) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;

      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    })());
    return;
  }

  // Dynamic data, user records, feeds and unrecognised requests are network-only.
  event.respondWith(fetch(request));
});
