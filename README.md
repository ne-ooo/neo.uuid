# @lpm.dev/neo.uuid

`@lpm.dev/neo.uuid` generates, validates, parses, and formats RFC 9562 UUIDs in
Node.js and browsers.

## Features

- **UUID v4:** Generates random UUIDs with Web Crypto.
- **UUID v7:** Generates monotonic, time-ordered UUIDs within one generator and
  JavaScript realm.
- **UUID v5:** Generates deterministic UUIDs with asynchronous or synchronous
  SHA-1.
- **Validation:** Validates versions 1 through 8, NIL UUIDs, and MAX UUIDs.
- **Conversion:** Converts UUID strings to and from 16-byte arrays.
- **TypeScript support:** The package includes declaration files.
- **Dependency surface:** The package has no runtime dependencies.

## Install

Install the package with LPM:

```bash
lpm install @lpm.dev/neo.uuid
```

## Quick start

```typescript
import {
  extractTimestamp,
  NAMESPACE_DNS,
  uuidv4,
  uuidv5Sync,
  uuidv7,
  validate,
} from "@lpm.dev/neo.uuid";

const randomId = uuidv4();
const orderedId = uuidv7();
const dnsId = uuidv5Sync("example.com", NAMESPACE_DNS);

validate(randomId, 4); // true

const createdAt = extractTimestamp(orderedId);
if (createdAt !== null) {
  console.log(createdAt.toISOString());
}
```

## API

### `uuidv4(): string`

`uuidv4()` returns a lowercase RFC 9562 UUID v4 string. It uses
`crypto.randomUUID()` from the runtime Web Crypto implementation.

```typescript
import { uuidv4 } from "@lpm.dev/neo.uuid";

const id = uuidv4();
// "550e8400-e29b-41d4-a716-446655440000"
```

UUID v4 has `122` random bits. UUIDs are identifiers, not secrets.

### `uuidv7(options?): string`

`uuidv7()` returns a lowercase UUID v7 string. The first `48` bits contain a
Unix timestamp in milliseconds.

```typescript
import { uuidv7 } from "@lpm.dev/neo.uuid";

const id = uuidv7();
// "019363e0-7c1a-7abc-8def-0123456789ab"
```

Calls without options use the package generator. If the clock stops or moves
backward, this generator keeps UUIDs strictly increasing.

Calls with options use a separate compatibility generator. These calls cannot
change the order of UUIDs from calls without options.

The options object supports these properties:

- `timestamp?: number` sets an integer timestamp from `0` through
  `281474976710655`.
- `randomBytes?: Uint8Array` supplies exactly `10` bytes for controlled tests.

Do not supply `randomBytes` from untrusted input. Do not use a weak random
source for production UUIDs.

### `createUuidV7Generator(): (options?: V7Options) => string`

`createUuidV7Generator()` returns a UUID v7 function with private monotonic
state.

Use this function for tests, simulations, and independent import jobs.

```typescript
import { createUuidV7Generator } from "@lpm.dev/neo.uuid";

const generate = createUuidV7Generator();
const id = generate({
  timestamp: 1705312800000,
  randomBytes: new Uint8Array(10),
});
```

Monotonic order applies to one generator in one JavaScript realm. It does not
provide global order across processes or distributed systems.

### `uuidv5(name, namespace): Promise<string>`

`uuidv5()` returns a promise for a deterministic UUID v5 string. It uses the
SHA-1 algorithm that RFC 9562 requires.

```typescript
import { NAMESPACE_DNS, uuidv5 } from "@lpm.dev/neo.uuid";

const id = await uuidv5("example.com", NAMESPACE_DNS);
// "cfbff0d1-9375-5685-968c-48ce8b15ae17"
```

The namespace can be a UUID string or a 16-byte `Uint8Array`. Namespace strings
use the same strict format as `parse()`.

The name must be a string.

### `uuidv5Sync(name, namespace): string`

`uuidv5Sync()` provides the same output through a portable synchronous SHA-1
implementation.

```typescript
import { NAMESPACE_URL, uuidv5Sync } from "@lpm.dev/neo.uuid";

const id = uuidv5Sync("https://example.com", NAMESPACE_URL);
```

UUID v5 exposes equality between equal inputs. Do not use UUID v5 for passwords,
authentication, signatures, or integrity protection.

### `validate(uuid, version?): boolean`

`validate()` returns `true` for a valid, hyphenated UUID string. Validation is
case-insensitive and does not remove whitespace.

```typescript
import { MAX, NIL, validate } from "@lpm.dev/neo.uuid";

validate("550e8400-e29b-41d4-a716-446655440000"); // true
validate("550e8400-e29b-41d4-a716-446655440000", 4); // true
validate("550e8400e29b41d4a716446655440000"); // false
validate(NIL, 0); // true
validate(MAX, 15); // true
validate("not-a-uuid"); // false
```

The optional version is `0` through `8`, or `15`. Values `0` and `15` identify
the RFC 9562 NIL and MAX forms.

The package generates versions 4, 5, and 7. Validation also accepts valid
strings for versions 1, 2, 3, 6, and 8.

### `version(uuid): UUIDVersion | null`

`version()` returns the version-field value for a valid UUID. It returns `null`
for invalid input.

```typescript
import { MAX, NIL, version } from "@lpm.dev/neo.uuid";

version("550e8400-e29b-41d4-a716-446655440000"); // 4
version(NIL); // 0
version(MAX); // 15
version("not-a-uuid"); // null
```

### `parse(uuid): Uint8Array`

`parse()` converts a valid, hyphenated UUID string to a 16-byte `Uint8Array`.

**Throws:** `Error` for an invalid UUID string.

