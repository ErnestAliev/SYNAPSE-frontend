// Public deployment checks. Uses guest requests only.
import assert from 'node:assert/strict'
const host = process.argv[2] || 'www.synapse12.com'
assert.ok(['www.synapse12.com','synapse12-frontend-58nn.onrender.com'].includes(host))
const site = 'https://' + host
const api = 'https://synapse-backend-fpty.onrender.com/api'
const get = async (url, status = 200) => {
  const r = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
    headers: url.startsWith(api) ? { Origin: site } : {},
  })
  assert.equal(r.status, status, url)
  return r
}
const home = await (await get(site + '/')).text()
const js = home.match(/src="(\/assets\/index-[^"]+\.js)"/)?.[1]
assert.ok(js)
assert.ok((await (await get(site + js)).text()).includes(api))
for (const path of ['/auth', '/projects', '/canvas/check', '/projects/check/canvas', '/entities/check']) {
  assert.equal(await (await get(site + path)).text(), home)
}
const auth = await get(api + '/auth/config')
assert.equal(auth.headers.get('access-control-allow-origin'), site)
assert.equal(auth.headers.get('access-control-allow-credentials'), 'true')
assert.ok((await auth.json()).googleClientId)
await get(api + '/auth/me', 401)
console.log(host, js, 'OK')
