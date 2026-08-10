/**
 * UUID version type
 *
 * Represents the version values returned for RFC 9562 UUIDs. Values 0 and 15
 * identify the special NIL and MAX forms; those forms are not versioned UUIDs.
 */
export type UUIDVersion = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 15

/**
 * UUID v7 generation options
 *
 * Options for customizing UUID v7 generation behavior. Prefer using these
 * with `createUuidV7Generator()` so custom test state is isolated.
 */
export interface V7Options {
  /**
   * Optional custom timestamp in milliseconds since Unix epoch
   * Mainly used for testing purposes
   * @default Date.now()
   */
  timestamp?: number

  /**
   * Optional custom random bytes (10 bytes)
   * Mainly used for testing purposes
   */
  randomBytes?: Uint8Array
}

/**
 * UUID v5 generation options
 *
 * Standalone shape type for UUID v5 namespace data. The current `uuidv5()`
 * and `uuidv5Sync()` functions accept the namespace as their second argument.
 */
export interface V5Options {
  /**
   * Namespace UUID (string or bytes)
   * Can use predefined namespaces: NAMESPACE_DNS, NAMESPACE_URL, etc.
   */
  namespace: string | Uint8Array
}

/**
 * UUID validation result
 *
 * Standalone shape type for detailed validation data. The current
 * `validate()` function returns a boolean.
 */
export interface ValidationResult {
  /** Whether the UUID is valid */
  valid: boolean

  /** Detected version value (0-8 or 15) or null if invalid */
  version: UUIDVersion | null

  /** Detected UUID variant */
  variant: 'RFC4122' | 'NCS' | 'Microsoft' | 'Reserved' | null
}
