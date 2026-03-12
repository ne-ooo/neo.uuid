import { version } from '../validators/version.js'
import { parse } from './parse.js'

/**
 * Extract timestamp from UUID v7 as Date
 *
 * Extracts the 48-bit Unix timestamp (in milliseconds) from a UUID v7
 * and returns it as a JavaScript Date object.
 *
 * UUID v7 stores a millisecond-precision timestamp in the first 48 bits,
 * making it possible to extract the exact time the UUID was generated.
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
 * const date = new Date('2025-01-15T12:00:00.000Z')
 * const id2 = uuidv7({ timestamp: date.getTime() })
 * const extracted = extractTimestamp(id2)
 * console.log(extracted.toISOString()) // '2025-01-15T12:00:00.000Z'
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
 * const now = Date.now()
 * const id2 = uuidv7({ timestamp: now })
 * const extracted = extractTimestampMs(id2)
 * console.log(extracted === now) // true
 * ```
 *
 * @see {@link extractTimestamp} for Date object instead of milliseconds
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-5.7|RFC 9562 Section 5.7}
 */
export function extractTimestampMs(uuid: string): number | null {
  // Only works with UUID v7
  if (version(uuid) !== 7) {
    return null
  }

  // Parse UUID to bytes
  const bytes = parse(uuid)

  // First 48 bits (6 bytes) are the timestamp (big-endian)
  // Bytes 0-5 contain the millisecond timestamp
  const ms =
    bytes[0]! * 0x10000000000 + // Byte 0: bits 47-40
    bytes[1]! * 0x100000000 + // Byte 1: bits 39-32
    bytes[2]! * 0x1000000 + // Byte 2: bits 31-24
    bytes[3]! * 0x10000 + // Byte 3: bits 23-16
    bytes[4]! * 0x100 + // Byte 4: bits 15-8
    bytes[5]! // Byte 5: bits 7-0

  return ms
}
