# Changelog

This file records the notable changes to this project.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Fixed

- Added a secure `node:crypto` fallback for Node.js 18. The browser bundle does
  not contain Node.js built-ins.
- Made `uuidv5Sync()` portable across ESM, CommonJS, and browser runtimes.
- Preserved original validation errors from synchronous UUID v5 generation.
- Rejected non-string UUID v5 names instead of silently coercing them.
- Accepted valid `Uint8Array` inputs from other JavaScript realms and rejected
  other length-compatible arrays in byte-only APIs.
- Used intrinsic typed-array lengths so shadowed properties cannot bypass exact
  byte requirements.
- Captured intrinsic invocation helpers so later same-realm method tampering
  cannot replace byte brand or length checks.
- Pre-bound typed-array getter invokers to keep hardened byte validation fast.
- Read UUID v7 option properties once so accessors cannot replace validated
  random bytes before generation.
- Removed caller-controlled UUID text from parse errors so caught errors do not
  retain unbounded input strings.
- Kept UUID v7 output strictly monotonic across clock rollback and counter carries.
- Added UUID v7 timestamp and random-byte input validation.
- Isolated option-driven UUID v7 state from the production singleton and exposed
  `createUuidV7Generator()` for deterministic generators.
- Required UUID v5 byte namespaces to contain exactly 16 bytes.
- Added consistent validation, parsing, and version detection for NIL and MAX.
- Corrected API names, examples, migration notes, compatibility claims, and
  performance data in the public documentation and package skills.
- Limited published LPM metadata to the package skill files.

### Security

- Documented that UUIDs are not authorization tokens, v7 exposes timestamps,
  and deterministic SHA-1-based v5 UUIDs are not security or integrity hashes.
- Pinned and checksum-verified the LPM installer used by CI.

### Performance

- Removed temporary string slices from UUID parsing.
- Removed duplicate validation and byte-array allocation from v7 timestamp extraction.
- Removed temporary string slices and `parseInt()` calls from v7 timestamp
  extraction.
- Removed lowercase string copies from version validation and detection.
- Reused private UUID v7 buffers and removed per-call random-byte slices.
- Reused UUID v5 encoding data and removed SHA-1 digest copies.
- Reused the synchronous SHA-1 word schedule and removed `BigInt` length encoding.
- Corrected the benchmark method for Node.js 18, synchronous v5, and isolated v7 state.
- Made every benchmark consume its result and refreshed the published numbers.

### Toolchain

- Upgraded the development tools to patched versions that support Node.js 18.
- Added separate type checks for the source, unit tests, and benchmarks.
- Added 90% coverage limits and one release gate for all package checks.
- Added a reproducible LPM lockfile and frozen installs in CI.
- Added CI release checks for Node.js 18 and Node.js 26.

## [0.1.0] - 2026-03-09

### Added

- Added `uuidv4()` for random UUID v4 generation.
- Added `uuidv7()` for time-ordered UUID v7 generation.
- Added `uuidv5()` and `uuidv5Sync()` for deterministic UUID v5 generation.
- Added `validate()` and `version()` for validation and version detection.
- Added `parse()` and `stringify()` for binary conversion.
- Added `extractTimestamp()` and `extractTimestampMs()` for UUID v7 timestamps.
- Added the NIL, MAX, DNS, URL, OID, and X.500 namespace constants.
- Added ESM and CommonJS builds with TypeScript declarations.
- Added tree-shaking metadata and zero runtime dependencies.
