/**
 * NIL UUID (all zeros)
 *
 * Special UUID representing "null" or "no value"
 * Defined in RFC 9562
 */
export const NIL = '00000000-0000-0000-0000-000000000000'

/**
 * MAX UUID (all Fs)
 *
 * Special UUID representing the maximum possible value
 * Defined in RFC 9562
 */
export const MAX = 'ffffffff-ffff-ffff-ffff-ffffffffffff'

/**
 * DNS namespace UUID for UUID v5
 *
 * Use this namespace for generating UUIDs from DNS domain names
 * Defined in RFC 9562 Appendix A
 */
export const NAMESPACE_DNS = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'

/**
 * URL namespace UUID for UUID v5
 *
 * Use this namespace for generating UUIDs from URLs
 * Defined in RFC 9562 Appendix A
 */
export const NAMESPACE_URL = '6ba7b811-9dad-11d1-80b4-00c04fd430c8'

/**
 * ISO OID namespace UUID for UUID v5
 *
 * Use this namespace for generating UUIDs from ISO OIDs
 * Defined in RFC 9562 Appendix A
 */
export const NAMESPACE_OID = '6ba7b812-9dad-11d1-80b4-00c04fd430c8'

/**
 * X.500 DN namespace UUID for UUID v5
 *
 * Use this namespace for generating UUIDs from X.500 Distinguished Names
 * Defined in RFC 9562 Appendix A
 */
export const NAMESPACE_X500 = '6ba7b814-9dad-11d1-80b4-00c04fd430c8'
