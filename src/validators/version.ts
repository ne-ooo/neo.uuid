import type { UUIDVersion } from '../types.js'
import { validate } from './validate.js'

/**
 * Detect UUID version
 *
 * Extracts the version number from a UUID string.
 * Returns the version-field value (0-8 or 15) if valid, or null if invalid.
 *
 * @param uuid - UUID string
 * @returns UUID version-field value (0-8 or 15) or null if invalid
 *
 * @example
 * ```ts
 * version('550e8400-e29b-41d4-a716-446655440000') // 4
 * version('018f3e7a-8c5a-7000-8000-123456789abc') // 7
 * version('not-a-uuid') // null
 * version('00000000-0000-0000-0000-000000000000') // 0
 * version('ffffffff-ffff-ffff-ffff-ffffffffffff') // 15
 * ```
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-4.2|RFC 9562 Section 4.2}
 */
export function version(uuid: string): UUIDVersion | null {
  // First validate the UUID format
  if (!validate(uuid)) {
    return null
  }

  // Validation guarantees this is either a version nibble (1-8), NIL (0), or
  // MAX (f). Read it directly to avoid allocating a normalized UUID string.
  const versionCode = uuid.charCodeAt(14)
  if (versionCode === 0x30) {
    return 0
  }
  if ((versionCode | 0x20) === 0x66) {
    return 15
  }

  return (versionCode - 0x30) as UUIDVersion
}
