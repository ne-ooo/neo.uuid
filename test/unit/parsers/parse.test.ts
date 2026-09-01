import { describe, it, expect } from 'vitest'
import { parse } from '../../../src/parsers/parse.js'
import { uuidv4 } from '../../../src/generators/v4.js'

describe('parse', () => {
  describe('valid UUIDs', () => {
    it('should parse UUID v4 to bytes', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'
      const bytes = parse(uuid)

      expect(bytes).toBeInstanceOf(Uint8Array)
      expect(bytes.length).toBe(16)

      // Verify specific byte values
      expect(bytes[0]).toBe(0x55)
      expect(bytes[1]).toBe(0x0e)
      expect(bytes[2]).toBe(0x84)
      expect(bytes[3]).toBe(0x00)
    })

    it('should parse UUID v7 to bytes', () => {
      const uuid = '018f3e7a-8c5a-7000-8000-123456789abc'
      const bytes = parse(uuid)

      expect(bytes).toBeInstanceOf(Uint8Array)
      expect(bytes.length).toBe(16)
    })

    it('should parse dynamically generated UUID', () => {
      const uuid = uuidv4()
      const bytes = parse(uuid)

      expect(bytes).toBeInstanceOf(Uint8Array)
      expect(bytes.length).toBe(16)
    })

    it('should parse NIL and MAX UUIDs', () => {
      const nil = parse('00000000-0000-0000-0000-000000000000')
      const max = parse('ffffffff-ffff-ffff-ffff-ffffffffffff')

      expect(nil).toEqual(new Uint8Array(16))
      expect(max).toEqual(new Uint8Array(16).fill(0xff))
    })
  })

  describe('case insensitivity', () => {
    it('should parse uppercase UUID', () => {
      const uuid = '550E8400-E29B-41D4-A716-446655440000'
      const bytes = parse(uuid)

      expect(bytes.length).toBe(16)
      expect(bytes[0]).toBe(0x55)
    })

    it('should parse lowercase UUID', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'
      const bytes = parse(uuid)

      expect(bytes.length).toBe(16)
      expect(bytes[0]).toBe(0x55)
    })

    it('should parse mixed case UUID', () => {
      const uuid = '550e8400-E29B-41d4-A716-446655440000'
      const bytes = parse(uuid)

      expect(bytes.length).toBe(16)
      expect(bytes[0]).toBe(0x55)
    })
  })

  describe('error handling', () => {
    it('should throw on invalid UUID', () => {
      expect(() => parse('not-a-uuid')).toThrow('Invalid UUID')
    })

    it('should not retain invalid input in the error message', () => {
      expect(() => parse('sensitive-invalid-value')).toThrow(/^Invalid UUID$/)
    })

    it('should throw on UUID without hyphens', () => {
      const uuid = '550e8400e29b41d4a716446655440000'

      expect(() => parse(uuid)).toThrow('Invalid UUID')
    })

    it('should throw on empty string', () => {
      expect(() => parse('')).toThrow('Invalid UUID')
    })

    it('should throw on non-string input', () => {
      expect(() => parse(123 as any)).toThrow('Invalid UUID')
      expect(() => parse(null as any)).toThrow('Invalid UUID')
      expect(() => parse(undefined as any)).toThrow('Invalid UUID')
    })

    it('should throw on malformed UUID', () => {
      expect(() => parse('550e8400-e29b-41d4-a716')).toThrow('Invalid UUID')
      expect(() => parse('550e8400-e29b-41d4-a716-446655440000-extra')).toThrow(
        'Invalid UUID'
      )
    })
  })

  describe('byte values', () => {
    it('should correctly parse all byte values', () => {
      const uuid = '00112233-4455-4677-8899-aabbccddeeff'
      const bytes = parse(uuid)

      expect(bytes[0]).toBe(0x00)
      expect(bytes[1]).toBe(0x11)
      expect(bytes[2]).toBe(0x22)
      expect(bytes[3]).toBe(0x33)
      expect(bytes[4]).toBe(0x44)
      expect(bytes[5]).toBe(0x55)
      expect(bytes[6]).toBe(0x46)
      expect(bytes[7]).toBe(0x77)
      expect(bytes[8]).toBe(0x88)
      expect(bytes[9]).toBe(0x99)
      expect(bytes[10]).toBe(0xaa)
      expect(bytes[11]).toBe(0xbb)
      expect(bytes[12]).toBe(0xcc)
      expect(bytes[13]).toBe(0xdd)
      expect(bytes[14]).toBe(0xee)
      expect(bytes[15]).toBe(0xff)
    })

    it('should parse all zeros', () => {
      // Note: NIL UUID won't validate, but all-zeros with valid version will
      const uuid = '00000000-0000-4000-8000-000000000000'
      const bytes = parse(uuid)

      expect(bytes[0]).toBe(0)
      expect(bytes[1]).toBe(0)
      expect(bytes[6]).toBe(0x40) // Version 4
      expect(bytes[8]).toBe(0x80) // Variant
    })

    it('should parse all Fs', () => {
      const uuid = 'ffffffff-ffff-4fff-bfff-ffffffffffff'
      const bytes = parse(uuid)

      expect(bytes[0]).toBe(0xff)
      expect(bytes[15]).toBe(0xff)
    })
  })
})
