# Performance Benchmarks

This document records the performance work for `@lpm.dev/neo.uuid` version
1.0.0. The results are measurements, not throughput guarantees.

## Performance changes

The baseline is one Node.js 26.5.0 run before the performance changes. The
optimized value is the median of three runs after each change.

| Operation | Baseline ops/s | Optimized ops/s | Change |
| --- | ---: | ---: | ---: |
| Parse a v4 UUID | 4,323,219 | 5,114,615 | +18% |
| Parse a v7 UUID | 4,439,855 | 5,767,729 | +30% |
| Extract a v7 timestamp in milliseconds | 3,265,520 | 9,176,535 | +181% |
| Validate a requested UUID version | 11,797,013 | 16,754,744 | +42% |
| Detect a UUID version | 12,173,833 | 15,594,734 | +28% |
| Generate a v7 UUID | 6,970,536 | 9,891,798 | +42% |
| Generate 100 v7 UUIDs in one millisecond | 84,211 | 127,216 | +51% |
| Generate a v5 UUID synchronously | 849,483 | 1,914,051 | +125% |

Small results can change with system load and V8 optimization. Use these
numbers to show the direction and size of each change.

## Library comparison

Two full Node.js 26.5.0 runs used the corrected benchmark method. The table
shows the measured range from these runs.

| Operation | neo.uuid | uuid 11.1.1 | Result |
| --- | ---: | ---: | --- |
| Generate a v7 UUID | 7.0M–9.9M ops/s | 3.4M–4.8M ops/s | neo.uuid was 2.06–2.07 times faster |
| Generate a v5 UUID synchronously | 1.7M–2.4M ops/s | 0.6M–0.9M ops/s | neo.uuid was 2.60–2.97 times faster |
| Parse a v4 UUID | 5.1M ops/s | 4.2M–4.7M ops/s | neo.uuid was 1.09–1.20 times faster |
| Parse a v7 UUID | 5.4M–5.8M ops/s | 3.5M–3.8M ops/s | neo.uuid was 1.40–1.64 times faster |
| Convert UUID bytes to a string | 30.3M–32.8M ops/s | 5.8M–6.2M ops/s | neo.uuid was 4.87–5.61 times faster |
| Detect a UUID version | 13.9M–15.6M ops/s | 12.5M–15.3M ops/s | Results were near parity |

The `validate(uuid)` function remains slower than the `uuid` package. The
strict expression also accepts the RFC 9562 NIL and MAX forms.

## Node.js 18 results

A selected run on Node.js 18.20.8 gave these results:

| Operation | neo.uuid | uuid 11.1.1 |
| --- | ---: | ---: |
| Generate a v7 UUID | 8,383,597 ops/s | 6,687,161 ops/s |
| Generate a v5 UUID synchronously | 2,016,378 ops/s | 696,913 ops/s |
| Parse a v4 UUID | 6,514,800 ops/s | 4,677,305 ops/s |
| Parse a v7 UUID | 5,872,893 ops/s | 4,352,486 ops/s |
| Extract a v7 timestamp in milliseconds | 8,712,981 ops/s | Not available |
| Detect a v4 UUID version | 14,719,823 ops/s | 14,970,520 ops/s |

## Implemented optimizations

- The parser decodes hexadecimal pairs without temporary string slices.
- Timestamp extraction validates once and parses only the timestamp fields.
- Version operations read the version character without a lowercase copy.
- The v7 generator reuses its private output buffer.
- The normal v7 path skips checks for caller-controlled options.
- The v7 generator does not create a random-byte slice for each UUID.
- The v5 generator reuses one `TextEncoder` and the standard namespace bytes.
- The v5 generator formats the SHA-1 digest without a 16-byte copy.
- The synchronous SHA-1 code reuses its word schedule and avoids `BigInt`.

These changes do not remove secure entropy, strict monotonic order, NIL and
MAX support, or runtime input checks for custom options.

## Benchmark method

Run all benchmarks with this command:

```sh
lpm run bench
```

The benchmark script uses one worker and does not run files in parallel. Each
case uses a 200 ms warmup and a 500 ms measurement period.

The generation benchmark compares synchronous v5 functions in one group. It
measures the asynchronous Web Crypto function in a separate group.

The same-millisecond v7 benchmark uses an isolated generator and a fixed
timestamp. This setup prevents shared package state from changing the result.

The native v4 benchmark imports `randomUUID` from `node:crypto`. This import
works on Node.js 18, where `globalThis.crypto` is not always available.

## Limits

- Microbenchmarks do not represent all applications.
- CPU load, power state, and V8 behavior can change the result.
- Async v5 throughput depends on the Web Crypto implementation.
- A result from one runtime does not predict a result from another runtime.
- Run the benchmarks on deployment hardware before a capacity decision.
