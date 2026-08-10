---
name: anti-patterns
description: Avoid async v5 errors, invalid parsing, NIL and MAX mistakes, unsafe UUID security uses, shared custom v7 state, and invalid byte arrays
version: "1.0.0"
globs:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# Anti-Patterns for @lpm.dev/neo.uuid

## [CRITICAL] Do not use `uuidv5()` as a synchronous function

Wrong:

```typescript
import { NAMESPACE_DNS, uuidv5 } from '@lpm.dev/neo.uuid'

const id = uuidv5('example.com', NAMESPACE_DNS)
// id is Promise<string>, not string
```

Correct asynchronous use:

```typescript
import { NAMESPACE_DNS, uuidv5 } from '@lpm.dev/neo.uuid'

const id = await uuidv5('example.com', NAMESPACE_DNS)
```

Correct synchronous use:

```typescript
import { NAMESPACE_DNS, uuidv5Sync } from '@lpm.dev/neo.uuid'

const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

`uuidv5()` always returns a promise because it uses
`crypto.subtle.digest()`. `uuidv5Sync()` uses the portable synchronous SHA-1
implementation.

## [HIGH] Do not use `parse()` for boolean validation

Wrong:

```typescript
import { parse } from '@lpm.dev/neo.uuid'

declare const userInput: string
const bytes = parse(userInput)
// Invalid input throws an Error
```

Correct:

```typescript
import { parse, validate } from '@lpm.dev/neo.uuid'

declare const userInput: string
if (validate(userInput)) {
  const bytes = parse(userInput)
}
```

`validate()` returns a boolean. `parse()` throws for invalid or unhyphenated
input.

## [HIGH] Include NIL and MAX in version handling

Wrong:

```typescript
import { version } from '@lpm.dev/neo.uuid'

declare const input: string
const detected: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 = version(input)!
```

Correct:

```typescript
import { MAX, NIL, validate, version } from '@lpm.dev/neo.uuid'

validate(NIL, 0) // true
validate(MAX, 15) // true
version(NIL) // 0
version(MAX) // 15
```

The `UUIDVersion` type includes `0` and `15`. These values identify the RFC
9562 NIL and MAX forms.

## [HIGH] Do not extract timestamps from other UUID versions

Wrong:

```typescript
import { extractTimestamp, uuidv4 } from '@lpm.dev/neo.uuid'

const createdAt = extractTimestamp(uuidv4())
// createdAt is null
```

Correct:

```typescript
import { extractTimestamp, uuidv7 } from '@lpm.dev/neo.uuid'

const createdAt = extractTimestamp(uuidv7())
if (createdAt !== null) {
  console.log(createdAt.toISOString())
}
```

Only UUID v7 embeds a timestamp. The extraction functions return `null` for
invalid input and other UUID versions.

## [CRITICAL] Do not use UUIDs as authorization tokens

Wrong:

```typescript
app.get('/documents/:id', (request) => loadDocument(request.params.id))
```

Correct:

```typescript
app.get('/documents/:id', async (request) => {
  await authorize(request.user, request.params.id)
  return loadDocument(request.params.id)
})
```

UUIDs can appear in logs, URLs, browser history, and analytics. Enforce
authorization independently of identifier format and randomness.

## [CRITICAL] Do not use UUID v5 as a security hash

UUID v5 is deterministic and exposes equality between equal inputs. It uses
SHA-1 because RFC 9562 requires that algorithm.

Do not use UUID v5 for passwords, authentication, signatures, integrity
protection, or collision-resistant content addressing.

## [HIGH] Isolate custom UUID v7 state

Wrong:

```typescript
import { uuidv7 } from '@lpm.dev/neo.uuid'

declare const importedBytes: Uint8Array
declare const importedTimestamp: number
uuidv7({ timestamp: importedTimestamp, randomBytes: importedBytes })
```

The supported compatibility call uses shared option-driven state. Independent
jobs can affect each other through that state.

Correct:

```typescript
import { createUuidV7Generator } from '@lpm.dev/neo.uuid'

declare const importedBytes: Uint8Array
declare const importedTimestamp: number
const generateForImport = createUuidV7Generator()
const id = generateForImport({
  timestamp: importedTimestamp,
  randomBytes: importedBytes,
})
```

Use one generator for each independent job. Use custom random bytes only in
controlled tests or trusted import procedures.

## [HIGH] Do not assume global UUID v7 order

One generator produces strictly increasing UUIDs in one JavaScript realm. A
different process, worker, or generator has independent state.

If an application combines UUIDs from independent generators, compare the
embedded timestamps. If the application requires total order, use a system-wide sequence.

## [MEDIUM] Do not select UUID v7 only for novelty

UUID v7 maintains a timestamp and monotonic counter. UUID v4 delegates directly
to the runtime `randomUUID()` implementation.

If the application needs time ordering or timestamp extraction, use UUID v7.
If the application needs a random identifier without time data, use UUID v4.

See `BENCHMARKS.md` before a performance-sensitive selection. Results depend on
the runtime and deployment hardware.

## [MEDIUM] Supply exactly 16 bytes to `stringify()`

Wrong:

```typescript
import { stringify } from '@lpm.dev/neo.uuid'

const bytes = new Uint8Array(32)
stringify(bytes)
// Error: UUID must be exactly 16 bytes, got 32
```

Correct:

```typescript
import { parse, stringify } from '@lpm.dev/neo.uuid'

const original = '550e8400-e29b-41d4-a716-446655440000'
const result = stringify(parse(original))
```

The TypeScript API accepts `Uint8Array`. The array length must be exactly 16.
