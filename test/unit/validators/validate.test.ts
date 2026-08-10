import { describe, it, expect } from 'vitest'
import { validate } from '../../../src/validators/validate.js'
import { uuidv4 } from '../../../src/generators/v4.js'
import { uuidv7 } from '../../../src/generators/v7.js'

describe('validate', () => {
  describe('valid UUIDs', () => {
    it('should validate UUID v4', () => {
      const uuid = uuidv4()

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 4)).toBe(true)
    })

    it('should validate UUID v7', () => {
      const uuid = uuidv7()

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 7)).toBe(true)
    })

    it('should validate static UUID v4', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 4)).toBe(true)
    })

    it('should validate static UUID v7', () => {
      const uuid = '018f3e7a-8c5a-7000-8000-123456789abc'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 7)).toBe(true)
    })

    it('should validate NIL UUID', () => {
      const uuid = '00000000-0000-0000-0000-000000000000'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 0)).toBe(true)
      expect(validate(uuid, 4)).toBe(false)
    })

    it('should validate MAX UUID', () => {
      const uuid = 'ffffffff-ffff-ffff-ffff-ffffffffffff'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 15)).toBe(true)
      expect(validate(uuid, 8)).toBe(false)
    })

    it('should validate uppercase MAX with its special version value', () => {
      const uuid = 'FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 15)).toBe(true)
      expect(validate(uuid, 8)).toBe(false)
    })
  })

  describe('version validation', () => {
    it('should reject UUID v4 when checking for v7', () => {
      const uuid = uuidv4()

      expect(validate(uuid, 7)).toBe(false)
    })

    it('should reject UUID v7 when checking for v4', () => {
      const uuid = uuidv7()

      expect(validate(uuid, 4)).toBe(false)
    })

    it('should validate version 1', () => {
      // Example v1 UUID
      const uuid = '550e8400-e29b-11d4-a716-446655440000'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 1)).toBe(true)
    })

    it('should validate version 5', () => {
      // Example v5 UUID
      const uuid = '550e8400-e29b-51d4-a716-446655440000'

      expect(validate(uuid)).toBe(true)
      expect(validate(uuid, 5)).toBe(true)
    })
  })

  describe('case insensitivity', () => {
    it('should validate uppercase UUID', () => {
      const uuid = '550E8400-E29B-41D4-A716-446655440000'

      expect(validate(uuid)).toBe(true)
    })

    it('should validate lowercase UUID', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'

      expect(validate(uuid)).toBe(true)
    })

    it('should validate mixed case UUID', () => {
      const uuid = '550e8400-E29B-41d4-A716-446655440000'

      expect(validate(uuid)).toBe(true)
    })
  })

  describe('invalid UUIDs', () => {
    it('should reject non-string input', () => {
      expect(validate(123 as any)).toBe(false)
      expect(validate(null as any)).toBe(false)
      expect(validate(undefined as any)).toBe(false)
      expect(validate({} as any)).toBe(false)
      expect(validate([] as any)).toBe(false)
    })

    it('should reject empty string', () => {
      expect(validate('')).toBe(false)
    })

    it('should reject UUID without hyphens', () => {
      const uuid = '550e8400e29b41d4a716446655440000'

      expect(validate(uuid)).toBe(false)
    })

    it('should reject UUID with wrong format', () => {
      expect(validate('not-a-uuid')).toBe(false)
      expect(validate('550e8400-e29b-41d4-a716')).toBe(false) // Too short
      expect(validate('550e8400-e29b-41d4-a716-446655440000-extra')).toBe(false) // Too long
    })

    it('should reject UUID with invalid characters', () => {
      const uuid = '550e8400-e29b-41d4-a716-44665544000g' // 'g' is invalid

      expect(validate(uuid)).toBe(false)
    })

    it('should reject non-special UUIDs with invalid versions', () => {
      expect(validate('550e8400-e29b-01d4-a716-446655440000')).toBe(false) // v0
      expect(validate('550e8400-e29b-91d4-a716-446655440000')).toBe(false) // v9
      expect(validate('ffffffff-ffff-ffff-bfff-ffffffffffff')).toBe(false) // v15
    })

    it('should reject UUID with invalid variant', () => {
      // Variant must be 8, 9, a, or b
      expect(validate('550e8400-e29b-41d4-0716-446655440000')).toBe(false) // Variant 0
      expect(validate('550e8400-e29b-41d4-f716-446655440000')).toBe(false) // Variant f
    })
  })

  describe('edge cases', () => {
    it('should handle whitespace', () => {
      expect(validate(' 550e8400-e29b-41d4-a716-446655440000')).toBe(false)
      expect(validate('550e8400-e29b-41d4-a716-446655440000 ')).toBe(false)
      expect(validate('550e8400-e29b-41d4-a716-446655440000\n')).toBe(false)
    })

    it('should reject UUID with extra hyphens', () => {
      expect(validate('550e-8400-e29b-41d4-a716-446655440000')).toBe(false)
    })
  })
})
