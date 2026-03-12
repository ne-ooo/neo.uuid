import type { V7Options } from '../types.js'
import { stringify } from '../parsers/stringify.js'

/**
 * Module-level state for monotonic counter
 * Ensures UUIDs generated in the same millisecond are ordered
 */
let lastTimestamp = 0
let lastRandomBytes = new Uint8Array(10)

/**
 * Generate UUID v7 (time-ordered)
 *
 * Generates a version 7 UUID with:
 * - 48-bit Unix timestamp (millisecond precision)
 * - 74 bits of randomness (with monotonic counter for same-ms UUIDs)
 *
 * UUIDs are lexicographically sortable, making them ideal for:
 * - Database primary keys (better B-tree index performance)
 * - Distributed systems requiring time-ordered IDs
 * - Event sourcing and audit logs
 *
 * Guarantees monotonic ordering within the same millisecond through
 * an internal counter that increments for each UUID generated.
 *
 * @param options - Optional generation options (mainly for testing)
 * @returns UUID v7 string (lowercase, hyphenated format)
 *
 * @example
 * ```ts
 * const id = uuidv7()
 * // '018f3e7a-8c5a-7000-8000-123456789abc'
 *
 * // Time-ordered - later UUIDs sort after earlier ones
 * const id1 = uuidv7()
 * const id2 = uuidv7()
 * console.log(id1 < id2) // true
 * ```
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-5.7|RFC 9562 Section 5.7}
 */
export function uuidv7(options?: V7Options): string {
  const timestamp = options?.timestamp ?? Date.now()

  // Handle monotonicity based on timestamp comparison
  if (timestamp > lastTimestamp) {
    // New millisecond: generate fresh random bytes
    if (options?.randomBytes) {
      lastRandomBytes.set(options.randomBytes)
    } else {
      crypto.getRandomValues(lastRandomBytes)
    }
    lastTimestamp = timestamp
  } else if (timestamp === lastTimestamp) {
    // Same millisecond: increment counter in random bytes
    incrementCounter(lastRandomBytes)
  } else {
    // Clock rollback detected: use new random bytes for safety
    if (options?.randomBytes) {
      lastRandomBytes.set(options.randomBytes)
    } else {
      crypto.getRandomValues(lastRandomBytes)
    }
    lastTimestamp = timestamp
  }

  return buildV7UUID(timestamp, lastRandomBytes)
}

/**
 * Increment the monotonic counter in random bytes
 *
 * Increments the last 62 bits (rand_b portion) as a big-endian counter.
 * This ensures UUIDs generated in the same millisecond are strictly ordered.
 *
 * @param bytes - Random bytes array to increment (modified in place)
 */
function incrementCounter(bytes: Uint8Array): void {
  // Increment from right to left (big-endian)
  // Start from the end and work backwards
  for (let i = bytes.length - 1; i >= 0; i--) {
    const incremented = bytes[i]! + 1
    bytes[i] = incremented & 0xff

    // If no overflow, we're done
    if (incremented <= 0xff) {
      break
    }
    // Otherwise, continue to next byte (carrying the 1)
  }
}

/**
 * Build UUID v7 from timestamp and random bytes
 *
 * Constructs a 128-bit UUID v7 following RFC 9562 layout:
 * - Bytes 0-5: 48-bit Unix timestamp in milliseconds
 * - Byte 6: Version (0111 = 7) + 12 bits of rand_a
 * - Byte 7: Rest of rand_a
 * - Byte 8: Variant (10) + 62 bits of rand_b
 * - Bytes 9-15: Rest of rand_b
 *
 * @param timestamp - Unix timestamp in milliseconds
 * @param randomBytes - 10 bytes of random data
 * @returns UUID v7 string
 */
function buildV7UUID(timestamp: number, randomBytes: Uint8Array): string {
  const bytes = new Uint8Array(16)

  // 48-bit timestamp (big-endian)
  // Split timestamp into 6 bytes
  bytes[0] = Math.floor(timestamp / 0x10000000000) & 0xff
  bytes[1] = Math.floor(timestamp / 0x100000000) & 0xff
  bytes[2] = Math.floor(timestamp / 0x1000000) & 0xff
  bytes[3] = Math.floor(timestamp / 0x10000) & 0xff
  bytes[4] = Math.floor(timestamp / 0x100) & 0xff
  bytes[5] = timestamp & 0xff

  // Version (4 bits = 0111 for v7) + rand_a (12 bits)
  bytes[6] = 0x70 | (randomBytes[0]! & 0x0f)
  bytes[7] = randomBytes[1]!

  // Variant (2 bits = 10 for RFC 4122) + rand_b (62 bits)
  bytes[8] = 0x80 | (randomBytes[2]! & 0x3f)

  // Remaining rand_b bytes
  bytes.set(randomBytes.slice(3, 10), 9)

  return stringify(bytes)
}
