/**
 * Makes sure that the newest version of the app is on the screen.
 * The service worker (src/sw.js) already asks the network for the page every time. This part looks after pages that stay open for a long time, and after browsers without a service worker.
 */
const HOME = new URL('./', location.href.split('#')[0]).href, DONE = 'csm5e:renewed';
/** A page that just opened, or just came back into view, loads again only when the answer arrives in this time. Later, it waits until the person goes to another page of the app. */
const SOON = 8_000, EVERY = 15 * 60_000;

/** The names of the program and its styles. They contain a fingerprint, so a new version has other names. */
const names = (head: string) => (head.match(/assets\/[\w.-]+/g) ?? []).sort().join();
const own = names(document.head.innerHTML);
/** Whether the person is in the middle of something that a new page would close. */
const busy = () => !!document.querySelector('dialog[open], .explain, .rollbox, input:focus, textarea:focus');

export function stayFresh(): void {
  let waiting = '', last = 0;
  // Each version loads the page only once, and at most once in a minute. So a page can never load again and again, even if the server gives different answers for a while.
  const renew = () => {
    if (!waiting) return;
    try {
      const [at, ...tried] = (sessionStorage.getItem(DONE) ?? '0').split('|');
      if (tried.includes(waiting) || Date.now() - Number(at) < 60_000) return;
      sessionStorage.setItem(DONE, [Date.now(), ...tried, waiting].join('|')); location.reload();
    } catch { /* Without this memory it is safer to keep the page as it is. */ }
  };
  const check = async (mayLoad: boolean) => {
    const asked = Date.now(); if (!navigator.onLine || asked - last < 20_000) return;
    last = asked;
    try { const answer = await fetch(HOME, { cache: 'no-cache' }), found = answer.ok ? names((await answer.text()).split('</head>')[0]) : ''; waiting = found === own ? '' : found; } catch { return; }
    if (mayLoad && Date.now() - asked < SOON && !busy()) renew();
  };
  void check(true);
  // Everything is saved while a person works, so a change of page is a good moment for the newest version.
  window.addEventListener('hashchange', renew);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void check(true); });
  setInterval(() => { if (!document.hidden) void check(false); }, EVERY);
  // A part of an old version that is no longer on the server cannot load. The newest version has all its parts.
  window.addEventListener('vite:preloadError', () => { waiting ||= 'part'; renew(); });

  const worker = navigator.serviceWorker as ServiceWorkerContainer | undefined; if (!worker) return;
  const keep = () => { setTimeout(() => worker.controller?.postMessage('keep'), 1500); };
  worker.addEventListener('controllerchange', keep);
  void worker.register('./sw.js', { updateViaCache: 'none' }).then(() => worker.ready).then(keep).catch(() => {});
}
