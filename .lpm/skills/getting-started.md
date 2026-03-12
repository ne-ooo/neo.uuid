---
name: getting-started
description: How to use neo.uuid — UUID v4 (random, native crypto), v7 (time-ordered sortable, monotonic, timestamp extraction), v5 (deterministic SHA-1, async/sync), validate, version detect, parse/stringify, constants (NIL, MAX, NAMESPACE_DNS/URL/OID/X500), tree-shakeable imports, TypeScript types
version: "1.0.0"
globs:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# Getting Started with @lpm.dev/neo.uuid

## Overview

neo.uuid is a zero-dependency UUID library. RFC 9562 compliant, tree-shakeable, TypeScript-first. Supports v4 (random), v7 (time-ordered), and v5 (deterministic). 1.57x faster v4 than the uuid package, unique timestamp extraction from v7.

## Quick Start

```typescript
import { uuidv4, uuidv7, uuidv5, validate, version } from '@lpm.dev/neo.uuid'

uuidv4()                              // '550e8400-e29b-41d4-a716-446655440000'
uuidv7()                              // '019363e0-7c1a-7abc-8def-0123456789ab' (time-ordered)
await uuidv5('hello', NAMESPACE_DNS)  // deterministic, same input = same output

validate('550e8400-e29b-41d4-a716-446655440000')  // true
version('550e8400-e29b-41d4-a716-446655440000')   // 4
```

## UUID v4 — Random

```typescript
import { uuidv4 } from '@lpm.dev/neo.uuid'

const id = uuidv4()  // '550e8400-e29b-41d4-a716-446655440000'
```

Uses native `crypto.randomUUID()` for maximum performance (10.1M ops/sec). No options — always returns a cryptographically random UUID.

**Use for:** Primary keys, session IDs, request IDs, any unique identifier where ordering doesn't matter.

## UUID v7 — Time-Ordered Sortable

```typescript
import { uuidv7 } from '@lpm.dev/neo.uuid'

const id = uuidv7()  // '019363e0-7c1a-7abc-8def-0123456789ab'

// Time-ordered: IDs sort chronologically
const ids = Array.from({ length: 5 }, () => uuidv7())
ids.sort()  // Already in creation order!
```

Embeds millisecond timestamp + monotonic counter. IDs generated within the same millisecond are guaranteed to be in creation order.

**Use for:** Database primary keys (B-tree friendly), event logs, audit trails, any use case needing chronological ordering.

### Options

```typescript
interface V7Options {
  timestamp?: number       // Custom timestamp in ms (default: Date.now())
  randomBytes?: Uint8Array // 10 bytes of custom random (testing only)
}

// Custom timestamp
uuidv7({ timestamp: Date.now() })

// For testing — deterministic output
uuidv7({ timestamp: 1705312800000, randomBytes: new Uint8Array(10) })
```

### Timestamp Extraction

```typescript
import { extractTimestamp, extractTimestampMs } from '@lpm.dev/neo.uuid'

const id = uuidv7()

// Get Date object
const date = extractTimestamp(id)   // Date('2025-01-15T12:00:00.000Z')

// Get milliseconds since epoch
const ms = extractTimestampMs(id)   // 1705312800000

// Only works with v7 — returns null for other versions
extractTimestamp(uuidv4())          // null
```

## UUID v5 — Deterministic

```typescript
import { uuidv5, NAMESPACE_DNS, NAMESPACE_URL } from '@lpm.dev/neo.uuid'

// Same input always produces same output
const id1 = await uuidv5('example.com', NAMESPACE_DNS)
const id2 = await uuidv5('example.com', NAMESPACE_DNS)
id1 === id2  // true

// URL namespace
const urlId = await uuidv5('https://example.com/page', NAMESPACE_URL)
```

Uses SHA-1 hashing via Web Crypto API. **Async by default** for cross-platform compatibility.

### Synchronous Version (Node.js Only)

```typescript
import { uuidv5Sync, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'

// Node.js only — throws in browsers
const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

**Use for:** Generating stable IDs from known data (usernames, URLs, device identifiers), idempotent operations, content-addressable storage.

## Validation

```typescript
import { validate, version } from '@lpm.dev/neo.uuid'

// Format validation
validate('550e8400-e29b-41d4-a716-446655440000')  // true
validate('invalid')                                // false
validate('')                                       // false

// Version-specific validation
validate('550e8400-e29b-41d4-a716-446655440000', 4)  // true (is v4)
validate('550e8400-e29b-41d4-a716-446655440000', 7)  // false (not v7)

// Version detection
version('550e8400-e29b-41d4-a716-446655440000')  // 4
version('invalid')                                // null
```

Case insensitive — both uppercase and lowercase accepted. Non-string inputs return `false` (no exceptions).

## Parse & Stringify

```typescript
import { parse, stringify } from '@lpm.dev/neo.uuid'

// UUID string → 16-byte Uint8Array
const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
// Uint8Array(16) [0x55, 0x0e, ...]

// 16-byte Uint8Array → UUID string
const uuid = stringify(bytes)
// '550e8400-e29b-41d4-a716-446655440000'

// Roundtrip safe
stringify(parse(uuid)) === uuid  // true
```

**Note:** `parse()` throws on invalid input. `stringify()` throws if array is not exactly 16 bytes.

## Constants

```typescript
import { NIL, MAX, NAMESPACE_DNS, NAMESPACE_URL, NAMESPACE_OID, NAMESPACE_X500 } from '@lpm.dev/neo.uuid'

NIL            // '00000000-0000-0000-0000-000000000000'
MAX            // 'ffffffff-ffff-ffff-ffff-ffffffffffff'
NAMESPACE_DNS  // '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_URL  // '6ba7b811-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_OID  // '6ba7b812-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_X500 // '6ba7b814-9dad-11d1-80b4-00c04fd430c8'
```

## TypeScript Types

```typescript
import type { UUIDVersion, V7Options } from '@lpm.dev/neo.uuid'

// UUIDVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
```

## Tree-Shaking

```typescript
// ~0.1 KB — just v4
import { uuidv4 } from '@lpm.dev/neo.uuid'

// ~1.1 KB — v4 + v7
import { uuidv4, uuidv7 } from '@lpm.dev/neo.uuid'

// ~2.5 KB — generation + validation + parsing
import { uuidv4, uuidv7, validate, version, parse, stringify } from '@lpm.dev/neo.uuid'

// ~5.7 KB — everything
import * as uuid from '@lpm.dev/neo.uuid'
```

## Choosing the Right Version

| Version | When to Use | Properties |
|---------|------------|------------|
| **v4** | General-purpose unique IDs | Random, no ordering, fastest (10.1M ops/sec) |
| **v7** | Database keys, event logs | Time-ordered, sortable, timestamp extractable |
| **v5** | Deterministic IDs from data | Same input = same output, SHA-1 based |
