import { beforeEach, describe, it, expect, vi } from 'vitest'
import { runInNewContext } from 'node:vm'
import { createUuidV7Generator } from '../../../src/generators/v7.js'

let generate: ReturnType<typeof createUuidV7Generator>

beforeEach(() => {
  generate = createUuidV7Generator()
})

describe('uuidv7', () => {
  describe('format validation', () => {
    it('should generate valid UUID format', () => {
      const uuid = generate()

      // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      expect(uuid).toMatch(uuidRegex)
    })

    it('should generate lowercase UUID', () => {
      const uuid = generate()

      expect(uuid).toBe(uuid.toLowerCase())
    })

    it('should have correct length', () => {
      const uuid = generate()

      // 36 characters total (32 hex + 4 hyphens)
      expect(uuid.length).toBe(36)
    })
  })

  describe('version and variant', () => {
    it('should have version 7', () => {
      const uuid = generate()

      // Version is in position 14 (0-indexed)
      const versionChar = uuid[14]
      expect(versionChar).toBe('7')
    })

    it('should have RFC 4122 variant', () => {
      const uuid = generate()

      // Variant is in position 19 (0-indexed)
      // Should be 8, 9, a, or b (binary 10xx)
      const variantChar = uuid[19]
      expect(['8', '9', 'a', 'b']).toContain(variantChar)
    })
  })

  describe('timestamp accuracy', () => {
    it('should generate UUID with current timestamp', () => {
      const beforeMs = Date.now()
      const uuid = generate()
      const afterMs = Date.now()

      // Extract timestamp from UUID (first 48 bits / 12 hex chars)
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const timestampMs = parseInt(timestampHex, 16)

      // Timestamp should be between before and after
      expect(timestampMs).toBeGreaterThanOrEqual(beforeMs)
      expect(timestampMs).toBeLessThanOrEqual(afterMs + 1) // +1 for timing tolerance
    })

    it('should accept custom timestamp', () => {
      const customTimestamp = Date.parse('2025-01-15T00:00:00.000Z')
      const uuid = generate({ timestamp: customTimestamp })

      // Extract timestamp from UUID
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const extractedMs = parseInt(timestampHex, 16)

      expect(extractedMs).toBe(customTimestamp)
    })

    it('should handle timestamp at Unix epoch', () => {
      const uuid = generate({ timestamp: 0 })

      // Extract timestamp
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const extractedMs = parseInt(timestampHex, 16)

      expect(extractedMs).toBe(0)
    })

    it('should match the RFC 9562 UUID v7 test vector', () => {
      const uuid = generate({
        timestamp: 0x017f22e279b0,
        randomBytes: Uint8Array.from([
          0x0c,
          0xc3,
          0x18,
          0xc4,
          0xdc,
          0x0c,
          0x0c,
          0x07,
          0x39,
          0x8f,
        ]),
      })

      expect(uuid).toBe('017f22e2-79b0-7cc3-98c4-dc0c0c07398f')
    })
  })

  describe('lexicographic ordering', () => {
    it('should generate UUIDs in lexicographic order', () => {
      // Generate UUIDs with incrementing timestamps
      const uuid1 = generate({ timestamp: 1000 })
      const uuid2 = generate({ timestamp: 2000 })
      const uuid3 = generate({ timestamp: 3000 })

      // Later UUIDs should sort after earlier ones
      expect(uuid1 < uuid2).toBe(true)
      expect(uuid2 < uuid3).toBe(true)
      expect(uuid1 < uuid3).toBe(true)
    })

    it('should generate 100 sequential UUIDs in order', () => {
      const uuids: string[] = []

      for (let i = 0; i < 100; i++) {
        uuids.push(generate())
      }

      // Create sorted copy
      const sorted = [...uuids].sort()

      // Original should match sorted (monotonically increasing)
      expect(uuids).toEqual(sorted)
    })
  })

  describe('monotonicity within same millisecond', () => {
    it('should generate monotonically increasing UUIDs in same millisecond', () => {
      const timestamp = Date.now()

      // Generate multiple UUIDs with same timestamp
      const uuid1 = generate({ timestamp })
      const uuid2 = generate({ timestamp })
      const uuid3 = generate({ timestamp })

      // UUIDs should be strictly ordered
      expect(uuid1 < uuid2).toBe(true)
      expect(uuid2 < uuid3).toBe(true)
    })

    it('should handle 1000 UUIDs in same millisecond', () => {
      const timestamp = Date.now()
      const uuids: string[] = []

      // Generate 1000 UUIDs with same timestamp
      for (let i = 0; i < 1000; i++) {
        uuids.push(generate({ timestamp }))
      }

      // All should be unique
      const uniqueUuids = new Set(uuids)
      expect(uniqueUuids.size).toBe(1000)

      // All should be in order
      const sorted = [...uuids].sort()
      expect(uuids).toEqual(sorted)
    })

    it('should carry across the masked variant-bit boundary', () => {
      const timestamp = 3000
      const randomBytes = Uint8Array.from([
        0x0a,
        0xbb,
        0x3f,
        0xff,
        0xff,
        0xff,
        0xff,
        0xff,
        0xff,
        0xff,
      ])

      const uuid1 = generate({ timestamp, randomBytes })
      const uuid2 = generate({ timestamp })

      expect(uuid1).toBe('00000000-0bb8-7abb-bfff-ffffffffffff')
      expect(uuid2).toBe('00000000-0bb8-7abc-8000-000000000000')
      expect(uuid1 < uuid2).toBe(true)
    })

    it('should advance the logical timestamp when the 74-bit counter overflows', () => {
      const timestamp = 4000
      const maxCounter = Uint8Array.from([
        0x0f,
        0xff,
        0x3f,
        0xff,
        0xff,
        0xff,
        0xff,
        0xff,
        0xff,
        0xff,
      ])

      const uuid1 = generate({ timestamp, randomBytes: maxCounter })
      const uuid2 = generate({
        timestamp,
        randomBytes: new Uint8Array(10),
      })
      const timestamp2 = parseInt(uuid2.replaceAll('-', '').slice(0, 12), 16)

      expect(timestamp2).toBe(timestamp + 1)
      expect(uuid1 < uuid2).toBe(true)
    })
  })

  describe('clock rollback handling', () => {
    it('should handle clock rollback gracefully', () => {
      const laterTime = 2000
      const earlierTime = 1000

      // Generate UUID at later time
      const uuid1 = generate({ timestamp: laterTime })

      // Generate UUID at earlier time (clock rolled back)
      const uuid2 = generate({ timestamp: earlierTime })

      // Both should be valid UUIDs
      expect(uuid1).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      )
      expect(uuid2).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      )

      // The logical clock stays at the later value and advances the sequence.
      expect(uuid1).not.toBe(uuid2)
      expect(uuid1 < uuid2).toBe(true)
      expect(parseInt(uuid2.replaceAll('-', '').slice(0, 12), 16)).toBe(
        laterTime
      )
    })
  })

  describe('uniqueness', () => {
    it('should generate unique UUIDs', () => {
      const uuid1 = generate()
      const uuid2 = generate()

      expect(uuid1).not.toBe(uuid2)
    })

    it('should generate 10,000 unique UUIDs', () => {
      const uuids = new Set<string>()

      for (let i = 0; i < 10000; i++) {
        uuids.add(generate())
      }

      // All UUIDs should be unique (no collisions)
      expect(uuids.size).toBe(10000)
    })
  })

  describe('custom random bytes', () => {
    it('should accept custom random bytes', () => {
      const randomBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
      const timestamp = Date.now() + 100000 // Far in future to avoid state conflicts

      const uuid1 = generate({ timestamp, randomBytes })
      const uuid2 = generate({ timestamp, randomBytes: new Uint8Array(randomBytes) })

      // With same timestamp, second UUID should have incremented counter
      // (monotonicity guarantee)
      expect(uuid1).not.toBe(uuid2)
      expect(uuid1 < uuid2).toBe(true)
    })

    it('should accept random bytes from another JavaScript realm', () => {
      const randomBytes = runInNewContext('new Uint8Array(10)') as Uint8Array

      expect(generate({ timestamp: 0, randomBytes })).toBe(
        '00000000-0000-7000-8000-000000000000'
      )
    })

    it('should read the randomBytes option only once', () => {
      let reads = 0
      const options = {
        timestamp: 1,
        get randomBytes(): Uint8Array {
          reads += 1
          return reads === 1 ? new Uint8Array(10) : new Uint8Array(1)
        },
      }

      expect(generate(options)).toBe(
        '00000000-0001-7000-8000-000000000000'
      )
      expect(reads).toBe(1)
    })

    it('should use custom timestamp', () => {
      const timestamp = Date.parse('2025-01-15T12:00:00.000Z')
      const uuid = generate({ timestamp })

      // Extract timestamp from UUID (first 48 bits / 12 hex chars)
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const extractedMs = parseInt(timestampHex, 16)

      expect(extractedMs).toBe(timestamp)
    })

    it('should reject invalid timestamp and random byte inputs', () => {
      expect(() => generate({ timestamp: -1 })).toThrow(RangeError)
      expect(() => generate({ timestamp: 1.5 })).toThrow(RangeError)
      expect(() => generate({ timestamp: Number.NaN })).toThrow(RangeError)
      expect(() =>
        generate({ timestamp: 1, randomBytes: new Uint8Array(9) })
      ).toThrow('randomBytes must be exactly 10 bytes')
      expect(() =>
        generate({
          timestamp: 1,
          randomBytes: new Int8Array(10) as unknown as Uint8Array,
        })
      ).toThrow('randomBytes must be a Uint8Array')
      expect(() => generate(null as unknown as undefined)).toThrow(
        'options must be an object'
      )
      expect(() => generate([] as unknown as undefined)).toThrow(
        'options must be an object'
      )
    })

    it('should reject random bytes with a shadowed length property', () => {
      for (const actualLength of [1, 11]) {
        const randomBytes = new Uint8Array(actualLength)
        Object.defineProperty(randomBytes, 'length', { value: 10 })

        expect(() => generate({ timestamp: 1, randomBytes })).toThrow(
          `randomBytes must be exactly 10 bytes, got ${actualLength}`
        )
      }
    })

    it('should isolate option-driven state from the production singleton', async () => {
      vi.resetModules()
      const { uuidv7 } = await import('../../../src/generators/v7.js')
      const futureTimestamp = Date.now() + 60_000

      uuidv7({
        timestamp: futureTimestamp,
        randomBytes: new Uint8Array(10),
      })
      const productionUuid = uuidv7()
      const productionTimestamp = parseInt(
        productionUuid.replaceAll('-', '').slice(0, 12),
        16
      )

      expect(productionTimestamp).toBeLessThan(futureTimestamp)
    })
  })
})
