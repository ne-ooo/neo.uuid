import { parse } from '../parsers/parse.js'
import { stringify } from '../parsers/stringify.js'

/**
 * Generate UUID v5 (SHA-1 namespace)
 *
 * Generates a version 5 UUID using SHA-1 hashing of a namespace UUID and a name.
 * Same namespace + name combination will always produce the same UUID (deterministic).
 *
 * This is useful for:
 * - Content-addressed identifiers
 * - Idempotent operations
 * - Reproducible UUIDs from known inputs
 *
 * **Note**: This is an async function because it uses Web Crypto API's SHA-1.
 * For synchronous generation in Node.js, use {@link uuidv5Sync}.
 *
 * @param name - Name string to hash
 * @param namespace - Namespace UUID (string or bytes). Use predefined constants like NAMESPACE_DNS, NAMESPACE_URL
 * @returns Promise<UUID v5 string>
 *
 * @example
 * ```ts
 * import { uuidv5, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
 *
 * const id = await uuidv5('example.com', NAMESPACE_DNS)
 * // '9073926b-929f-51c2-9e9b-9f6d8c3f7e15'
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
  // Convert namespace to bytes if it's a string
  const namespaceBytes =
    typeof namespace === 'string' ? parse(namespace) : namespace

  // Convert name to UTF-8 bytes
  const nameBytes = new TextEncoder().encode(name)

  // Combine namespace + name
  const combined = new Uint8Array(namespaceBytes.length + nameBytes.length)
  combined.set(namespaceBytes, 0)
  combined.set(nameBytes, namespaceBytes.length)

  // Hash using SHA-1 via Web Crypto API
  const hashBuffer = await crypto.subtle.digest('SHA-1', combined)
  const hashBytes = new Uint8Array(hashBuffer)

  // Take first 16 bytes of the 20-byte SHA-1 hash
  const uuidBytes = hashBytes.slice(0, 16)

  // Set version (5) in bits 48-51 (byte 6, upper nibble)
  uuidBytes[6] = (uuidBytes[6]! & 0x0f) | 0x50 // 0101 0000 = version 5

  // Set variant (10) in bits 64-65 (byte 8, upper 2 bits)
  uuidBytes[8] = (uuidBytes[8]! & 0x3f) | 0x80 // 10xx xxxx = RFC 4122 variant

  return stringify(uuidBytes)
}

/**
 * Generate UUID v5 synchronously (Node.js only)
 *
 * Synchronous version of {@link uuidv5} using Node.js crypto module.
 * Only works in Node.js environment, not in browsers.
 *
 * @param name - Name string to hash
 * @param namespace - Namespace UUID (string or bytes)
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
 * @see {@link uuidv5} for async version (works in browsers)
 */
export function uuidv5Sync(
  name: string,
  namespace: string | Uint8Array
): string {
  // Import Node.js crypto module dynamically
  // This will fail in browsers, which is expected
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const crypto = require('crypto')

    // Convert namespace to bytes if it's a string
    const namespaceBytes =
      typeof namespace === 'string' ? parse(namespace) : namespace

    // Convert name to UTF-8 bytes
    const nameBytes = new TextEncoder().encode(name)

    // Combine namespace + name
    const combined = Buffer.concat([
      Buffer.from(namespaceBytes),
      Buffer.from(nameBytes),
    ])

    // Hash using SHA-1
    const hash = crypto.createHash('sha1').update(combined).digest()
    const hashBytes = new Uint8Array(hash)

    // Take first 16 bytes
    const uuidBytes = hashBytes.slice(0, 16)

    // Set version (5) and variant (10)
    uuidBytes[6] = (uuidBytes[6]! & 0x0f) | 0x50
    uuidBytes[8] = (uuidBytes[8]! & 0x3f) | 0x80

    return stringify(uuidBytes)
  } catch (error) {
    throw new Error(
      'uuidv5Sync requires Node.js crypto module. Use uuidv5() in browsers.'
    )
  }
}
