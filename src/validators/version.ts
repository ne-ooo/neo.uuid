import type { UUIDVersion } from '../types.js'
import { validate } from './validate.js'

/**
 * Detect UUID version
 *
 * Extracts the version number from a UUID string.
 * Returns the version (1-8) if valid, or null if invalid.
 *
 * @param uuid - UUID string
 * @returns UUID version (1-8) or null if invalid
 *
 * @example
 * ```ts
 * version('550e8400-e29b-41d4-a716-446655440000') // 4
 * version('018f3e7a-8c5a-7000-8000-123456789abc') // 7
 * version('not-a-uuid') // null
 * version('00000000-0000-0000-0000-000000000000') // null (NIL UUID has version 0)
 * ```
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562#section-4.2|RFC 9562 Section 4.2}
 */
export function version(uuid: string): UUIDVersion | null {
  // First validate the UUID format
  if (!validate(uuid)) {
    return null
  }

  // Extract version from position 14 (0-indexed)
  // Format: xxxxxxxx-xxxx-Vxxx-xxxx-xxxxxxxxxxxx
  const versionChar = uuid[14]!
  const versionNum = parseInt(versionChar, 10)

  // Valid versions are 1-8 (RFC 9562)
  if (versionNum >= 1 && versionNum <= 8) {
    return versionNum as UUIDVersion
  }

  return null
}
