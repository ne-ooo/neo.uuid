# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [0.1.0] - 2026-03-09

### Added

- **`uuidv4()`** — Generate a random UUID v4 (RFC 9562)
- **`uuidv7()`** — Generate a time-ordered UUID v7 (sortable, millisecond precision)
- **`uuidv5(name, namespace)`** — Generate a deterministic UUID v5 (SHA-1 hash)
- **`isUUID(str, version?)`** — Validate a UUID string
- **`parseUUID(str)`** — Parse a UUID string to a `Uint8Array`
- **`uuidToBytes(str)`** — Convert UUID string to byte array
- **`bytesToUUID(bytes)`** — Convert byte array to UUID string
- **`getUUIDVersion(str)`** — Detect UUID version (1-7)
- **`extractTimestamp(uuid)`** — Extract timestamp from UUID v7
- RFC 9562 compliant (May 2024 UUID specification)
- 10M+ ops/sec for UUID v4 generation
- 130+ tests with comprehensive coverage
- Zero runtime dependencies
- ESM + CJS dual output with TypeScript declaration files
- Tree-shakeable (`sideEffects: false`)
