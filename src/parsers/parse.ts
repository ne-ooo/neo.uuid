import { validate } from '../validators/validate.js'

/**
 * Parse UUID string to Uint8Array (16 bytes)
 *
 * Converts a standard UUID string format to its binary representation
 * as a 16-byte Uint8Array.
 *
 * @param uuid - Valid UUID string in hyphenated form
 * @returns 16-byte Uint8Array representing the UUID
 * @throws Error if invalid UUID format
 *
 * @example
 * ```ts
 * const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
 * // Uint8Array(16) [85, 14, 132, 0, 226, 155, 65, 212, 167, 22, 68, 102, 85, 68, 0, 0]
 * ```
 *
 * @see {@link stringify} for the inverse operation
 */
export function parse(uuid: string): Uint8Array {
  // Validate UUID format first
  if (!validate(uuid)) {
    throw new Error(`Invalid UUID: ${uuid}`)
  }

  // Validation guarantees every non-hyphen character is hexadecimal. Decode
  // pairs directly to avoid allocating five sliced strings for parseInt().
  return Uint8Array.of(
    hexByte(uuid, 0),
    hexByte(uuid, 2),
    hexByte(uuid, 4),
    hexByte(uuid, 6),
    hexByte(uuid, 9),
    hexByte(uuid, 11),
    hexByte(uuid, 14),
    hexByte(uuid, 16),
    hexByte(uuid, 19),
    hexByte(uuid, 21),
    hexByte(uuid, 24),
    hexByte(uuid, 26),
    hexByte(uuid, 28),
    hexByte(uuid, 30),
    hexByte(uuid, 32),
    hexByte(uuid, 34)
  )
}

function hexByte(value: string, offset: number): number {
  return (
    (hexNibble(value.charCodeAt(offset)) << 4) |
    hexNibble(value.charCodeAt(offset + 1))
  )
}

function hexNibble(code: number): number {
  return code <= 0x39 ? code - 0x30 : (code | 0x20) - 0x57
}
