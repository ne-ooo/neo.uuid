# Performance Benchmarks

This document records measured performance for `@lpm.dev/neo.uuid` version
1.0.0. The results are snapshots, not throughput guarantees.

## Latest verified run

The table comes from one complete benchmark run on 2026-08-31 with Node.js
26.5.0 and Vitest 3.2.7. Every benchmark stores its result in an exported
module-level sink. This makes generated and parsed values observable and
prevents unused-result optimization from inflating the measurements.

| Operation | neo.uuid ops/s | uuid 11.1.1 ops/s | Result |
| --- | ---: | ---: | --- |
| Generate a v4 UUID | 11,380,205 | 12,424,734 | uuid was 1.09 times faster |
| Generate a v7 UUID | 10,281,129 | 4,690,711 | neo.uuid was 2.19 times faster |
| Generate a v5 UUID synchronously | 2,206,506 | 922,883 | neo.uuid was 2.39 times faster |
| Parse a v4 UUID | 3,894,418 | 5,022,004 | uuid was 1.29 times faster |
| Parse a v7 UUID | 3,605,306 | 4,487,255 | uuid was 1.24 times faster |
| Convert UUID bytes to a string | 8,099,645 | 6,001,281 | neo.uuid was 1.35 times faster |
| Parse and stringify a UUID | 2,823,953 | 2,895,631 | Results were near parity |
| Validate a v4 UUID | 17,336,483 | 21,079,425 | uuid was 1.22 times faster |
| Detect a v4 UUID version | 15,465,625 | 16,638,432 | uuid was 1.08 times faster |

The asynchronous Web Crypto v5 benchmark measured 105,086 operations per
second. The UUID v7 millisecond extractor measured 9,411,879 operations per
second in the full Vitest benchmark.

## Timestamp decoder change

`extractTimestampMs()` now decodes the six timestamp bytes directly. It does
not allocate two string slices or call `parseInt()`.

A separate consumed-result A/B check ran each implementation five times for
5,000,000 calls on Node.js 26.5.0. The previous implementation measured
12.9M-13.7M operations per second. The direct decoder measured 20.0M-20.8M
operations per second, an increase of approximately 51%-60% in that focused
check.

## Implemented optimizations

- The parser decodes hexadecimal pairs without temporary string slices.
- Timestamp extraction validates once and decodes the timestamp without
  temporary strings.
- Version operations read the version character without a lowercase copy.
- The v7 generator reuses its private output buffer.
- The normal v7 path skips checks for caller-controlled options.
- The v7 generator does not create a random-byte slice for each UUID.
- The v5 generator reuses one `TextEncoder` and the standard namespace bytes.
- The v5 generator formats the SHA-1 digest without a 16-byte copy.
- The synchronous SHA-1 code reuses its word schedule and avoids `BigInt`.

These changes do not remove secure entropy, strict monotonic order, NIL and
MAX support, or runtime input checks.

## Benchmark method

Run all benchmarks with this command:

```sh
lpm run bench
```

The benchmark script uses one worker and does not run files in parallel. Each
case uses a 200 ms warmup and a 500 ms measurement period. Every callback
assigns its result to an exported sink, including each operation inside the
high-volume loops.

The generation benchmark compares synchronous v5 functions in one group. It
measures the asynchronous Web Crypto function in a separate group.

The same-millisecond v7 benchmark uses an isolated generator and a fixed
timestamp. This setup prevents shared package state from changing the result.

The native v4 benchmark imports `randomUUID` from `node:crypto`. This import
works on Node.js 18, where `globalThis.crypto` is not always available.

## Limits

- Microbenchmarks do not represent all applications.
- One run is not a statistical performance guarantee.
- CPU load, power state, garbage collection, and V8 behavior can change the
  result.
- Async v5 throughput depends on the Web Crypto implementation.
- A result from one runtime does not predict a result from another runtime.
- Run the benchmarks on deployment hardware before a capacity decision.
