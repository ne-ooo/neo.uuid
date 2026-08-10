import { runtimeCrypto } from '#runtime-crypto'

/**
 * Generate UUID v4 (random)
 *
 * Uses the randomUUID() function from the runtime Web Crypto implementation.
 * Generates a version 4 UUID with 122 bits of randomness.
 *
 * Requires Node.js 18+ or a browser that provides crypto.randomUUID().
 *
 * @returns UUID v4 string (lowercase, hyphenated format)
 *
 * @example
 * ```ts
 * const id = uuidv4()
 * // '550e8400-e29b-41d4-a716-446655440000'
 * ```
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-5.4|RFC 9562 Section 5.4}
 */
export function uuidv4(): string {
  return runtimeCrypto.randomUUID()
}
