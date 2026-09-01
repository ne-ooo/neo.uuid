import { isUint8Array, uint8ArrayLength } from '../utils/bytes.js'

/**
 * Pre-computed lookup table for byte to hex conversion
 * Initialized once at module load for optimal performance
 */
const byteToHex: string[] = []
for (let i = 0; i < 256; ++i) {
  byteToHex.push((i + 0x100).toString(16).slice(1))
}

/**
 * Convert Uint8Array to UUID string
 *
 * Converts a 16-byte Uint8Array to a standard UUID string format
 * (lowercase, hyphenated: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
 *
 * Uses a pre-computed lookup table for optimal performance.
 *
 * @param bytes - 16-byte Uint8Array representing the UUID
 * @returns UUID string (lowercase with hyphens)
 * @throws Error if bytes length is not exactly 16
 *
 * @example
 * ```ts
 * const bytes = new Uint8Array([
 *   85, 14, 132, 0, 226, 155, 65, 212,
 *   167, 22, 68, 102, 85, 68, 0, 0
 * ])
 * stringify(bytes)
 * // '550e8400-e29b-41d4-a716-446655440000'
 * ```
 *
 * @see {@link parse} for the inverse operation
 */
export function stringify(bytes: Uint8Array): string {
  if (!isUint8Array(bytes)) {
    throw new TypeError('UUID bytes must be a Uint8Array')
  }

  const byteLength = uint8ArrayLength(bytes)
  if (byteLength !== 16) {
    throw new Error(`UUID must be exactly 16 bytes, got ${byteLength}`)
  }

  return unsafeStringify(bytes)
}

/**
 * Format the first 16 bytes without validating their length.
 *
 * Internal generators use fixed-size buffers and SHA-1 digests whose sizes
 * are guaranteed by construction. Keeping this separate preserves strict
 * validation for the public stringify() API without taxing generation paths.
 *
 * @internal
 */
export function unsafeStringify(bytes: Uint8Array): string {
  // Use lookup table for fast byte-to-hex conversion
  // Manual string concatenation is faster than template literals or array join
  return (
    byteToHex[bytes[0]!]! +
    byteToHex[bytes[1]!]! +
    byteToHex[bytes[2]!]! +
    byteToHex[bytes[3]!]! +
    '-' +
    byteToHex[bytes[4]!]! +
    byteToHex[bytes[5]!]! +
    '-' +
    byteToHex[bytes[6]!]! +
    byteToHex[bytes[7]!]! +
    '-' +
    byteToHex[bytes[8]!]! +
    byteToHex[bytes[9]!]! +
    '-' +
    byteToHex[bytes[10]!]! +
    byteToHex[bytes[11]!]! +
    byteToHex[bytes[12]!]! +
    byteToHex[bytes[13]!]! +
    byteToHex[bytes[14]!]! +
    byteToHex[bytes[15]!]!
  )
}
