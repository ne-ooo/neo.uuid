import { describe, it, expect } from 'vitest'
import { uuidv4 } from '../../../src/generators/v4.js'

describe('uuidv4', () => {
  describe('format validation', () => {
    it('should generate valid UUID format', () => {
      const uuid = uuidv4()

      // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      expect(uuid).toMatch(uuidRegex)
    })

    it('should generate lowercase UUID', () => {
      const uuid = uuidv4()

      expect(uuid).toBe(uuid.toLowerCase())
    })

    it('should have correct length', () => {
      const uuid = uuidv4()

      // 36 characters total (32 hex + 4 hyphens)
      expect(uuid.length).toBe(36)
    })
  })

  describe('version and variant', () => {
    it('should have version 4', () => {
      const uuid = uuidv4()

      // Version is in position 14 (0-indexed)
      const versionChar = uuid[14]
      expect(versionChar).toBe('4')
    })

    it('should have RFC 4122 variant', () => {
      const uuid = uuidv4()

      // Variant is in position 19 (0-indexed)
      // Should be 8, 9, a, or b (binary 10xx)
      const variantChar = uuid[19]
      expect(['8', '9', 'a', 'b']).toContain(variantChar)
    })
  })

  describe('uniqueness', () => {
    it('should generate unique UUIDs', () => {
      const uuid1 = uuidv4()
      const uuid2 = uuidv4()

      expect(uuid1).not.toBe(uuid2)
    })

    it('should generate 10,000 unique UUIDs', () => {
      const uuids = new Set<string>()

      for (let i = 0; i < 10000; i++) {
        uuids.add(uuidv4())
      }

      // All UUIDs should be unique (no collisions)
      expect(uuids.size).toBe(10000)
    })
  })

  describe('randomness', () => {
    it('should produce different UUIDs on consecutive calls', () => {
      const uuid1 = uuidv4()
      const uuid2 = uuidv4()
      const uuid3 = uuidv4()

      // All three should be different
      expect(uuid1).not.toBe(uuid2)
      expect(uuid2).not.toBe(uuid3)
      expect(uuid1).not.toBe(uuid3)
    })
  })
})
