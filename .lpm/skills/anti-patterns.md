---
name: anti-patterns
description: Common mistakes when using neo.uuid — uuidv5 is async (use uuidv5Sync for Node.js), NIL UUID fails validate(), parse throws on invalid input (validate returns false), extractTimestamp only works on v7, v7 slower than v4 by design, validate requires hyphens, uuidv5Sync browser crash, clock rollback handling
version: "1.0.0"
globs:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# Anti-Patterns for @lpm.dev/neo.uuid

### [CRITICAL] `uuidv5` is async — use `uuidv5Sync` for synchronous Node.js code

Wrong:

```typescript
// AI uses uuidv5 without await
const id = uuidv5('example.com', NAMESPACE_DNS)
// id is a Promise, not a string!
console.log(id)  // '[object Promise]'
```

Correct:

```typescript
// Async context — use await
const id = await uuidv5('example.com', NAMESPACE_DNS)

// Synchronous context (Node.js only) — use uuidv5Sync
import { uuidv5Sync, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

`uuidv5` uses the Web Crypto API (`crypto.subtle.digest`) which is always async. In Node.js where synchronous code is needed (middleware, constructors, synchronous functions), use `uuidv5Sync` instead. In browsers, only the async version is available.

Source: `src/generators/v5.ts` — async Web Crypto vs sync Node.js crypto

### [CRITICAL] `uuidv5Sync` is Node.js only — crashes in browsers

Wrong:

```typescript
// AI uses uuidv5Sync in universal/browser code
import { uuidv5Sync, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'

// This throws in the browser:
// "uuidv5Sync requires Node.js crypto module. Use uuidv5() in browsers."
const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

Correct:

```typescript
// Browser/universal code — always use async version
import { uuidv5, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
const id = await uuidv5('example.com', NAMESPACE_DNS)

// Node.js only code — sync is fine
import { uuidv5Sync, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

`uuidv5Sync` imports Node.js `crypto` module which doesn't exist in browsers. Use the async `uuidv5` for cross-platform code.

Source: `src/generators/v5.ts` — throws if `require('crypto')` fails

### [HIGH] `parse` throws on invalid input — `validate` returns false

Wrong:

```typescript
// AI uses parse for validation (it throws!)
try {
  const bytes = parse(userInput)
  // valid
} catch {
  // invalid
}
```

Correct:

```typescript
// Use validate for checking, parse only for known-valid UUIDs
if (validate(userInput)) {
  const bytes = parse(userInput)  // Safe — won't throw
}

// Or handle the error if you need bytes and validation together
```

`validate()` returns a boolean and never throws. `parse()` throws `Error('Invalid UUID: ...')` on invalid input. Don't use parse as a validator — use validate first, then parse.

Source: `src/parsers/parse.ts` — throws Error on invalid input

### [HIGH] NIL and MAX UUIDs fail `validate()`

Wrong:

```typescript
// AI expects NIL UUID to pass validation
import { validate, NIL } from '@lpm.dev/neo.uuid'

validate(NIL)  // false! Not a valid UUID (version 0)
validate(MAX)  // false! Not a valid UUID
```

Correct:

```typescript
import { validate, NIL, MAX } from '@lpm.dev/neo.uuid'

// NIL and MAX are special constants, not valid versioned UUIDs
validate(NIL)  // false (version 0, not in range 1-8)
validate(MAX)  // false

// To check for NIL explicitly:
const isNil = (uuid: string) => uuid === NIL

// validate only accepts versions 1-8 per RFC 9562
validate('550e8400-e29b-41d4-a716-446655440000')  // true (v4)
```

The `validate` function checks for RFC 9562 compliant UUIDs with version bits 1-8 and correct variant bits. NIL (all zeros) and MAX (all F's) don't have valid version/variant bits.

Source: `src/validators/validate.ts` — regex requires version digit [1-8]

### [HIGH] `extractTimestamp` only works on v7 UUIDs

Wrong:

```typescript
// AI extracts timestamp from any UUID
const id = uuidv4()
const created = extractTimestamp(id)
console.log(`Created at: ${created}`)  // "Created at: null"
```

Correct:

```typescript
import { extractTimestamp, extractTimestampMs, version } from '@lpm.dev/neo.uuid'

const id = uuidv7()
const created = extractTimestamp(id)   // Date object
const ms = extractTimestampMs(id)      // number (milliseconds)

// Check version first if UUID source is unknown
if (version(uuid) === 7) {
  const timestamp = extractTimestamp(uuid)  // Date
} else {
  // v4, v5, etc. don't embed timestamps
}
```

Only UUID v7 embeds a timestamp in its first 48 bits. v4 is fully random, v5 is a hash — neither contains time information. `extractTimestamp` returns `null` for non-v7 UUIDs.

Source: `src/parsers/extract.ts` — checks version before extracting

### [MEDIUM] v7 is slower than v4 — this is by design

Wrong:

```typescript
// AI uses v7 everywhere for "future-proofing"
// Generating 1M IDs in a hot loop
const ids = Array.from({ length: 1_000_000 }, () => uuidv7())
// 878K ops/sec vs 10.1M ops/sec for v4 — 11x slower
```

Correct:

```typescript
// Use v4 when ordering doesn't matter (10.1M ops/sec)
const sessionId = uuidv4()
const requestId = uuidv4()
const correlationId = uuidv4()

// Use v7 only when time-ordering is valuable (878K ops/sec)
const dbPrimaryKey = uuidv7()    // B-tree friendly
const eventId = uuidv7()         // Chronological ordering
const auditLogId = uuidv7()      // Timestamp extractable
```

v7 maintains monotonic state (timestamp + counter) which adds overhead. 878K ops/sec is still plenty for most applications, but don't use v7 in performance-critical hot paths where ordering isn't needed.

Source: `src/generators/v7.ts` — module-level state for monotonic counter

### [MEDIUM] `stringify` requires exactly 16 bytes

Wrong:

```typescript
// AI passes wrong-sized array
const bytes = new Uint8Array(32)
stringify(bytes)
// Error: 'UUID must be exactly 16 bytes, got 32'

// AI passes regular array instead of Uint8Array
stringify([0x55, 0x0e, ...])  // Type error
```

Correct:

```typescript
import { stringify } from '@lpm.dev/neo.uuid'

// Must be exactly 16 bytes
const bytes = new Uint8Array(16)
const uuid = stringify(bytes)

// Roundtrip with parse
import { parse } from '@lpm.dev/neo.uuid'
const original = '550e8400-e29b-41d4-a716-446655440000'
stringify(parse(original)) === original  // true
```

`stringify` validates input length and throws if not exactly 16 bytes. Always use `Uint8Array`, not regular arrays.

Source: `src/parsers/stringify.ts` — length check before conversion