```typescript
import { parse } from "@lpm.dev/neo.uuid";

const bytes = parse("00112233-4455-4677-8899-aabbccddeeff");
// Uint8Array(16) [0x00, 0x11, 0x22, 0x33, ...]
```

### `stringify(bytes): string`

`stringify()` converts a 16-byte `Uint8Array` to a lowercase UUID string.

**Throws:** `TypeError` for another input type. If the byte length is not `16`,
it throws `Error`.

```typescript
import { parse, stringify } from "@lpm.dev/neo.uuid";

const original = "550e8400-e29b-41d4-a716-446655440000";
const result = stringify(parse(original));
// result === original
```

### `extractTimestampMs(uuid): number | null`

`extractTimestampMs()` returns the first `48` bits from a valid UUID v7 string
as Unix milliseconds.

It returns `null` for invalid strings and other UUID versions.

### `extractTimestamp(uuid): Date | null`

`extractTimestamp()` returns the UUID v7 timestamp as a `Date`. It returns
`null` for invalid strings and other UUID versions.

```typescript
import {
  extractTimestamp,
  extractTimestampMs,
  uuidv7,
} from "@lpm.dev/neo.uuid";

const id = uuidv7();
const date = extractTimestamp(id);
const milliseconds = extractTimestampMs(id);

if (date !== null && milliseconds !== null) {
  console.log(date.toISOString(), milliseconds);
}
```

### Constants

```typescript
import {
  MAX,
  NAMESPACE_DNS,
  NAMESPACE_OID,
  NAMESPACE_URL,
  NAMESPACE_X500,
  NIL,
} from "@lpm.dev/neo.uuid";

NIL; // "00000000-0000-0000-0000-000000000000"
MAX; // "ffffffff-ffff-ffff-ffff-ffffffffffff"
NAMESPACE_DNS; // "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
NAMESPACE_URL; // "6ba7b811-9dad-11d1-80b4-00c04fd430c8"
NAMESPACE_OID; // "6ba7b812-9dad-11d1-80b4-00c04fd430c8"
NAMESPACE_X500; // "6ba7b814-9dad-11d1-80b4-00c04fd430c8"
```

### TypeScript types

The package exports `UUIDVersion` and `V7Options` for the current public
functions.

It also exports the `V5Options` and `ValidationResult` shape types. No current
function uses these two shape types.

```typescript
import { uuidv4, version } from "@lpm.dev/neo.uuid";
import type { UUIDVersion, V7Options } from "@lpm.dev/neo.uuid";

const detectedVersion: UUIDVersion | null = version(uuidv4());
const options: V7Options = { timestamp: Date.now() };
```

## Behavior and limits

- UUID v4 uses `crypto.randomUUID()`.
- UUID v7 accepts timestamps from `0` through `281474976710655`.
- Custom UUID v7 random input must contain exactly `10` bytes.
- UUID parsing requires the hyphenated string format.
- UUID v7 monotonic state is local to one generator and JavaScript realm.

## Security

`@lpm.dev/neo.uuid` creates identifiers. It does not create secrets or
authorization tokens.

- UUID v7 exposes its creation timestamp with millisecond precision.
- UUID v5 is deterministic and uses SHA-1 because RFC 9562 requires it.
- Custom UUID v7 random bytes are for controlled tests.
- Authorization must not depend only on possession of a UUID.

## Migration from `uuid`

No-argument UUID v4 and v7 generation has a direct function-name mapping.

```diff
- import { v4 as uuidv4, v7 as uuidv7 } from "uuid";
+ import { uuidv4, uuidv7 } from "@lpm.dev/neo.uuid";
```

Other APIs have these differences:

| `uuid` API    | This package   | Difference                                                             |
| ------------- | -------------- | ---------------------------------------------------------------------- |
| `v4()`        | `uuidv4()`     | Returns a string and has no buffer-output arguments.                   |
| `v7()`        | `uuidv7()`     | No-option calls map directly. The option names and state model differ. |
| `v5()`        | `uuidv5Sync()` | Accepts string names, not byte-array names.                            |
| `v5()`        | `uuidv5()`     | Returns a promise.                                                     |
| `validate()`  | `validate()`   | Adds optional version validation and types the input as `string`.      |
| `version()`   | `version()`    | Returns `null` for invalid input instead of throwing.                  |
| `parse()`     | `parse()`      | Error messages are not part of the compatibility contract.             |
| `stringify()` | `stringify()`  | Requires a 16-byte `Uint8Array` and has no offset argument.            |

The package does not generate versions 1, 2, 3, 6, or 8. If the application
needs these versions, keep `uuid`.

See the [complete migration procedure](./.lpm/skills/migrate-from-uuid.md) for
more details.

Run the application tests after the migration.

## Performance

The repository contains reproducible benchmarks for UUID generation, validation,
and parsing.

See [BENCHMARKS.md](./BENCHMARKS.md) for the method, current results, and
limits.

Run the benchmark suite:

```bash
lpm run bench
```

Benchmark results depend on the runtime, computer, options, and input data.

## Runtime support

- **Node.js:** 18 or later
- **Browsers:** Browsers with the required Web Crypto functions
- **Module formats:** ESM, CommonJS, and browser ESM
- **TypeScript:** Declaration files are included

If Web Crypto is not global, the Node.js build uses `node:crypto`.

The browser build requires these functions:

- `crypto.randomUUID()` for UUID v4
- `crypto.getRandomValues()` for UUID v7
- `crypto.subtle.digest()` with SHA-1 for asynchronous UUID v5

The synchronous UUID v5 function implements SHA-1 in portable JavaScript. It
does not use a runtime crypto module.

## Development

Install the locked dependencies:

```bash
lpm install --frozen-lockfile
```

Run the release checks:

```bash
lpm run release:check
```

## License

MIT. See [LICENSE](./LICENSE).
