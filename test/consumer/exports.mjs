import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const esm = await import('../../dist/index.js')
const cjs = require('../../dist/index.cjs')
const expected = 'cfbff0d1-9375-5685-968c-48ce8b15ae17'
const packageJson = JSON.parse(
  await readFile(new URL('../../package.json', import.meta.url), 'utf8')
)
const browserBundle = await readFile(
  new URL('../../dist/index.browser.js', import.meta.url),
  'utf8'
)

assert.equal(packageJson.exports['.'].browser, './dist/index.browser.js')
assert.equal(packageJson.browser, './dist/index.browser.js')
assert.ok(packageJson.files.includes('.lpm/skills'))
assert.ok(!packageJson.files.includes('.lpm'))
assert.doesNotMatch(
  browserBundle,
  /node:crypto|from ['"]crypto['"]|require\(['"]crypto['"]\)/
)

assert.equal(esm.uuidv5Sync('example.com', esm.NAMESPACE_DNS), expected)
assert.equal(cjs.uuidv5Sync('example.com', cjs.NAMESPACE_DNS), expected)
assert.throws(
  () => esm.uuidv5Sync('test', 'not-a-uuid'),
  { message: 'Invalid UUID' }
)
assert.throws(
  () => cjs.uuidv5Sync('test', 'not-a-uuid'),
  { message: 'Invalid UUID' }
)

for (const api of [esm, cjs]) {
  assert.equal(api.validate(api.uuidv4()), true)
  assert.equal(
    await api.uuidv5('example.com', api.NAMESPACE_DNS),
    expected
  )
  assert.equal(api.validate(api.NIL), true)
  assert.equal(api.validate(api.MAX), true)
  assert.equal(api.version(api.NIL), 0)
  assert.equal(api.version(api.MAX), 15)
  assert.deepEqual(api.parse(api.NIL), new Uint8Array(16))

  assert.throws(
    () => api.uuidv5Sync('test', new Uint8Array(15)),
    /namespace must be exactly 16 bytes/
  )
  await assert.rejects(
    api.uuidv5('test', new Uint8Array(17)),
    /namespace must be exactly 16 bytes/
  )

  const isolated = api.createUuidV7Generator()
  assert.equal(typeof isolated, 'function')

  const later = api.uuidv7({
    timestamp: 2000,
    randomBytes: new Uint8Array(10),
  })
  const rollback = api.uuidv7({
    timestamp: 1000,
    randomBytes: Uint8Array.from({ length: 10 }, () => 0xff),
  })

  assert.ok(later < rollback)
  assert.equal(
    Number.parseInt(rollback.replaceAll('-', '').slice(0, 12), 16),
    2000
  )

  const futureTimestamp = Date.now() + 60_000
  api.uuidv7({
    timestamp: futureTimestamp,
    randomBytes: new Uint8Array(10),
  })
  const productionTimestamp = Number.parseInt(
    api.uuidv7().replaceAll('-', '').slice(0, 12),
    16
  )
  assert.ok(productionTimestamp < futureTimestamp)
}

if (globalThis.crypto === undefined) {
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto })
}

const browser = await import('../../dist/index.browser.js')
assert.equal(browser.validate(browser.uuidv4()), true)
assert.equal(
  await browser.uuidv5('example.com', browser.NAMESPACE_DNS),
  expected
)

console.log('Node ESM/CJS and browser export smoke tests passed')
