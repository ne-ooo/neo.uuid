import { validate } from '../validators/validate.js'

/**
 * Parse UUID string to Uint8Array (16 bytes)
 *
 * Converts a standard UUID string format to its binary representation
 * as a 16-byte Uint8Array.
 *
 * @param uuid - UUID string (with or without hyphens)
 * @returns 16-byte Uint8Array representing the UUID
 * @throws Error if invalid UUID format
 *
 * @example
 * ```ts
 * const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
 * // Uint8Array(16) [85, 14, 132, 0, 226, 155, 65, 212, 167, 22, 68, 102, 85, 68, 0, 0]
 *
 * // Can also accept without hyphens
 * const bytes2 = parse('550e8400e29b41d4a716446655440000')
 * // Same result
 * ```
 *
 * @see {@link stringify} for the inverse operation
 */
export function parse(uuid: string): Uint8Array {
  // Validate UUID format first
  if (!validate(uuid)) {
    throw new Error(`Invalid UUID: ${uuid}`)
  }

  // Parse larger chunks and use bitwise operations (optimized for performance)
  // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  //              0       9    14   19   24
  let v: number

  return Uint8Array.of(
    // Parse first 8 hex chars (positions 0-7)
    (v = parseInt(uuid.slice(0, 8), 16)) >>> 24,
    (v >>> 16) & 0xff,
    (v >>> 8) & 0xff,
    v & 0xff,

    // Parse next 4 hex chars (positions 9-12, skip hyphen at 8)
    (v = parseInt(uuid.slice(9, 13), 16)) >>> 8,
    v & 0xff,

    // Parse next 4 hex chars (positions 14-17, skip hyphen at 13)
    (v = parseInt(uuid.slice(14, 18), 16)) >>> 8,
    v & 0xff,

    // Parse next 4 hex chars (positions 19-22, skip hyphen at 18)
    (v = parseInt(uuid.slice(19, 23), 16)) >>> 8,
    v & 0xff,

    // Parse last 12 hex chars (positions 24-35, skip hyphen at 23)
    ((v = parseInt(uuid.slice(24, 36), 16)) / 0x10000000000) & 0xff,
    (v / 0x100000000) & 0xff,
    (v >>> 24) & 0xff,
    (v >>> 16) & 0xff,
    (v >>> 8) & 0xff,
    v & 0xff
  )
}
