import type { UUIDVersion } from '../types.js'

/**
 * UUID format regex (RFC 9562 compliant)
 *
 * Matches versioned UUIDs plus the special NIL and MAX UUID forms.
 *
 * Versioned UUIDs: xxxxxxxx-xxxx-Mxxx-Nxxx-xxxxxxxxxxxx
 * Where:
 * - M is version (1-8)
 * - N is variant (8, 9, a, or b for RFC 4122)
 */
const UUID_REGEX =
  /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/i

/**
 * Validate UUID format
 *
 * Checks if a string is a valid UUID according to RFC 9562.
 * Optionally validates against a specific UUID version.
 *
 * @param uuid - UUID string to validate
 * @param version - Optional: version or NIL/MAX special value (0-8 or 15)
 * @returns true if valid, false otherwise
 *
 * @example
 * ```ts
 * validate('550e8400-e29b-41d4-a716-446655440000') // true
 * validate('550e8400-e29b-41d4-a716-446655440000', 4) // true
 * validate('550e8400-e29b-41d4-a716-446655440000', 7) // false (wrong version)
 * validate('not-a-uuid') // false
 * validate('550e8400e29b41d4a716446655440000') // false (missing hyphens)
 * ```
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9562|RFC 9562}
 */
export function validate(uuid: string, version?: UUIDVersion): boolean {
  // Check if input is a string
  if (typeof uuid !== 'string') {
    return false
  }

  // Check if matches UUID format
  if (!UUID_REGEX.test(uuid)) {
    return false
  }

  // If no version specified, any valid UUID passes
  if (version === undefined) {
    return true
  }

  // The regular expression only permits a zero version nibble for NIL and an
  // f version nibble for MAX. Inspecting that nibble avoids allocating a
  // lowercased copy of every UUID when a version is requested.
  const versionCode = uuid.charCodeAt(14)
  if (versionCode === 0x30) {
    return version === 0
  }
  if ((versionCode | 0x20) === 0x66) {
    return version === 15
  }

  // Validate a versioned UUID.
  // Version is at position 14 (0-indexed): xxxxxxxx-xxxx-Vxxx-xxxx-xxxxxxxxxxxx
  return versionCode - 0x30 === version
}
