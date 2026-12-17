const shellFiles = /* SHELL_FILES */ null
const shell = 'littlewithin-shell-' + (/* BUILD_VERSION */ null)
const models = 'littlewithin-models-v1'
const modelLimit = 4
const modelBytesLimit = 12 * 1024 * 1024

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(shell).then((cache) => cache.addAll(shellFiles)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key.startsWith('littlewithin-shell-') && key !== shell)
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

let modelWrites = Promise.resolve()

async function saveModel(cache, request, response) {
  try {
    const length = Number(response.headers.get('content-length'))
    if (length > modelBytesLimit) return
    const contents = await response.arrayBuffer()
    if (contents.byteLength > modelBytesLimit) return
    if (contents.byteLength < 12 || new DataView(contents).getUint32(0, true) !== 0x46546c67) return
    await cache.put(request, new Response(contents, {
      headers: { 'content-type': 'model/gltf-binary' },
    }))
    const keys = await cache.keys()
    await Promise.all(keys.slice(0, Math.max(0, keys.length - modelLimit)).map((key) => cache.delete(key)))
  } catch {
    // Storage quota and cache denial do not prevent an online model load.
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (/^\/models\/[^/]+\.glb$/.test(url.pathname) && !request.headers.has('range')) {
    const load = (async () => {
      const cache = await caches.open(models)
      const cached = await cache.match(request)
      if (cached) return { response: cached }
      const response = await fetch(request)
      return { response, cache, copy: response.ok && response.status === 200 ? response.clone() : null }
    })()
    event.respondWith(load.then(({ response }) => response))
    event.waitUntil(load.then(({ cache, copy }) => {
      if (!copy) return
      modelWrites = modelWrites.then(() => saveModel(cache, request, copy))
      return modelWrites
    }).catch(() => {}))
  } else if (request.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(navigate())
  } else if (shellFiles.includes(url.pathname)) {
    event.respondWith(serveShell(request))
  }
})
