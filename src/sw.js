/**
 * The service worker. It keeps a copy of the app in the browser, so that the app also works without an internet connection.
 * The newest version always comes first: the page itself is asked from the network every time, and the copy is only for times without a connection.
 * "self.__WB_MANIFEST" becomes the list of all files of this version when the app is built.
 */
const FILES = self.__WB_MANIFEST, HOME = new URL('./', self.location).href, PAGE = 'index.html';
/** The page names the other files of its version, so its fingerprint stands for the complete version. Other pages on the same address have other names for their copies. */
const STORE = `sheets ${HOME} ${FILES.find((f) => f.url === PAGE).revision}`;
const known = new Set(FILES.filter((f) => f.url !== PAGE).map((f) => HOME + f.url));
/** After this time without an answer, the copy opens. */
const PATIENCE = 5000;

// A new version takes over at once. It does not wait until every tab with the old version is closed.
self.addEventListener('install', () => { void self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

/** Asks the network for the page. "no-cache" means that the browser may not use an older answer without asking. */
async function newest(request) {
  const answer = await fetch(request, { cache: 'no-cache' });
  if (!answer.ok && answer.type !== 'opaqueredirect') throw new Error(`The page did not load: ${answer.status}`);
  return answer;
}
/** The page of the newest complete copy. The page is stored last, so a copy without a page is not complete. */
async function stored() {
  for (const name of [STORE, ...(await caches.keys()).reverse()]) { const copy = await caches.match(HOME, { cacheName: name }); if (copy) return copy; }
  return undefined;
}
async function page(request) {
  const fresh = newest(request), late = new Promise((done) => { setTimeout(done, PATIENCE); }).then(stored);
  try { return (await Promise.race([fresh, late])) ?? (await fresh); } catch { return (await stored()) ?? Response.error(); }
}
/** A file with a fingerprint in its name never changes, so the copy is always right. */
async function file(request, address) {
  const store = await caches.open(STORE), copy = await store.match(address);
  if (copy) return copy;
  let answer; try { answer = await fetch(request); } catch { /* There is no connection. */ }
  if (answer?.status === 200) { await store.put(address, answer.clone()); return answer; }
  return (await caches.match(address)) ?? answer ?? Response.error();
}
self.addEventListener('fetch', (e) => {
  const { request } = e, address = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') { if (address === HOME || address === HOME + PAGE) e.respondWith(page(request)); return; }
  if (address.startsWith(`${HOME}assets/`) || known.has(address)) e.respondWith(file(request, address));
});

/** Copies every file of this version, then the page, and then removes the copies of the versions before it. The other editions of the app have folders below this address, and their copies stay. The page asks for this when it has finished loading. */
async function keep() {
  const store = await caches.open(STORE);
  const one = async (f) => {
    const address = HOME + f.url; if (await store.match(address)) return;
    const old = f.revision === null && (await caches.match(address)), answer = old || (await fetch(address, { cache: f.revision === null ? 'default' : 'no-cache' }));
    if (!answer.ok) throw new Error(`${f.url} did not load.`);
    await store.put(address, answer);
  };
  // Four at a time, so that the person can use the app while the files load.
  const line = FILES.filter((f) => f.url !== PAGE).values(); await Promise.all([0, 1, 2, 3].map(async () => { for (const f of line) await one(f); }));
  if (!(await store.match(HOME))) {
    const answer = await newest(HOME), text = await answer.clone().text();
    // The server can already have a newer page. That one belongs to the next service worker.
    if ((text.match(/assets\/[\w.-]+/g) ?? []).some((a) => !known.has(HOME + a))) return;
    await store.put(HOME, answer);
  }
  const names = await caches.keys(); for (const name of names.slice(0, names.indexOf(STORE))) if (name.startsWith(`sheets ${HOME} `)) await caches.delete(name);
}
let work;
self.addEventListener('message', (e) => { if (e.data === 'keep') e.waitUntil(work ??= keep().finally(() => { work = undefined; })); });
