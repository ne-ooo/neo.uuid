import { validate } from '../validators/validate.js'
import { hexByte } from '../utils/hex.js'

/**
 * Extract timestamp from UUID v7 as Date
 *
 * Extracts the 48-bit Unix timestamp (in milliseconds) from a UUID v7
 * and returns it as a JavaScript Date object.
 *
 * UUID v7 stores a millisecond-precision timestamp in the first 48 bits. This
 * function returns that stored value.
 *
 * @param uuid - UUID v7 string
 * @returns Date object or null if not a valid v7 UUID
 *
 * @example
 * ```ts
 * const id = uuidv7()
 * const timestamp = extractTimestamp(id)
 * // Date object representing when the UUID was generated
 *
 * const generate = createUuidV7Generator()
 * const date = new Date('2025-01-15T12:00:00.000Z')
 * const id2 = generate({ timestamp: date.getTime() })
 * const extracted = extractTimestamp(id2)
 * console.log(extracted?.toISOString()) // '2025-01-15T12:00:00.000Z'
 * ```
 *
 * @see {@link extractTimestampMs} for milliseconds instead of Date
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-5.7|RFC 9562 Section 5.7}
 */
export function extractTimestamp(uuid: string): Date | null {
  const ms = extractTimestampMs(uuid)
  return ms !== null ? new Date(ms) : null
}

/**
 * Extract timestamp from UUID v7 as milliseconds
 *
 * Extracts the 48-bit Unix timestamp (in milliseconds) from a UUID v7
 * and returns it as a number.
 *
 * @param uuid - UUID v7 string
 * @returns Milliseconds since Unix epoch, or null if not a valid v7 UUID
 *
 * @example
 * ```ts
 * const id = uuidv7()
 * const ms = extractTimestampMs(id)
 * // Number representing milliseconds since Unix epoch
 *
 * const generate = createUuidV7Generator()
 * const now = Date.now()
 * const id2 = generate({ timestamp: now })
 * const extracted = extractTimestampMs(id2)
 * console.log(extracted === now) // true
 * ```
 *
 * @see {@link extractTimestamp} for Date object instead of milliseconds
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-5.7|RFC 9562 Section 5.7}
 */
export function extractTimestampMs(uuid: string): number | null {
  // Validate the format and version once. Parsing only the two timestamp
  // fields avoids a second validation and a temporary 16-byte array.
  if (!validate(uuid, 7)) {
    return null
  }

  return (
    hexByte(uuid, 0) * 0x10000000000 +
    hexByte(uuid, 2) * 0x100000000 +
    hexByte(uuid, 4) * 0x1000000 +
    hexByte(uuid, 6) * 0x10000 +
    hexByte(uuid, 9) * 0x100 +
    hexByte(uuid, 11)
  )
}
