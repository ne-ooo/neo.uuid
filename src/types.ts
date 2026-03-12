/**
 * UUID version type
 *
 * Represents the different UUID versions defined in RFC 9562
 */
export type UUIDVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/**
 * UUID v7 generation options
 *
 * Options for customizing UUID v7 generation behavior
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
 * Options for generating deterministic namespace-based UUIDs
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
 * Detailed result from UUID validation
 */
export interface ValidationResult {
  /** Whether the UUID is valid */
  valid: boolean

  /** Detected UUID version (1-8) or null if invalid */
  version: UUIDVersion | null

  /** Detected UUID variant */
  variant: 'RFC4122' | 'NCS' | 'Microsoft' | 'Reserved' | null
}
