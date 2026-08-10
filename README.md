# @lpm.dev/neo.uuid

`@lpm.dev/neo.uuid` is a zero-dependency UUID library for Node.js 18 and
browsers. It provides UUID v4, v5, and v7 generation.

The package also provides validation, version detection, binary conversion,
and UUID v7 timestamp extraction. It follows RFC 9562.

## Features

- UUID v4 generation with Web Crypto.
- Strictly monotonic UUID v7 generation within one generator and JavaScript realm.
- Asynchronous and synchronous UUID v5 generation.
- Validation for UUID versions 1 through 8, NIL, and MAX.
- Conversion between UUID strings and 16-byte arrays.
- Timestamp extraction from UUID v7 strings.
- ESM, CommonJS, and browser ESM builds.
- TypeScript declarations and zero runtime dependencies.

## Installation

Install the package with LPM:

```sh
lpm install @lpm.dev/neo.uuid
```

## Quick start

```typescript
import {
  NAMESPACE_DNS,
  extractTimestamp,
  uuidv4,
  uuidv5Sync,
  uuidv7,
  validate,
} from '@lpm.dev/neo.uuid'

const randomId = uuidv4()
const orderedId = uuidv7()
const dnsId = uuidv5Sync('example.com', NAMESPACE_DNS)

validate(randomId, 4) // true

const createdAt = extractTimestamp(orderedId)
if (createdAt !== null) {
  console.log(createdAt.toISOString())
}
```

## API

### `uuidv4()`

`uuidv4()` returns a lowercase RFC 9562 UUID v4 string. It uses the
`randomUUID()` function from the runtime Web Crypto implementation.

```typescript
import { uuidv4 } from '@lpm.dev/neo.uuid'

const id = uuidv4()
// '550e8400-e29b-41d4-a716-446655440000'
```

UUID v4 has 122 random bits. UUIDs are identifiers, not secrets.

### `uuidv7(options?)`

`uuidv7()` returns a lowercase UUID v7 string. The first 48 bits contain a
Unix timestamp in milliseconds.

```typescript
import { uuidv7 } from '@lpm.dev/neo.uuid'

const id = uuidv7()
// '019363e0-7c1a-7abc-8def-0123456789ab'
```

Calls without options use the package generator. If the clock stops or moves
backward, this generator keeps UUIDs strictly increasing.

Calls with options use a separate compatibility generator. These calls cannot
change the order of UUIDs from calls without options.

The options object supports these properties:

- `timestamp?: number` sets an integer timestamp from `0` through `281474976710655`.
- `randomBytes?: Uint8Array` supplies exactly 10 bytes for controlled tests.

Do not supply `randomBytes` from untrusted input. Do not use a weak random
source for production UUIDs.

### `createUuidV7Generator()`

`createUuidV7Generator()` returns a UUID v7 function with private monotonic
state. Use this function for tests, simulations, and independent import jobs.

```typescript
import { createUuidV7Generator } from '@lpm.dev/neo.uuid'

const generate = createUuidV7Generator()
const id = generate({
  timestamp: 1705312800000,
  randomBytes: new Uint8Array(10),
})
```

Monotonic order applies to one generator in one JavaScript realm. It does not
provide global order across processes or distributed systems.

### `uuidv5(name, namespace)`

`uuidv5()` returns a promise for a deterministic UUID v5 string. It uses the
SHA-1 algorithm that RFC 9562 requires for UUID v5.

```typescript
import { NAMESPACE_DNS, uuidv5 } from '@lpm.dev/neo.uuid'

const id = await uuidv5('example.com', NAMESPACE_DNS)
// 'cfbff0d1-9375-5685-968c-48ce8b15ae17'
```

The function accepts a namespace UUID string or a 16-byte `Uint8Array`.
Namespace strings use the same strict format as `parse()`. The name must be a
string.

### `uuidv5Sync(name, namespace)`

`uuidv5Sync()` provides the same output through a portable synchronous SHA-1
implementation. It works in the Node.js and browser builds.

```typescript
import { NAMESPACE_URL, uuidv5Sync } from '@lpm.dev/neo.uuid'

const id = uuidv5Sync('https://example.com', NAMESPACE_URL)
```

UUID v5 exposes equality between equal inputs. Do not use UUID v5 for
passwords, authentication, signatures, or integrity protection.

### `validate(uuid, version?)`

`validate()` returns `true` for a valid, hyphenated UUID string. Validation is
case-insensitive and does not remove whitespace.

```typescript
import { MAX, NIL, validate } from '@lpm.dev/neo.uuid'

validate('550e8400-e29b-41d4-a716-446655440000') // true
validate('550e8400-e29b-41d4-a716-446655440000', 4) // true
validate('550e8400e29b41d4a716446655440000') // false
validate(NIL, 0) // true
validate(MAX, 15) // true
validate('not-a-uuid') // false
```

The optional version value is `0` through `8`, or `15`. Values `0` and `15`
identify the RFC 9562 NIL and MAX forms.

The library generates versions 4, 5, and 7. Validation also accepts valid UUID
strings for versions 1, 2, 3, 6, and 8.

### `version(uuid)`

`version()` returns the version-field value for a valid UUID. It returns `null`
for invalid input.

```typescript
import { MAX, NIL, version } from '@lpm.dev/neo.uuid'

version('550e8400-e29b-41d4-a716-446655440000') // 4
version(NIL) // 0
version(MAX) // 15
version('not-a-uuid') // null
```

