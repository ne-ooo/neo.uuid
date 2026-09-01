import { describe, it, expect } from 'vitest'
import { runInNewContext } from 'node:vm'
import { stringify } from '../../../src/parsers/stringify.js'
import { parse } from '../../../src/parsers/parse.js'
import { uuidv4 } from '../../../src/generators/v4.js'
import { uuidv7 } from '../../../src/generators/v7.js'

describe('stringify', () => {
  describe('valid byte arrays', () => {
    it('should convert bytes to UUID string', () => {
      const bytes = new Uint8Array([
        0x55, 0x0e, 0x84, 0x00, 0xe2, 0x9b, 0x41, 0xd4, 0xa7, 0x16, 0x44,
        0x66, 0x55, 0x44, 0x00, 0x00,
      ])

      const uuid = stringify(bytes)

      expect(uuid).toBe('550e8400-e29b-41d4-a716-446655440000')
    })

    it('should produce lowercase output', () => {
      const bytes = new Uint8Array([
        0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x4f, 0xff, 0xbf, 0xff, 0xff,
        0xff, 0xff, 0xff, 0xff, 0xff,
      ])

      const uuid = stringify(bytes)

      expect(uuid).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff')
      expect(uuid).toBe(uuid.toLowerCase())
    })

    it('should handle all zeros', () => {
      const bytes = new Uint8Array(16).fill(0)
      bytes[6] = 0x40 // Version 4
      bytes[8] = 0x80 // Variant

      const uuid = stringify(bytes)

      expect(uuid).toBe('00000000-0000-4000-8000-000000000000')
    })

    it('should handle all Fs', () => {
      const bytes = new Uint8Array(16).fill(0xff)
      bytes[6] = 0x4f // Version 4
      bytes[8] = 0xbf // Variant

      const uuid = stringify(bytes)

      expect(uuid).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff')
    })

    it('should accept a Uint8Array from another JavaScript realm', () => {
      const bytes = runInNewContext('new Uint8Array(16)') as Uint8Array

      expect(stringify(bytes)).toBe('00000000-0000-0000-0000-000000000000')
    })

    it('should use the intrinsic byte length instead of an own property', () => {
      const bytes = new Uint8Array(16)
      Object.defineProperty(bytes, 'length', { value: 1 })

      expect(stringify(bytes)).toBe('00000000-0000-0000-0000-000000000000')
    })
  })

  describe('roundtrip conversion', () => {
    it('should roundtrip parse -> stringify', () => {
      const original = '550e8400-e29b-41d4-a716-446655440000'
      const bytes = parse(original)
      const result = stringify(bytes)

      expect(result).toBe(original)
    })

    it('should roundtrip with generated UUID v4', () => {
      const original = uuidv4()
      const bytes = parse(original)
      const result = stringify(bytes)

      expect(result).toBe(original)
    })

    it('should roundtrip with generated UUID v7', () => {
      const original = uuidv7()
      const bytes = parse(original)
      const result = stringify(bytes)

      expect(result).toBe(original)
    })

    it('should roundtrip 100 UUIDs', () => {
      for (let i = 0; i < 100; i++) {
        const original = uuidv4()
        const bytes = parse(original)
        const result = stringify(bytes)

        expect(result).toBe(original)
      }
    })

    it('should roundtrip NIL and MAX UUIDs', () => {
      const specialUuids = [
        '00000000-0000-0000-0000-000000000000',
        'ffffffff-ffff-ffff-ffff-ffffffffffff',
      ]

      for (const uuid of specialUuids) {
        expect(stringify(parse(uuid))).toBe(uuid)
      }
    })
  })

  describe('error handling', () => {
    it('should throw if bytes length is not 16', () => {
      const bytes15 = new Uint8Array(15)
      const bytes17 = new Uint8Array(17)

      expect(() => stringify(bytes15)).toThrow('UUID must be exactly 16 bytes')
      expect(() => stringify(bytes17)).toThrow('UUID must be exactly 16 bytes')
    })

    it('should throw if bytes length is 0', () => {
      const bytes = new Uint8Array(0)

      expect(() => stringify(bytes)).toThrow('UUID must be exactly 16 bytes')
    })

    it('should reject arrays whose own length hides their intrinsic length', () => {
      for (const actualLength of [1, 17]) {
        const bytes = new Uint8Array(actualLength)
        Object.defineProperty(bytes, 'length', { value: 16 })

        expect(() => stringify(bytes)).toThrow(
          `UUID must be exactly 16 bytes, got ${actualLength}`
        )
      }
    })

    it('should use captured intrinsics after same-realm tampering', () => {
      const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype)
      const tagGetter = Object.getOwnPropertyDescriptor(
        typedArrayPrototype,
        Symbol.toStringTag
      )!.get!
      const lengthGetter = Object.getOwnPropertyDescriptor(
        typedArrayPrototype,
        'length'
      )!.get!
      const originalTagCall = Object.getOwnPropertyDescriptor(tagGetter, 'call')
      const originalLengthCall = Object.getOwnPropertyDescriptor(
        lengthGetter,
        'call'
      )
      const originalIsView = Object.getOwnPropertyDescriptor(
        ArrayBuffer,
        'isView'
      )!

      try {
        Object.defineProperty(tagGetter, 'call', {
          configurable: true,
          value: () => 'Uint8Array',
        })
        Object.defineProperty(lengthGetter, 'call', {
          configurable: true,
          value: () => 16,
        })
        Object.defineProperty(ArrayBuffer, 'isView', {
          configurable: true,
          value: () => true,
        })

        expect(() =>
          stringify(new Uint16Array(16) as unknown as Uint8Array)
        ).toThrow('UUID bytes must be a Uint8Array')

        const shortBytes = new Uint8Array(1)
        Object.defineProperty(shortBytes, 'length', { value: 16 })
        expect(() => stringify(shortBytes)).toThrow(
          'UUID must be exactly 16 bytes, got 1'
        )
      } finally {
        if (originalTagCall === undefined) {
          Reflect.deleteProperty(tagGetter, 'call')
        } else {
          Object.defineProperty(tagGetter, 'call', originalTagCall)
        }
        if (originalLengthCall === undefined) {
          Reflect.deleteProperty(lengthGetter, 'call')
        } else {
          Object.defineProperty(lengthGetter, 'call', originalLengthCall)
        }
        Object.defineProperty(ArrayBuffer, 'isView', originalIsView)
      }
    })

    it('should throw if input is not Uint8Array', () => {
      const tagSpoofedArray = new Uint16Array(16)
      Object.defineProperty(tagSpoofedArray, Symbol.toStringTag, {
        value: 'Uint8Array',
      })
      const invalidInputs = [
        [],
        new Array(16).fill(0),
        new Uint16Array(16),
        new Uint8ClampedArray(16),
        new DataView(new ArrayBuffer(16)),
        tagSpoofedArray,
        {},
        null,
      ]

      for (const input of invalidInputs) {
        expect(() => stringify(input as Uint8Array)).toThrow(
          'UUID bytes must be a Uint8Array'
        )
      }
    })
  })

  describe('format', () => {
    it('should have correct hyphen positions', () => {
      const bytes = new Uint8Array(16).fill(0xaa)
      bytes[6] = 0x4a // Version 4
      bytes[8] = 0xaa // Variant

      const uuid = stringify(bytes)

      // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
      expect(uuid[8]).toBe('-')
      expect(uuid[13]).toBe('-')
      expect(uuid[18]).toBe('-')
      expect(uuid[23]).toBe('-')
      expect(uuid.length).toBe(36)
    })

    it('should pad single hex digits with zero', () => {
      const bytes = new Uint8Array([
        0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x46, 0x07, 0x88, 0x09, 0x0a,
        0x0b, 0x0c, 0x0d, 0x0e, 0x0f,
      ])

      const uuid = stringify(bytes)

      // Should have leading zeros
      expect(uuid).toBe('00010203-0405-4607-8809-0a0b0c0d0e0f')
    })
  })
})
