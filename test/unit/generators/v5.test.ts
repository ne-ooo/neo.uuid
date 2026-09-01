import { describe, it, expect } from 'vitest'
import { runInNewContext } from 'node:vm'
import { uuidv5, uuidv5Sync } from '../../../src/generators/v5.js'
import {
  MAX,
  NIL,
  NAMESPACE_DNS,
  NAMESPACE_URL,
  NAMESPACE_OID,
  NAMESPACE_X500,
} from '../../../src/utils/constants.js'

describe('uuidv5', () => {
  describe('format validation', () => {
    it('should generate valid UUID format', async () => {
      const uuid = await uuidv5('example.com', NAMESPACE_DNS)

      // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      expect(uuid).toMatch(uuidRegex)
    })

    it('should generate lowercase UUID', async () => {
      const uuid = await uuidv5('test', NAMESPACE_DNS)

      expect(uuid).toBe(uuid.toLowerCase())
    })

    it('should have correct length', async () => {
      const uuid = await uuidv5('test', NAMESPACE_DNS)

      // 36 characters total (32 hex + 4 hyphens)
      expect(uuid.length).toBe(36)
    })
  })

  describe('version and variant', () => {
    it('should have version 5', async () => {
      const uuid = await uuidv5('test', NAMESPACE_DNS)

      // Version is in position 14 (0-indexed)
      const versionChar = uuid[14]
      expect(versionChar).toBe('5')
    })

    it('should have RFC 4122 variant', async () => {
      const uuid = await uuidv5('test', NAMESPACE_DNS)

      // Variant is in position 19 (0-indexed)
      // Should be 8, 9, a, or b (binary 10xx)
      const variantChar = uuid[19]
      expect(['8', '9', 'a', 'b']).toContain(variantChar)
    })
  })

  describe('determinism', () => {
    it('should generate same UUID for same input', async () => {
      const uuid1 = await uuidv5('example.com', NAMESPACE_DNS)
      const uuid2 = await uuidv5('example.com', NAMESPACE_DNS)

      expect(uuid1).toBe(uuid2)
    })

    it('should generate different UUID for different name', async () => {
      const uuid1 = await uuidv5('example.com', NAMESPACE_DNS)
      const uuid2 = await uuidv5('different.com', NAMESPACE_DNS)

      expect(uuid1).not.toBe(uuid2)
    })

    it('should generate different UUID for different namespace', async () => {
      const uuid1 = await uuidv5('example.com', NAMESPACE_DNS)
      const uuid2 = await uuidv5('example.com', NAMESPACE_URL)

      expect(uuid1).not.toBe(uuid2)
    })

    it('should be reproducible across multiple calls', async () => {
      const uuids: string[] = []

      for (let i = 0; i < 10; i++) {
        uuids.push(await uuidv5('test', NAMESPACE_DNS))
      }

      // All should be identical
      const unique = new Set(uuids)
      expect(unique.size).toBe(1)
    })
  })

  describe('namespace constants', () => {
    it('should work with NAMESPACE_DNS', async () => {
      const uuid = await uuidv5('example.com', NAMESPACE_DNS)

      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
    })

    it('should work with NAMESPACE_URL', async () => {
      const uuid = await uuidv5('https://example.com', NAMESPACE_URL)

      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
    })

    it('should work with NAMESPACE_OID', async () => {
      const uuid = await uuidv5('1.2.3.4', NAMESPACE_OID)

      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
    })

    it('should work with NAMESPACE_X500', async () => {
      const uuid = await uuidv5('CN=example', NAMESPACE_X500)

      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
    })
  })

  describe('name variations', () => {
    it('should handle empty string name', async () => {
      const uuid1 = await uuidv5('', NAMESPACE_DNS)
      const uuid2 = await uuidv5('', NAMESPACE_DNS)

      expect(uuid1).toBe(uuid2)
      expect(uuid1[14]).toBe('5')
    })

    it('should handle long name', async () => {
      const longName = 'a'.repeat(1000)
      const uuid = await uuidv5(longName, NAMESPACE_DNS)

      expect(uuid[14]).toBe('5')
    })

    it('should handle special characters', async () => {
      const uuid = await uuidv5('hello@世界.com', NAMESPACE_DNS)

      expect(uuid[14]).toBe('5')
    })

    it('should handle unicode', async () => {
      const uuid1 = await uuidv5('emoji: 😀', NAMESPACE_DNS)
      const uuid2 = await uuidv5('emoji: 😀', NAMESPACE_DNS)

      expect(uuid1).toBe(uuid2)
    })

    it('should reject non-string names instead of coercing them', async () => {
      const invalidNames = [undefined, null, 1, [], {}]

      for (const name of invalidNames) {
        expect(() =>
          uuidv5Sync(name as unknown as string, NAMESPACE_DNS)
        ).toThrow('UUID v5 name must be a string')
        await expect(
          uuidv5(name as unknown as string, NAMESPACE_DNS)
        ).rejects.toThrow('UUID v5 name must be a string')
      }
    })
  })

  describe('namespace as bytes', () => {
    it('should accept namespace as Uint8Array', async () => {
      // Parse namespace string to bytes
      const namespaceBytes = new Uint8Array([
        0x6b, 0xa7, 0xb8, 0x10, 0x9d, 0xad, 0x11, 0xd1, 0x80, 0xb4, 0x00,
        0xc0, 0x4f, 0xd4, 0x30, 0xc8,
      ]) // NAMESPACE_DNS

      const uuid = await uuidv5('example.com', namespaceBytes)

      expect(uuid[14]).toBe('5')
    })

    it('should accept a namespace Uint8Array from another realm', async () => {
      const namespaceBytes = runInNewContext(`
        new Uint8Array([
          0x6b, 0xa7, 0xb8, 0x10, 0x9d, 0xad, 0x11, 0xd1,
          0x80, 0xb4, 0x00, 0xc0, 0x4f, 0xd4, 0x30, 0xc8
        ])
      `) as Uint8Array

      expect(uuidv5Sync('example.com', namespaceBytes)).toBe(
        'cfbff0d1-9375-5685-968c-48ce8b15ae17'
      )
      await expect(uuidv5('example.com', namespaceBytes)).resolves.toBe(
        'cfbff0d1-9375-5685-968c-48ce8b15ae17'
      )
    })

    it('should produce same result with bytes or string namespace', async () => {
      const namespaceBytes = new Uint8Array([
        0x6b, 0xa7, 0xb8, 0x10, 0x9d, 0xad, 0x11, 0xd1, 0x80, 0xb4, 0x00,
        0xc0, 0x4f, 0xd4, 0x30, 0xc8,
      ]) // NAMESPACE_DNS

      const uuidFromString = await uuidv5('test', NAMESPACE_DNS)
      const uuidFromBytes = await uuidv5('test', namespaceBytes)

      expect(uuidFromString).toBe(uuidFromBytes)
    })

    it('should preserve case-insensitive parsing for standard namespaces', async () => {
      const uppercaseNamespace = NAMESPACE_DNS.toUpperCase()

      expect(await uuidv5('test', uppercaseNamespace)).toBe(
        await uuidv5('test', NAMESPACE_DNS)
      )
      expect(uuidv5Sync('test', uppercaseNamespace)).toBe(
        uuidv5Sync('test', NAMESPACE_DNS)
      )
    })

    it('should reject namespaces that are not exactly 16 bytes', async () => {
      for (const length of [0, 1, 15, 17]) {
        await expect(uuidv5('test', new Uint8Array(length))).rejects.toThrow(
          `namespace must be exactly 16 bytes, got ${length}`
        )
      }
    })

    it('should reject namespaces with a shadowed length property', async () => {
      for (const actualLength of [1, 17]) {
        const namespace = new Uint8Array(actualLength)
        Object.defineProperty(namespace, 'length', { value: 16 })

        expect(() => uuidv5Sync('test', namespace)).toThrow(
          `namespace must be exactly 16 bytes, got ${actualLength}`
        )
        await expect(uuidv5('test', namespace)).rejects.toThrow(
          `namespace must be exactly 16 bytes, got ${actualLength}`
        )
      }
    })

    it('should reject non-Uint8Array namespace values', async () => {
      await expect(
        uuidv5('test', new Int8Array(16) as unknown as Uint8Array)
      ).rejects.toThrow('namespace must be a UUID string or Uint8Array')
    })

    it('should accept NIL and MAX as special UUID namespaces', async () => {
      for (const namespace of [NIL, MAX]) {
        const asyncUuid = await uuidv5('test', namespace)
        const syncUuid = uuidv5Sync('test', namespace)

        expect(asyncUuid).toBe(syncUuid)
        expect(asyncUuid[14]).toBe('5')
      }
    })
  })
})

