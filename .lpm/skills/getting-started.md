---
name: getting-started
description: Use neo.uuid for UUID v4, v5, and v7 generation, validation, binary conversion, constants, and v7 timestamp extraction
version: "1.0.0"
globs:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# Getting Started with @lpm.dev/neo.uuid

## Overview

neo.uuid is a zero-dependency UUID library for Node.js 18 and browsers. It
generates UUID versions 4, 5, and 7.

The package validates UUID versions 1 through 8 and the NIL and MAX forms. It
also converts UUIDs and extracts UUID v7 timestamps.

## Installation

Install the package with LPM:

```sh
lpm install @lpm.dev/neo.uuid
```

## Quick start

```typescript
import {
  NAMESPACE_DNS,
  uuidv4,
  uuidv5,
  uuidv7,
  validate,
  version,
} from '@lpm.dev/neo.uuid'

const randomId = uuidv4()
const orderedId = uuidv7()
const stableId = await uuidv5('hello', NAMESPACE_DNS)

validate(randomId, 4) // true
version(orderedId) // 7
```

## Select a UUID version

| Version | Use | Properties |
| --- | --- | --- |
| v4 | General identifiers | Random and not time-ordered |
| v7 | Database keys and event IDs | Time-ordered with an exposed timestamp |
| v5 | Stable IDs from namespaced data | Deterministic and SHA-1 based |

UUIDs are not secrets. Do not use any UUID version as an authorization token.

## Generate UUID v4

```typescript
import { uuidv4 } from '@lpm.dev/neo.uuid'

const id = uuidv4()
```

`uuidv4()` uses the runtime `crypto.randomUUID()` function. It does not accept
options or buffer-output arguments.

## Generate UUID v7

```typescript
import { uuidv7 } from '@lpm.dev/neo.uuid'

const id = uuidv7()
```

Calls without options use the package generator. If the clock stops or moves
backward, its UUIDs remain strictly increasing.

### Use isolated state

Use an isolated generator for controlled timestamps or random bytes:

```typescript
import { createUuidV7Generator } from '@lpm.dev/neo.uuid'

const generate = createUuidV7Generator()
const id = generate({
  timestamp: 1705312800000,
  randomBytes: new Uint8Array(10),
})
```

The timestamp must be an integer from `0` through `281474976710655`. The
`randomBytes` value must contain exactly 10 bytes.

Use custom random bytes only in controlled tests. Each generator owns its
monotonic state.

### Extract a timestamp

```typescript
import {
  extractTimestamp,
  extractTimestampMs,
  uuidv4,
  uuidv7,
} from '@lpm.dev/neo.uuid'

const id = uuidv7()
const date = extractTimestamp(id) // Date | null
const milliseconds = extractTimestampMs(id) // number | null

extractTimestamp(uuidv4()) // null
```

These functions return `null` for invalid input and non-v7 UUIDs.

## Generate UUID v5

Use `uuidv5()` for an asynchronous Web Crypto operation:

```typescript
import { NAMESPACE_DNS, uuidv5 } from '@lpm.dev/neo.uuid'

const id = await uuidv5('example.com', NAMESPACE_DNS)
```

Use `uuidv5Sync()` for synchronous code:

```typescript
import { NAMESPACE_DNS, uuidv5Sync } from '@lpm.dev/neo.uuid'

const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

Both functions accept a valid namespace UUID string or a 16-byte
`Uint8Array`. Equal names and namespaces produce equal UUIDs.

UUID v5 uses SHA-1 because RFC 9562 requires it. Do not use UUID v5 for
passwords, authentication, signatures, or integrity protection.

## Validate and detect versions

```typescript
import { MAX, NIL, validate, version } from '@lpm.dev/neo.uuid'

validate('550e8400-e29b-41d4-a716-446655440000') // true
validate('550e8400-e29b-41d4-a716-446655440000', 4) // true
validate('550e8400e29b41d4a716446655440000') // false

validate(NIL, 0) // true
validate(MAX, 15) // true
version(NIL) // 0
version(MAX) // 15
version('invalid') // null
```

Validation requires the standard hyphenated form. It is case-insensitive and
does not remove whitespace.

## Parse and stringify

```typescript
import { parse, stringify } from '@lpm.dev/neo.uuid'

const original = '550e8400-e29b-41d4-a716-446655440000'
const bytes = parse(original)
const result = stringify(bytes)

result === original // true
```

`parse()` throws for invalid or unhyphenated strings. If the array length is
not 16, `stringify()` throws.

## Use constants

```typescript
import {
  MAX,
  NIL,
  NAMESPACE_DNS,
  NAMESPACE_OID,
  NAMESPACE_URL,
  NAMESPACE_X500,
} from '@lpm.dev/neo.uuid'
```

The four namespace constants come from RFC 9562. NIL and MAX are special valid
UUID forms with version-field values `0` and `15`.

## Use TypeScript types

```typescript
import { uuidv4, version } from '@lpm.dev/neo.uuid'
import type { UUIDVersion, V7Options } from '@lpm.dev/neo.uuid'

const options: V7Options = { timestamp: Date.now() }
const detected: UUIDVersion | null = version(uuidv4())
```

## Import only used functions

The package declares `sideEffects: false` for tree shaking:

```typescript
import { uuidv4 } from '@lpm.dev/neo.uuid'
```

Actual bundle size depends on the selected imports, bundler, and target.
