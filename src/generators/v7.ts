import { runtimeCrypto } from '#runtime-crypto'
import type { V7Options } from '../types.js'
import { unsafeStringify } from '../parsers/stringify.js'
import { isUint8Array, uint8ArrayLength } from '../utils/bytes.js'

const MAX_V7_TIMESTAMP = 0xffffffffffff

interface V7State {
  lastTimestamp: number
  randomBytes: Uint8Array
  uuidBytes: Uint8Array
}

/**
 * Generate UUID v7 (time-ordered)
 *
 * Generates a version 7 UUID with:
 * - 48-bit Unix timestamp (millisecond precision)
 * - A 74-bit field that starts with random or caller-supplied data
 *
 * The generator increments the 74-bit field for UUIDs in the same logical
 * millisecond. This operation preserves strict lexicographic order.
 *
 * The order guarantee applies to one generator in one JavaScript realm. If
 * the clock moves backward, the generator keeps its last logical timestamp.
 *
 * Calls without options use the package generator. Calls with options use a
 * separate compatibility state so test timestamps and entropy cannot change
 * no-option ordering. Prefer {@link createUuidV7Generator} for isolated tests.
 *
 * @param options - Optional generation options (mainly for compatibility)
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
  return options === undefined
    ? generateV7(defaultState)
    : compatibilityOptionsGenerator(options)
}

/**
 * Create an isolated UUID v7 generator.
 *
 * The returned function owns its monotonic state. Use this factory when tests,
 * simulations, or import jobs need custom timestamps or random bytes without
 * changing either package-level generator state.
 *
 * @returns An isolated UUID v7 generator
 *
 * @example
 * ```ts
 * const generate = createUuidV7Generator()
 * const id = generate({
 *   timestamp: 1705312800000,
 *   randomBytes: new Uint8Array(10),
 * })
 * ```
 */
export function createUuidV7Generator(): (options?: V7Options) => string {
  const state = createV7State()

  return (options?: V7Options): string => generateV7(state, options)
}

const defaultState = createV7State()
const compatibilityOptionsGenerator = createUuidV7Generator()

function generateV7(state: V7State, options?: V7Options): string {
  // The overwhelmingly common production path has no caller-controlled data,
  // so Date.now() is already guaranteed to produce a valid integer timestamp.
  // Keep the runtime checks on the custom-options path where they are needed.
  if (options === undefined) {
    return generateV7WithValues(state, Date.now())
  }

  validateOptions(options)
  const timestamp = options.timestamp ?? Date.now()
  const randomBytes = options.randomBytes
  validateTimestamp(timestamp)
  validateRandomBytes(randomBytes)

  return generateV7WithValues(state, timestamp, randomBytes)
}

function generateV7WithValues(
  state: V7State,
  timestamp: number,
  randomBytes?: Uint8Array
): string {
  if (timestamp > state.lastTimestamp) {
    state.lastTimestamp = timestamp
    seedRandomBytes(state.randomBytes, randomBytes)
  } else if (!incrementCounter(state.randomBytes)) {
    // The 74-bit sequence is exhausted. Move the logical clock forward so the
    // next UUID remains strictly greater than the previous UUID.
    if (state.lastTimestamp >= MAX_V7_TIMESTAMP) {
      setCounterToMax(state.randomBytes)
      throw new RangeError('UUID v7 timestamp and sequence have overflowed')
    }

    state.lastTimestamp += 1
    seedRandomBytes(state.randomBytes, randomBytes)
  }

  return buildV7UUID(
    state.lastTimestamp,
    state.randomBytes,
    state.uuidBytes
  )
}

function createV7State(): V7State {
  return {
    lastTimestamp: -1,
    randomBytes: new Uint8Array(10),
    uuidBytes: new Uint8Array(16),
  }
}

/**
 * Increment the monotonic counter in random bytes
 *
 * Increments the 74 visible random bits as a big-endian counter. Version and
 * variant bits are not stored in this array, so the counter must explicitly
 * skip the two masked high-bit regions.
 *
 * @param bytes - Random bytes array to increment (modified in place)
 */
function incrementCounter(bytes: Uint8Array): boolean {
  // rand_b low 56 bits
  for (let i = 9; i >= 3; i--) {
    if (bytes[i]! < 0xff) {
      bytes[i] = bytes[i]! + 1
      return true
    }
    bytes[i] = 0
  }

  // rand_b high 6 bits (the upper 2 bits are occupied by the UUID variant)
  if (bytes[2]! < 0x3f) {
    bytes[2] = bytes[2]! + 1
    return true
  }
  bytes[2] = 0

  // rand_a low 8 bits
  if (bytes[1]! < 0xff) {
    bytes[1] = bytes[1]! + 1
    return true
  }
  bytes[1] = 0

  // rand_a high 4 bits (the upper 4 bits are occupied by the UUID version)
  if (bytes[0]! < 0x0f) {
    bytes[0] = bytes[0]! + 1
    return true
  }
  bytes[0] = 0

  return false
}

function seedRandomBytes(
  target: Uint8Array,
  suppliedBytes?: Uint8Array
): void {
  if (suppliedBytes) {
    target.set(suppliedBytes)
  } else {
    runtimeCrypto.getRandomValues(target)
  }

  // Store only the 74 bits that are actually emitted into the UUID.
  target[0] = target[0]! & 0x0f
  target[2] = target[2]! & 0x3f
}

function validateTimestamp(timestamp: number): void {
  if (
    !Number.isInteger(timestamp) ||
    timestamp < 0 ||
    timestamp > MAX_V7_TIMESTAMP
  ) {
    throw new RangeError(
      `UUID v7 timestamp must be an integer between 0 and ${MAX_V7_TIMESTAMP}`
    )
  }
}

function validateRandomBytes(randomBytes?: Uint8Array): void {
  if (randomBytes !== undefined && !isUint8Array(randomBytes)) {
    throw new TypeError('UUID v7 randomBytes must be a Uint8Array')
  }

  if (randomBytes === undefined) {
    return
  }

  const byteLength = uint8ArrayLength(randomBytes)
  if (byteLength !== 10) {
    throw new RangeError(
      `UUID v7 randomBytes must be exactly 10 bytes, got ${byteLength}`
    )
  }
}

function validateOptions(options?: V7Options): void {
  if (
    options !== undefined &&
    (options === null || typeof options !== 'object' || Array.isArray(options))
  ) {
    throw new TypeError('UUID v7 options must be an object')
  }
}

function setCounterToMax(bytes: Uint8Array): void {
  bytes.fill(0xff)
  bytes[0] = 0x0f
  bytes[2] = 0x3f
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
function buildV7UUID(
  timestamp: number,
  randomBytes: Uint8Array,
  bytes: Uint8Array
): string {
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

  // Remaining rand_b bytes. Direct assignments avoid allocating a temporary
  // slice for every UUID.
  bytes[9] = randomBytes[3]!
  bytes[10] = randomBytes[4]!
  bytes[11] = randomBytes[5]!
  bytes[12] = randomBytes[6]!
  bytes[13] = randomBytes[7]!
  bytes[14] = randomBytes[8]!
  bytes[15] = randomBytes[9]!

  return unsafeStringify(bytes)
}