describe('uuidv5Sync', () => {
  describe('synchronous generation', () => {
    it('should generate UUID v5 synchronously', () => {
      const uuid = uuidv5Sync('example.com', NAMESPACE_DNS)

      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
      expect(uuid[14]).toBe('5')
    })

    it('should match async version', async () => {
      const syncUuid = uuidv5Sync('test', NAMESPACE_DNS)
      const asyncUuid = await uuidv5('test', NAMESPACE_DNS)

      expect(syncUuid).toBe(asyncUuid)
    })

    it('should match the known DNS namespace vector', () => {
      expect(uuidv5Sync('example.com', NAMESPACE_DNS)).toBe(
        'cfbff0d1-9375-5685-968c-48ce8b15ae17'
      )
    })

    it('should match the async implementation across SHA-1 block sizes', async () => {
      const names = [
        '',
        'a',
        'a'.repeat(39),
        'a'.repeat(40),
        'a'.repeat(41),
        'a'.repeat(1000),
        'emoji: 😀',
      ]

      for (const name of names) {
        expect(uuidv5Sync(name, NAMESPACE_DNS)).toBe(
          await uuidv5(name, NAMESPACE_DNS)
        )
      }
    })

    it('should preserve namespace validation errors', () => {
      expect(() => uuidv5Sync('test', 'not-a-uuid')).toThrow(
        /^Invalid UUID$/
      )
    })

    it('should reject namespaces that are not exactly 16 bytes', () => {
      for (const length of [0, 1, 15, 17]) {
        expect(() => uuidv5Sync('test', new Uint8Array(length))).toThrow(
          `namespace must be exactly 16 bytes, got ${length}`
        )
      }
    })

    it('should be deterministic', () => {
      const uuid1 = uuidv5Sync('example.com', NAMESPACE_DNS)
      const uuid2 = uuidv5Sync('example.com', NAMESPACE_DNS)

      expect(uuid1).toBe(uuid2)
    })

    it('should work with all namespace constants', () => {
      const uuidDns = uuidv5Sync('test', NAMESPACE_DNS)
      const uuidUrl = uuidv5Sync('test', NAMESPACE_URL)
      const uuidOid = uuidv5Sync('test', NAMESPACE_OID)
      const uuidX500 = uuidv5Sync('test', NAMESPACE_X500)

      // All should be valid v5 UUIDs
      expect(uuidDns[14]).toBe('5')
      expect(uuidUrl[14]).toBe('5')
      expect(uuidOid[14]).toBe('5')
      expect(uuidX500[14]).toBe('5')

      // All should be different
      const unique = new Set([uuidDns, uuidUrl, uuidOid, uuidX500])
      expect(unique.size).toBe(4)
    })
  })
})
