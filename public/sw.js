/**
 * Service worker. Pages: try the network, fall back to the saved copy. Build files have a hash
 * in their name and never change, so the saved copy is used first. API calls are not touched.
 */
const PAGES = "pages-v1";
const ASSETS = "assets-v1";
const OFFLINE_PAGES = ["/zu/offline", "/en/offline"];
const MAX_PAGES = 40;
const MAX_ASSETS = 120;

/** Caches list entries oldest first, so this drops the oldest ones. */
async function trim(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, -maxEntries).map((key) => cache.delete(key)));
}

/** Saves a page together with the scripts, styles and fonts it needs. */
async function savePage(path) {
  const response = await fetch(path);
  if (!response.ok || response.redirected) return;
  const html = await response.clone().text();
  const assetPaths = new Set(html.match(/\/_next\/static\/[\w\-./~%]+/g));

  const [pages, assets] = await Promise.all([caches.open(PAGES), caches.open(ASSETS)]);
  await pages.put(path, response);
  await Promise.allSettled(
    [...assetPaths].map(async (asset) => (await assets.match(asset)) ?? assets.add(asset)),
  );
  await Promise.all([trim(PAGES, MAX_PAGES), trim(ASSETS, MAX_ASSETS)]);
}

async function loadPage(request) {
  try {
    return await fetch(request);
  } catch {
    const { pathname } = new URL(request.url);
    const candidates = pathname === "/" ? ["/zu", "/en"] : [pathname];
    const offlinePage = pathname.startsWith("/en") ? "/en/offline" : "/zu/offline";
    for (const path of [...candidates, offlinePage]) {
      const saved = await caches.match(path);
      if (saved) return saved;
    }
    return Response.error();
  }
}

async function loadAsset(request) {
  const saved = await caches.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await (await caches.open(ASSETS)).put(request, response.clone());
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(Promise.all(OFFLINE_PAGES.map(savePage)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SAVE_PAGE") event.waitUntil(savePage(event.data.path));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(loadPage(request));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(loadAsset(request));
});
