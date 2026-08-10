import { describe, it, expect } from 'vitest'
import { version } from '../../../src/validators/version.js'
import { uuidv4 } from '../../../src/generators/v4.js'
import { uuidv7 } from '../../../src/generators/v7.js'

describe('version', () => {
  describe('version detection', () => {
    it('should detect version 4', () => {
      const uuid = uuidv4()

      expect(version(uuid)).toBe(4)
    })

    it('should detect version 7', () => {
      const uuid = uuidv7()

      expect(version(uuid)).toBe(7)
    })

    it('should detect version 1', () => {
      // Example v1 UUID
      const uuid = '550e8400-e29b-11d4-a716-446655440000'

      expect(version(uuid)).toBe(1)
    })

    it('should detect version 3', () => {
      // Example v3 UUID
      const uuid = '550e8400-e29b-31d4-a716-446655440000'

      expect(version(uuid)).toBe(3)
    })

    it('should detect version 5', () => {
      // Example v5 UUID
      const uuid = '550e8400-e29b-51d4-a716-446655440000'

      expect(version(uuid)).toBe(5)
    })

    it('should detect version 6', () => {
      // Example v6 UUID
      const uuid = '550e8400-e29b-61d4-a716-446655440000'

      expect(version(uuid)).toBe(6)
    })

    it('should detect version 8', () => {
      // Example v8 UUID
      const uuid = '550e8400-e29b-81d4-a716-446655440000'

      expect(version(uuid)).toBe(8)
    })
  })

  describe('invalid UUIDs', () => {
    it('should return null for invalid UUID', () => {
      expect(version('not-a-uuid')).toBe(null)
    })

    it('should return null for non-string input', () => {
      expect(version(123 as any)).toBe(null)
      expect(version(null as any)).toBe(null)
      expect(version(undefined as any)).toBe(null)
    })

    it('should return null for empty string', () => {
      expect(version('')).toBe(null)
    })

    it('should return null for UUID without hyphens', () => {
      const uuid = '550e8400e29b41d4a716446655440000'

      expect(version(uuid)).toBe(null)
    })

    it('should return version 0 for NIL UUID', () => {
      const uuid = '00000000-0000-0000-0000-000000000000'

      expect(version(uuid)).toBe(0)
    })

    it('should return version 15 for MAX UUID', () => {
      const uuid = 'ffffffff-ffff-ffff-ffff-ffffffffffff'

      expect(version(uuid)).toBe(15)
    })

    it('should return version 15 for uppercase MAX UUID', () => {
      const uuid = 'FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF'

      expect(version(uuid)).toBe(15)
    })
  })

  describe('case insensitivity', () => {
    it('should detect version from uppercase UUID', () => {
      const uuid = '550E8400-E29B-41D4-A716-446655440000'

      expect(version(uuid)).toBe(4)
    })

    it('should detect version from lowercase UUID', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'

      expect(version(uuid)).toBe(4)
    })

    it('should detect version from mixed case UUID', () => {
      const uuid = '550e8400-E29B-41d4-A716-446655440000'

      expect(version(uuid)).toBe(4)
    })
  })
})
