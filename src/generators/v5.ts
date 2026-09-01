import { runtimeCrypto } from '#runtime-crypto'
import { parse } from '../parsers/parse.js'
import { unsafeStringify } from '../parsers/stringify.js'
import { isUint8Array, uint8ArrayLength } from '../utils/bytes.js'
import { sha1 } from '../utils/sha1.js'

const textEncoder = new TextEncoder()
const DNS_NAMESPACE_BYTES = Uint8Array.of(
  0x6b, 0xa7, 0xb8, 0x10, 0x9d, 0xad, 0x11, 0xd1,
  0x80, 0xb4, 0x00, 0xc0, 0x4f, 0xd4, 0x30, 0xc8
)
const URL_NAMESPACE_BYTES = Uint8Array.of(
  0x6b, 0xa7, 0xb8, 0x11, 0x9d, 0xad, 0x11, 0xd1,
  0x80, 0xb4, 0x00, 0xc0, 0x4f, 0xd4, 0x30, 0xc8
)
const OID_NAMESPACE_BYTES = Uint8Array.of(
  0x6b, 0xa7, 0xb8, 0x12, 0x9d, 0xad, 0x11, 0xd1,
  0x80, 0xb4, 0x00, 0xc0, 0x4f, 0xd4, 0x30, 0xc8
)
const X500_NAMESPACE_BYTES = Uint8Array.of(
  0x6b, 0xa7, 0xb8, 0x14, 0x9d, 0xad, 0x11, 0xd1,
  0x80, 0xb4, 0x00, 0xc0, 0x4f, 0xd4, 0x30, 0xc8
)

/**
 * Generate UUID v5 (SHA-1 namespace)
 *
 * Generates a version 5 UUID using SHA-1 hashing of a namespace UUID and a name.
 * Same namespace + name combination will always produce the same UUID (deterministic).
 *
 * This is useful for:
 * - Stable identifiers derived from namespaced input
 * - Idempotent operations
 * - Reproducible UUIDs from known inputs
 *
 * UUID v5 is deterministic and uses SHA-1 as required by RFC 9562. Do not use
 * it for authentication, secrets, password hashing, integrity checks, or
 * collision-resistant content addressing.
 *
 * **Note**: This is an async function because it uses Web Crypto API's SHA-1.
 * For synchronous generation, use {@link uuidv5Sync}.
 *
 * @param name - Name string to hash
 * @param namespace - Namespace UUID string or exactly 16 bytes. Use predefined constants like NAMESPACE_DNS, NAMESPACE_URL
 * @returns Promise<UUID v5 string>
 *
 * @example
 * ```ts
 * import { uuidv5, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
 *
 * const id = await uuidv5('example.com', NAMESPACE_DNS)
 * // 'cfbff0d1-9375-5685-968c-48ce8b15ae17'
 *
 * // Same input always produces same output
 * const id2 = await uuidv5('example.com', NAMESPACE_DNS)
 * console.log(id === id2) // true
 *
 * // Different input produces different output
 * const id3 = await uuidv5('different.com', NAMESPACE_DNS)
 * console.log(id !== id3) // true
 * ```
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-5.5|RFC 9562 Section 5.5}
 */
export async function uuidv5(
  name: string,
  namespace: string | Uint8Array
): Promise<string> {
  const combined = encodeHashInput(name, namespace)

  // Hash using SHA-1 via Web Crypto API
  const hashBuffer = await runtimeCrypto.subtle.digest('SHA-1', combined)
  const hashBytes = new Uint8Array(hashBuffer)

  // Set version (5) in bits 48-51 (byte 6, upper nibble)
  hashBytes[6] = (hashBytes[6]! & 0x0f) | 0x50 // 0101 0000 = version 5

  // Set variant (10) in bits 64-65 (byte 8, upper 2 bits)
  hashBytes[8] = (hashBytes[8]! & 0x3f) | 0x80 // 10xx xxxx = RFC 4122 variant

  return unsafeStringify(hashBytes)
}

/**
 * Generate UUID v5 synchronously
 *
 * Portable synchronous version of {@link uuidv5}. It uses the SHA-1 algorithm
 * required by UUID v5 and works in Node.js, browsers, and other JavaScript
 * runtimes.
 *
 * @param name - Name string to hash
 * @param namespace - Namespace UUID string or exactly 16 bytes
 * @returns UUID v5 string
 *
 * @example
 * ```ts
 * import { uuidv5Sync, NAMESPACE_URL } from '@lpm.dev/neo.uuid'
 *
 * const id = uuidv5Sync('https://example.com', NAMESPACE_URL)
 * // Same UUID as async version, but synchronous
 * ```
 *
 * @see {@link uuidv5} for the asynchronous Web Crypto version
 */
export function uuidv5Sync(
  name: string,
  namespace: string | Uint8Array
): string {
  const digest = sha1(encodeHashInput(name, namespace))
  digest[6] = (digest[6]! & 0x0f) | 0x50
  digest[8] = (digest[8]! & 0x3f) | 0x80

  return unsafeStringify(digest)
}

function getNamespaceBytes(namespace: string | Uint8Array): Uint8Array {
  let bytes: unknown = namespace

  if (typeof namespace === 'string') {
    // These four namespaces cover the common API path. Reuse immutable
    // internal byte arrays instead of validating, slicing, and parsing their
    // well-known string values on every call. Other namespace strings retain
    // the same strict parsing behavior.
    switch (namespace) {
      case '6ba7b810-9dad-11d1-80b4-00c04fd430c8':
        return DNS_NAMESPACE_BYTES
      case '6ba7b811-9dad-11d1-80b4-00c04fd430c8':
        return URL_NAMESPACE_BYTES
      case '6ba7b812-9dad-11d1-80b4-00c04fd430c8':
        return OID_NAMESPACE_BYTES
      case '6ba7b814-9dad-11d1-80b4-00c04fd430c8':
        return X500_NAMESPACE_BYTES
      default:
        bytes = parse(namespace)
    }
  }

  if (!isUint8Array(bytes)) {
    throw new TypeError('UUID v5 namespace must be a UUID string or Uint8Array')
  }

  const byteLength = uint8ArrayLength(bytes)
  if (byteLength !== 16) {
    throw new RangeError(
      `UUID v5 namespace must be exactly 16 bytes, got ${byteLength}`
    )
  }

  return bytes
}

function encodeHashInput(
  name: string,
  namespace: string | Uint8Array
): Uint8Array<ArrayBuffer> {
  if (typeof name !== 'string') {
    throw new TypeError('UUID v5 name must be a string')
  }

  const namespaceBytes = getNamespaceBytes(namespace)
  const nameBytes = textEncoder.encode(name)
  const combined = new Uint8Array(16 + nameBytes.length)
  combined.set(namespaceBytes)
  combined.set(nameBytes, 16)
  return combined
}
