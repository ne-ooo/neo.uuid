import { describe, it, expect } from 'vitest'
import { uuidv7 } from '../../../src/generators/v7.js'

describe('uuidv7', () => {
  describe('format validation', () => {
    it('should generate valid UUID format', () => {
      const uuid = uuidv7()

      // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      expect(uuid).toMatch(uuidRegex)
    })

    it('should generate lowercase UUID', () => {
      const uuid = uuidv7()

      expect(uuid).toBe(uuid.toLowerCase())
    })

    it('should have correct length', () => {
      const uuid = uuidv7()

      // 36 characters total (32 hex + 4 hyphens)
      expect(uuid.length).toBe(36)
    })
  })

  describe('version and variant', () => {
    it('should have version 7', () => {
      const uuid = uuidv7()

      // Version is in position 14 (0-indexed)
      const versionChar = uuid[14]
      expect(versionChar).toBe('7')
    })

    it('should have RFC 4122 variant', () => {
      const uuid = uuidv7()

      // Variant is in position 19 (0-indexed)
      // Should be 8, 9, a, or b (binary 10xx)
      const variantChar = uuid[19]
      expect(['8', '9', 'a', 'b']).toContain(variantChar)
    })
  })

  describe('timestamp accuracy', () => {
    it('should generate UUID with current timestamp', () => {
      const beforeMs = Date.now()
      const uuid = uuidv7()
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
      const uuid = uuidv7({ timestamp: customTimestamp })

      // Extract timestamp from UUID
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const extractedMs = parseInt(timestampHex, 16)

      expect(extractedMs).toBe(customTimestamp)
    })

    it('should handle timestamp at Unix epoch', () => {
      const uuid = uuidv7({ timestamp: 0 })

      // Extract timestamp
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const extractedMs = parseInt(timestampHex, 16)

      expect(extractedMs).toBe(0)
    })
  })

  describe('lexicographic ordering', () => {
    it('should generate UUIDs in lexicographic order', () => {
      // Generate UUIDs with incrementing timestamps
      const uuid1 = uuidv7({ timestamp: 1000 })
      const uuid2 = uuidv7({ timestamp: 2000 })
      const uuid3 = uuidv7({ timestamp: 3000 })

      // Later UUIDs should sort after earlier ones
      expect(uuid1 < uuid2).toBe(true)
      expect(uuid2 < uuid3).toBe(true)
      expect(uuid1 < uuid3).toBe(true)
    })

    it('should generate 100 sequential UUIDs in order', () => {
      const uuids: string[] = []

      for (let i = 0; i < 100; i++) {
        uuids.push(uuidv7())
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
      const uuid1 = uuidv7({ timestamp })
      const uuid2 = uuidv7({ timestamp })
      const uuid3 = uuidv7({ timestamp })

      // UUIDs should be strictly ordered
      expect(uuid1 < uuid2).toBe(true)
      expect(uuid2 < uuid3).toBe(true)
    })

    it('should handle 1000 UUIDs in same millisecond', () => {
      const timestamp = Date.now()
      const uuids: string[] = []

      // Generate 1000 UUIDs with same timestamp
      for (let i = 0; i < 1000; i++) {
        uuids.push(uuidv7({ timestamp }))
      }

      // All should be unique
      const uniqueUuids = new Set(uuids)
      expect(uniqueUuids.size).toBe(1000)

      // All should be in order
      const sorted = [...uuids].sort()
      expect(uuids).toEqual(sorted)
    })
  })

  describe('clock rollback handling', () => {
    it('should handle clock rollback gracefully', () => {
      const laterTime = 2000
      const earlierTime = 1000

      // Generate UUID at later time
      const uuid1 = uuidv7({ timestamp: laterTime })

      // Generate UUID at earlier time (clock rolled back)
      const uuid2 = uuidv7({ timestamp: earlierTime })

      // Both should be valid UUIDs
      expect(uuid1).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      )
      expect(uuid2).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      )

      // They should be different
      expect(uuid1).not.toBe(uuid2)
    })
  })

  describe('uniqueness', () => {
    it('should generate unique UUIDs', () => {
      const uuid1 = uuidv7()
      const uuid2 = uuidv7()

      expect(uuid1).not.toBe(uuid2)
    })

    it('should generate 10,000 unique UUIDs', () => {
      const uuids = new Set<string>()

      for (let i = 0; i < 10000; i++) {
        uuids.add(uuidv7())
      }

      // All UUIDs should be unique (no collisions)
      expect(uuids.size).toBe(10000)
    })
  })

  describe('custom random bytes', () => {
    it('should accept custom random bytes', () => {
      const randomBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
      const timestamp = Date.now() + 100000 // Far in future to avoid state conflicts

      const uuid1 = uuidv7({ timestamp, randomBytes })
      const uuid2 = uuidv7({ timestamp, randomBytes: new Uint8Array(randomBytes) })

      // With same timestamp, second UUID should have incremented counter
      // (monotonicity guarantee)
      expect(uuid1).not.toBe(uuid2)
      expect(uuid1 < uuid2).toBe(true)
    })

    it('should use custom timestamp', () => {
      const timestamp = Date.parse('2025-01-15T12:00:00.000Z')
      const uuid = uuidv7({ timestamp })

      // Extract timestamp from UUID (first 48 bits / 12 hex chars)
      const timestampHex = uuid.replace(/-/g, '').slice(0, 12)
      const extractedMs = parseInt(timestampHex, 16)

      expect(extractedMs).toBe(timestamp)
    })
  })
})
