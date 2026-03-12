---
name: migrate-from-uuid
description: Migration guide from uuid npm package to neo.uuid — same v4/v5 API, new v7 with timestamp extraction, 1.57x faster v4, tree-shakeable, TypeScript native, zero dependencies, missing v1/v3/v6/v8
version: "1.0.0"
globs:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# Migrating from uuid to @lpm.dev/neo.uuid

## Why Migrate

| | uuid | neo.uuid |
|---|------|----------|
| **v4 Performance** | Baseline | 1.57x faster |
| **Tree-shaking** | Partial | Full |
| **TypeScript** | `@types/uuid` | Built-in |
| **ESM** | Dual | ESM + CJS |
| **v7 Support** | Yes | Yes + timestamp extraction |
| **Dependencies** | Zero | Zero |
| **Bundle** | ~12 KB | ~5.7 KB (all features) |

## Function Mapping

### UUID Generation

```typescript
// Before
import { v4 as uuidv4 } from 'uuid'
import { v5 as uuidv5 } from 'uuid'
import { v7 as uuidv7 } from 'uuid'

const id = uuidv4()
const deterministic = uuidv5('example.com', uuidv5.DNS)
const timeOrdered = uuidv7()

// After
import { uuidv4, uuidv5, uuidv7, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'

const id = uuidv4()
const deterministic = await uuidv5('example.com', NAMESPACE_DNS)  // Note: async!
const timeOrdered = uuidv7()
```

### Key Difference: v5 is Async

The biggest API difference — `uuidv5` is async in neo.uuid (uses Web Crypto API for cross-platform support):

```typescript
// uuid package — synchronous
import { v5 as uuidv5 } from 'uuid'
const id = uuidv5('example.com', uuidv5.DNS)

// neo.uuid — async (cross-platform)
import { uuidv5, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
const id = await uuidv5('example.com', NAMESPACE_DNS)

// neo.uuid — sync (Node.js only)
import { uuidv5Sync, NAMESPACE_DNS } from '@lpm.dev/neo.uuid'
const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

### Validation

```typescript
// Before
import { validate, version } from 'uuid'

validate('550e8400-e29b-41d4-a716-446655440000')  // true
version('550e8400-e29b-41d4-a716-446655440000')   // 4

// After — identical API
import { validate, version } from '@lpm.dev/neo.uuid'

validate('550e8400-e29b-41d4-a716-446655440000')  // true
version('550e8400-e29b-41d4-a716-446655440000')   // 4
```

### Parse & Stringify

```typescript
// Before
import { parse, stringify } from 'uuid'

const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
const uuid = stringify(bytes)

// After — identical API
import { parse, stringify } from '@lpm.dev/neo.uuid'

const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
const uuid = stringify(bytes)
```

### Namespace Constants

```typescript
// Before
import { v5 as uuidv5 } from 'uuid'
uuidv5.DNS   // '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
uuidv5.URL   // '6ba7b811-9dad-11d1-80b4-00c04fd430c8'

// After — standalone exports
import { NAMESPACE_DNS, NAMESPACE_URL, NAMESPACE_OID, NAMESPACE_X500 } from '@lpm.dev/neo.uuid'
NAMESPACE_DNS   // '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_URL   // '6ba7b811-9dad-11d1-80b4-00c04fd430c8'
```

### NIL UUID

```typescript
// Before
import { NIL } from 'uuid'

// After — same
import { NIL } from '@lpm.dev/neo.uuid'
// Also available: MAX constant
import { NIL, MAX } from '@lpm.dev/neo.uuid'
```

## New Features in neo.uuid

### Timestamp Extraction (v7)

```typescript
import { uuidv7, extractTimestamp, extractTimestampMs } from '@lpm.dev/neo.uuid'

const id = uuidv7()

// Extract creation time
const date = extractTimestamp(id)     // Date object
const ms = extractTimestampMs(id)     // number (ms since epoch)

// Great for debugging, auditing, sorting verification
console.log(`Created at: ${date.toISOString()}`)
```

This is unique to neo.uuid — the uuid package doesn't offer timestamp extraction.

### Version-Specific Validation

```typescript
import { validate } from '@lpm.dev/neo.uuid'

// Validate AND check version in one call
validate(uuid, 4)   // true only if valid v4
validate(uuid, 7)   // true only if valid v7
```

## Not Included

neo.uuid intentionally excludes legacy and experimental versions:

| uuid function | Status | Alternative |
|---------------|--------|-------------|
| `v1()` | Not included | Use `uuidv7()` — time-ordered without MAC address privacy concerns |
| `v3()` | Not included | Use `uuidv5()` — same concept but SHA-1 instead of MD5 |
| `v6()` | Not included | Use `uuidv7()` — v7 is the recommended time-ordered format per RFC 9562 |

If you need v1 or v3 for backwards compatibility with existing IDs, keep the uuid package for those specific functions and use neo.uuid for new code.

## Migration Checklist

- [ ] Replace `import { v4 as uuidv4 } from 'uuid'` with `import { uuidv4 } from '@lpm.dev/neo.uuid'`
- [ ] Replace `import { v7 as uuidv7 } from 'uuid'` with `import { uuidv7 } from '@lpm.dev/neo.uuid'`
- [ ] Replace `v5()` calls — add `await` or use `uuidv5Sync` (Node.js only)
- [ ] Replace `uuidv5.DNS` / `uuidv5.URL` with `NAMESPACE_DNS` / `NAMESPACE_URL`
- [ ] `validate` and `version` — no changes needed (same API)
- [ ] `parse` and `stringify` — no changes needed (same API)
- [ ] `NIL` — no changes needed (same API)
- [ ] Remove `@types/uuid` from devDependencies (types are built-in)
- [ ] Remove `uuid` from dependencies
- [ ] Check if you use v1/v3 (not supported — see alternatives above)

## Performance Comparison

| Operation | uuid | neo.uuid | Difference |
|-----------|------|----------|------------|
| v4 | Baseline | 1.57x faster | Native crypto.randomUUID() |
| v7 | Baseline | 0.17x (slower) | Stricter monotonic guarantees |
| validate | Baseline | ~same | Both regex-based |
| parse | Baseline | ~same | Both byte manipulation |
| stringify | Baseline | ~same | Both lookup table |
