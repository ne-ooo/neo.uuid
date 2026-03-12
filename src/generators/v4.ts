/**
 * Generate UUID v4 (random)
 *
 * Uses native crypto.randomUUID() for maximum performance and security.
 * Generates a version 4 UUID with 122 bits of randomness.
 *
 * Requires Node.js 18+ or modern browsers with Web Crypto API support.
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
  // Use native crypto.randomUUID() for best performance
  // Available in Node.js 18+ and modern browsers
  return crypto.randomUUID()
}
