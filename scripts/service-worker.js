const shellFiles = /* SHELL_FILES */ null
const shell = 'littlewithin-shell-' + (/* BUILD_VERSION */ null)
const weekImages = 'littlewithin-weeks-v1'
// Four views per week; keep roughly the last dozen weeks a visitor opened.
const weekImageLimit = 48

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(shell).then((cache) => cache.addAll(shellFiles)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => (key.startsWith('littlewithin-shell-') && key !== shell)
      || key === 'littlewithin-models-v1')
      .map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

async function serveShell(request) {
  const cache = await caches.open(shell)
  // The shell is a fixed set of public same-origin files. Static hosts can
  // emit Vary: Origin even though the body never changes between request modes.
  return (await cache.match(request, { ignoreVary: true })) || fetch(request)
}

async function navigate() {
  const cache = await caches.open(shell)
  // Serve the matching release of the shell while this worker controls the page.
  return (await cache.match('/index.html')) || fetch('/')
}

let weekImageWrites = Promise.resolve()

async function saveWeekImage(cache, request, response) {
  try {
    if (!response.headers.get('content-type')?.startsWith('image/')) return
    await cache.put(request, response)
    const keys = await cache.keys()
    await Promise.all(keys.slice(0, Math.max(0, keys.length - weekImageLimit)).map((key) => cache.delete(key)))
  } catch {
    // Storage quota and cache denial do not prevent an online image load.
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (/^\/weeks\/week-\d{2}-[a-z]+\.webp$/.test(url.pathname)) {
    const load = (async () => {
      const cache = await caches.open(weekImages)
      const cached = await cache.match(request)
      if (cached) return { response: cached }
      const response = await fetch(request)
      return { response, cache, copy: response.ok && response.status === 200 ? response.clone() : null }
    })()
    event.respondWith(load.then(({ response }) => response))
    event.waitUntil(load.then(({ cache, copy }) => {
      if (!copy) return
      weekImageWrites = weekImageWrites.then(() => saveWeekImage(cache, request, copy))
      return weekImageWrites
    }).catch(() => {}))
  } else if (request.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(navigate())
  } else if (shellFiles.includes(url.pathname)) {
    event.respondWith(serveShell(request))
  }
})