### `parse(uuid)`

`parse()` converts a valid, hyphenated UUID string to a 16-byte
`Uint8Array`. It throws an `Error` for invalid input.

```typescript
import { parse } from '@lpm.dev/neo.uuid'

const bytes = parse('00112233-4455-4677-8899-aabbccddeeff')
// Uint8Array(16) [0x00, 0x11, 0x22, 0x33, ...]
```

### `stringify(bytes)`

`stringify()` converts a 16-byte `Uint8Array` to a lowercase UUID string. If
the array length is not 16, it throws an `Error`.

```typescript
import { parse, stringify } from '@lpm.dev/neo.uuid'

const original = '550e8400-e29b-41d4-a716-446655440000'
const result = stringify(parse(original))
// result === original
```

### `extractTimestamp(uuid)` and `extractTimestampMs(uuid)`

These functions extract the first 48 bits from a valid UUID v7 string. They
return `null` for invalid strings and other UUID versions.

```typescript
import {
  extractTimestamp,
  extractTimestampMs,
  uuidv7,
} from '@lpm.dev/neo.uuid'

const id = uuidv7()
const date = extractTimestamp(id) // Date | null
const milliseconds = extractTimestampMs(id) // number | null

if (date !== null && milliseconds !== null) {
  console.log(date.toISOString(), milliseconds)
}
```

### Constants

```typescript
import {
  MAX,
  NIL,
  NAMESPACE_DNS,
  NAMESPACE_OID,
  NAMESPACE_URL,
  NAMESPACE_X500,
} from '@lpm.dev/neo.uuid'

NIL // '00000000-0000-0000-0000-000000000000'
MAX // 'ffffffff-ffff-ffff-ffff-ffffffffffff'
NAMESPACE_DNS // '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_URL // '6ba7b811-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_OID // '6ba7b812-9dad-11d1-80b4-00c04fd430c8'
NAMESPACE_X500 // '6ba7b814-9dad-11d1-80b4-00c04fd430c8'
```

### TypeScript types

The package exports `UUIDVersion` and `V7Options` for the current public
functions. It also exports the `V5Options` and `ValidationResult` shape types.
No current function uses those two shape types.

```typescript
import { uuidv4, version } from '@lpm.dev/neo.uuid'
import type { UUIDVersion, V7Options } from '@lpm.dev/neo.uuid'

const detectedVersion: UUIDVersion | null = version(uuidv4())
const options: V7Options = { timestamp: Date.now() }
```

## Tree shaking

The package declares `sideEffects: false`. Import only the functions that an
application uses.

```typescript
import { uuidv4 } from '@lpm.dev/neo.uuid'
```

The namespace import exposes all public functions and constants:

```typescript
import * as uuid from '@lpm.dev/neo.uuid'
```

Actual bundle size depends on the bundler, target, and selected imports.

## Runtime compatibility

The Node.js build supports Node.js 18 and later versions. If Web Crypto is not
global, the Node.js build uses `node:crypto`.

The browser export contains no Node.js built-ins. A browser must provide these
Web Crypto functions:

- `crypto.randomUUID()` for UUID v4.
- `crypto.getRandomValues()` for UUID v7.
- `crypto.subtle.digest()` with SHA-1 for asynchronous UUID v5.

The synchronous UUID v5 function does not use a runtime crypto module. It
implements the SHA-1 operation in portable JavaScript.

## Security

- UUIDs are identifiers, not secrets or authorization tokens.
- UUID v7 exposes its creation timestamp with millisecond precision.
- UUID v5 is deterministic and uses SHA-1 because RFC 9562 requires it.
- Custom v7 random bytes are for controlled tests.
- Authorization must not depend only on possession of a UUID.

## Migration from `uuid`

No-argument string generation has a direct function-name mapping.

Before:

```typescript
import { v4 as uuidv4, v7 as uuidv7 } from 'uuid'
```

After:

```typescript
import { uuidv4, uuidv7 } from '@lpm.dev/neo.uuid'
```

Other APIs have these differences:

| `uuid` API | `neo.uuid` API | Difference |
| --- | --- | --- |
| `v4()` | `uuidv4()` | neo.uuid returns strings and has no buffer-output arguments. |
| `v7()` | `uuidv7()` | No-option calls map directly. The option names and state model differ. |
| `v5()` | `uuidv5Sync()` | Both functions are synchronous. neo.uuid accepts string names, not byte-array names. |
| `v5()` | `uuidv5()` | The neo.uuid function returns a promise. |
| `validate()` | `validate()` | neo.uuid adds optional version validation and types the input as `string`. |
| `version()` | `version()` | neo.uuid returns `null` for invalid input instead of throwing. |
| `parse()` | `parse()` | Valid inputs map directly. Error messages are not part of the compatibility contract. |
| `stringify()` | `stringify()` | neo.uuid requires an array of length 16 and has no offset argument. |

The package does not generate UUID versions 1, 2, 3, 6, or 8. If an
application must generate one of these versions, keep `uuid`.

See [.lpm/skills/migrate-from-uuid.md](./.lpm/skills/migrate-from-uuid.md) for a
complete migration procedure.

## Performance

See [BENCHMARKS.md](./BENCHMARKS.md) for the method, current measurements, and
benchmark limits.

## Development

Install the locked dependencies:

```sh
lpm install --frozen-lockfile
```

Run the release validation:

```sh
lpm run release:check
```

Run the serial benchmark suite:

```sh
lpm run bench
```

## License

MIT
