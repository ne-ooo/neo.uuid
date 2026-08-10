---
name: migrate-from-uuid
description: Migrate no-option UUID generation and utility calls from uuid 11 to neo.uuid, with explicit API and error-behavior differences
version: "1.0.0"
globs:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# Migrate from uuid 11 to @lpm.dev/neo.uuid

## Scope

neo.uuid generates UUID versions 4, 5, and 7. It does not generate UUID
versions 1, 3, 6, or 8.

The packages have similar function names, but they are not complete drop-in
replacements. The option, buffer, and error contracts differ.

## Install the package

```sh
lpm install @lpm.dev/neo.uuid
```

Keep `uuid` installed until all required UUID versions and call signatures are
accounted for.

## Map no-option generation

No-option v4 and v7 string calls need only an import change.

Before:

```typescript
import { v4 as uuidv4, v7 as uuidv7 } from 'uuid'

const randomId = uuidv4()
const orderedId = uuidv7()
```

After:

```typescript
import { uuidv4, uuidv7 } from '@lpm.dev/neo.uuid'

const randomId = uuidv4()
const orderedId = uuidv7()
```

neo.uuid does not support buffer-output arguments for these functions.

## Migrate UUID v5

The `uuid` v5 function is synchronous. Use `uuidv5Sync()` for the closest
control-flow match.

Before:

```typescript
import { v5 as uuidv5 } from 'uuid'

const id = uuidv5('example.com', uuidv5.DNS)
```

After:

```typescript
import { NAMESPACE_DNS, uuidv5Sync } from '@lpm.dev/neo.uuid'

const id = uuidv5Sync('example.com', NAMESPACE_DNS)
```

If an asynchronous Web Crypto call fits the application, use `uuidv5()`:

```typescript
import { NAMESPACE_DNS, uuidv5 } from '@lpm.dev/neo.uuid'

const id = await uuidv5('example.com', NAMESPACE_DNS)
```

neo.uuid also exports `NAMESPACE_URL`, `NAMESPACE_OID`, and
`NAMESPACE_X500`. Its v5 functions do not support buffer-output arguments.

The `uuid` package accepts string or byte-array names. neo.uuid accepts only
string names. Keep `uuid` for byte-array names unless a validated string
conversion preserves the required bytes.

## Migrate UUID v7 options

Do not copy a `uuid` v7 options object to neo.uuid. The option names and state
models differ.

| `uuid` option | neo.uuid option | Migration |
| --- | --- | --- |
| `msecs` | `timestamp` | Rename the property. |
| `random` | `randomBytes` | Supply exactly 10 bytes instead of 16 bytes. |
| `rng` | None | Generate bytes before the call, or use the default secure source. |
| `seq` | None | Use the monotonic state that the generator owns. |

Use a private generator for controlled timestamps and random bytes:

```typescript
import { createUuidV7Generator } from '@lpm.dev/neo.uuid'

const generate = createUuidV7Generator()
const id = generate({
  timestamp: 1705312800000,
  randomBytes: new Uint8Array(10),
})
```

Calls to `uuidv7(options)` remain available through separate compatibility
state. These calls cannot change the order of no-option `uuidv7()` calls.

## Migrate validation

Basic valid-input calls have the same function name.

Before:

```typescript
import { validate } from 'uuid'

validate('550e8400-e29b-41d4-a716-446655440000')
```

After:

```typescript
import { validate } from '@lpm.dev/neo.uuid'

validate('550e8400-e29b-41d4-a716-446655440000')
```

neo.uuid adds an optional version argument:

```typescript
import { validate } from '@lpm.dev/neo.uuid'

validate('550e8400-e29b-41d4-a716-446655440000', 4) // true
```

Both packages require a hyphenated UUID string. neo.uuid also reports NIL and
MAX through version-field values `0` and `15`.

The `uuid` TypeScript signature accepts `unknown`. The neo.uuid signature
accepts `string`. Narrow unknown values before a neo.uuid validation call.

## Migrate version detection

The return contract differs for invalid input:

```typescript
import { version as uuidVersion } from 'uuid'
import { version as neoVersion } from '@lpm.dev/neo.uuid'

uuidVersion('not-a-uuid') // throws TypeError
neoVersion('not-a-uuid') // null
```

Valid versioned UUIDs return the same version number. neo.uuid returns `0` for
NIL and `15` for MAX.

## Migrate parsing and string conversion

Valid-input calls use the same function names.

Before:

```typescript
import { parse, stringify } from 'uuid'

const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
const text = stringify(bytes)
```

After:

```typescript
import { parse, stringify } from '@lpm.dev/neo.uuid'

const bytes = parse('550e8400-e29b-41d4-a716-446655440000')
const text = stringify(bytes)
```

Do not depend on matching error classes or error text. neo.uuid requires
hyphenated input and exactly 16 bytes for `stringify()`.

The `uuid` stringify function accepts an offset into a larger array. neo.uuid
does not accept an offset.

## Migrate constants

Before:

```typescript
import { MAX, NIL, v5 as uuidv5 } from 'uuid'

uuidv5.DNS
uuidv5.URL
```

After:

```typescript
import {
  MAX,
  NIL,
  NAMESPACE_DNS,
  NAMESPACE_URL,
} from '@lpm.dev/neo.uuid'
```

## Keep unsupported generators

Keep `uuid` for existing calls to these functions:

| Function | Status in neo.uuid |
| --- | --- |
| `v1()` | Not implemented |
| `v3()` | Not implemented |
| `v6()` | Not implemented |
| `v8()` | Not implemented |

If timestamp disclosure is acceptable, use UUID v7 for new time-ordered
identifiers. Do not change an established UUID version without a data migration.

## Migration procedure

1. Find every `uuid` import and record each used function.
2. Keep `uuid` for versions that neo.uuid does not generate.
3. Replace no-option v4 and v7 string calls.
4. Replace v5 calls with `uuidv5Sync()` or awaited `uuidv5()` calls.
5. Keep `uuid` for v5 byte-array names that have no validated conversion.
6. Convert namespace constants to standalone exports.
7. Rewrite every v7 options object.
8. Narrow unknown values before `validate()` calls.
9. Update invalid-input handling for `version()`.
10. Remove buffer-output and stringify-offset calls, or keep `uuid` for them.
11. Run the application tests.
12. Remove `uuid` only after no imports remain.

## Validate the migration

Validate known UUID vectors and application-specific error paths. Also compare
v5 output for every migrated namespace.

Run the neo.uuid release validation in this repository:

```sh
lpm run release:check
```
