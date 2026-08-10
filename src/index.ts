/**
 * @lpm.dev/neo.uuid
 *
 * Zero-dependency UUID v4, v5, and v7 library for Node.js and browsers
 *
 * Features:
 * - UUID v4 (random) using Web Crypto randomUUID()
 * - UUID v7 (time-ordered) with monotonic counter
 * - UUID v5 (deterministic) using SHA-1 namespace
 * - Validation and version detection
 * - Binary parsing and timestamp extraction
 * - Tree-shakeable exports (import only what you need)
 * - TypeScript-first with strict types
 * - Zero runtime dependencies
 *
 * @packageDocumentation
 */

// Export types (tree-shakeable)
export type * from './types.js'

// Export generators (tree-shakeable)
export { uuidv4 } from './generators/v4.js'
export { createUuidV7Generator, uuidv7 } from './generators/v7.js'
export { uuidv5, uuidv5Sync } from './generators/v5.js'

// Export validators (tree-shakeable)
export { validate } from './validators/validate.js'
export { version } from './validators/version.js'

// Export parsers (tree-shakeable)
export { parse } from './parsers/parse.js'
export { stringify } from './parsers/stringify.js'
export { extractTimestamp, extractTimestampMs } from './parsers/extract.js'

// Export constants (tree-shakeable)
export {
  NIL,
  MAX,
  NAMESPACE_DNS,
  NAMESPACE_URL,
  NAMESPACE_OID,
  NAMESPACE_X500,
} from './utils/constants.js'
