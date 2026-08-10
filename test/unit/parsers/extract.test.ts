import { beforeEach, describe, it, expect } from 'vitest'
import { extractTimestamp, extractTimestampMs } from '../../../src/parsers/extract.js'
import { uuidv4 } from '../../../src/generators/v4.js'
import { createUuidV7Generator } from '../../../src/generators/v7.js'

let generateV7: ReturnType<typeof createUuidV7Generator>

beforeEach(() => {
  generateV7 = createUuidV7Generator()
})

describe('extractTimestamp', () => {
  describe('UUID v7', () => {
    it('should extract timestamp from UUID v7', () => {
      const now = Date.now()
      const uuid = generateV7({ timestamp: now })

      const extracted = extractTimestamp(uuid)

      expect(extracted).toBeInstanceOf(Date)
      expect(extracted!.getTime()).toBe(now)
    })

    it('should extract timestamp with millisecond precision', () => {
      const timestamp = Date.parse('2025-01-15T12:00:00.123Z')
      const uuid = generateV7({ timestamp })

      const extracted = extractTimestamp(uuid)

      expect(extracted!.getTime()).toBe(timestamp)
      expect(extracted!.toISOString()).toBe('2025-01-15T12:00:00.123Z')
    })

    it('should extract timestamp at Unix epoch', () => {
      const uuid = generateV7({ timestamp: 0 })

      const extracted = extractTimestamp(uuid)

      expect(extracted!.getTime()).toBe(0)
      expect(extracted!.toISOString()).toBe('1970-01-01T00:00:00.000Z')
    })

    it('should extract timestamp from far future', () => {
      // Year 3000
      const timestamp = Date.parse('3000-01-01T00:00:00.000Z')
      const uuid = generateV7({ timestamp })

      const extracted = extractTimestamp(uuid)

      expect(extracted!.getTime()).toBe(timestamp)
    })

    it('should handle current time accurately', () => {
      const beforeMs = Date.now()
      const uuid = generateV7()
      const afterMs = Date.now()

      const extracted = extractTimestamp(uuid)

      expect(extracted!.getTime()).toBeGreaterThanOrEqual(beforeMs)
      expect(extracted!.getTime()).toBeLessThanOrEqual(afterMs + 1)
    })
  })

  describe('non-v7 UUIDs', () => {
    it('should return null for UUID v4', () => {
      const uuid = uuidv4()

      const extracted = extractTimestamp(uuid)

      expect(extracted).toBe(null)
    })

    it('should return null for static UUID v4', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'

      const extracted = extractTimestamp(uuid)

      expect(extracted).toBe(null)
    })

    it('should return null for UUID v1', () => {
      const uuid = '550e8400-e29b-11d4-a716-446655440000'

      const extracted = extractTimestamp(uuid)

      expect(extracted).toBe(null)
    })

    it('should return null for invalid UUID', () => {
      const extracted = extractTimestamp('not-a-uuid')

      expect(extracted).toBe(null)
    })
  })
})

describe('extractTimestampMs', () => {
  describe('UUID v7', () => {
    it('should extract timestamp as milliseconds', () => {
      const now = Date.now()
      const uuid = generateV7({ timestamp: now })

      const extracted = extractTimestampMs(uuid)

      expect(extracted).toBe(now)
    })

    it('should extract exact timestamp', () => {
      const timestamp = 1737028800123 // 2025-01-16T12:00:00.123Z
      const uuid = generateV7({ timestamp })

      const extracted = extractTimestampMs(uuid)

      expect(extracted).toBe(timestamp)
    })

    it('should extract a timestamp from an uppercase UUID', () => {
      const timestamp = 1737028800123
      const uuid = generateV7({ timestamp }).toUpperCase()

      expect(extractTimestampMs(uuid)).toBe(timestamp)
    })

    it('should extract timestamp at epoch', () => {
      const uuid = generateV7({ timestamp: 0 })

      const extracted = extractTimestampMs(uuid)

      expect(extracted).toBe(0)
    })

    it('should extract large timestamp', () => {
      const timestamp = 32503680000000 // Year 3000
      const uuid = generateV7({ timestamp })

      const extracted = extractTimestampMs(uuid)

      expect(extracted).toBe(timestamp)
    })

    it('should match extractTimestamp().getTime()', () => {
      const uuid = generateV7()

      const asDate = extractTimestamp(uuid)
      const asMs = extractTimestampMs(uuid)

      expect(asMs).toBe(asDate!.getTime())
    })
  })

  describe('non-v7 UUIDs', () => {
    it('should return null for UUID v4', () => {
      const uuid = uuidv4()

      const extracted = extractTimestampMs(uuid)

      expect(extracted).toBe(null)
    })

    it('should return null for invalid UUID', () => {
      const extracted = extractTimestampMs('not-a-uuid')

      expect(extracted).toBe(null)
    })

    it('should return null for empty string', () => {
      const extracted = extractTimestampMs('')

      expect(extracted).toBe(null)
    })
  })

  describe('edge cases', () => {
    it('should handle UUIDs generated in same millisecond', () => {
      const timestamp = Date.now()

      const uuid1 = generateV7({ timestamp })
      const uuid2 = generateV7({ timestamp })
      const uuid3 = generateV7({ timestamp })

      const ts1 = extractTimestampMs(uuid1)
      const ts2 = extractTimestampMs(uuid2)
      const ts3 = extractTimestampMs(uuid3)

      // All should have same timestamp
      expect(ts1).toBe(timestamp)
      expect(ts2).toBe(timestamp)
      expect(ts3).toBe(timestamp)
    })

    it('should correctly extract from sequential UUIDs', () => {
      const timestamps = [1000, 2000, 3000, 4000, 5000]

      for (const ts of timestamps) {
        const uuid = generateV7({ timestamp: ts })
        const extracted = extractTimestampMs(uuid)

        expect(extracted).toBe(ts)
      }
    })
  })
})
