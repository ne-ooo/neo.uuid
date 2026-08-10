import { describe } from 'vitest'
import { validate as uuidPackageValidate, version as uuidPackageVersion } from 'uuid'
import { uuidv4, uuidv7, validate, version } from '../../src/index.js'
import { benchmark } from './options.js'

describe('UUID Validation Performance', () => {
  const validV4 = uuidv4()
  const validV7 = uuidv7()
  const invalidUuid = 'not-a-uuid'

  describe('Format Validation', () => {
    benchmark('neo.uuid - validate v4', () => {
      validate(validV4)
    })

    benchmark('uuid package - validate v4', () => {
      uuidPackageValidate(validV4)
    })

    benchmark('neo.uuid - validate v7', () => {
      validate(validV7)
    })

    benchmark('uuid package - validate v7', () => {
      uuidPackageValidate(validV7)
    })

    benchmark('neo.uuid - validate invalid', () => {
      validate(invalidUuid)
    })

    benchmark('uuid package - validate invalid', () => {
      uuidPackageValidate(invalidUuid)
    })
  })

  describe('Version Validation', () => {
    benchmark('neo.uuid - validate(uuid, 4)', () => {
      validate(validV4, 4)
    })

    benchmark('neo.uuid - validate(uuid, 7)', () => {
      validate(validV7, 7)
    })
  })

  describe('Version Detection', () => {
    benchmark('neo.uuid - version(v4)', () => {
      version(validV4)
    })

    benchmark('uuid package - version(v4)', () => {
      uuidPackageVersion(validV4)
    })

    benchmark('neo.uuid - version(v7)', () => {
      version(validV7)
    })

    benchmark('uuid package - version(v7)', () => {
      uuidPackageVersion(validV7)
    })
  })

  describe('High-Volume Validation', () => {
    const uuids = Array.from({ length: 1000 }, () => uuidv4())

    benchmark('neo.uuid - validate 1000 UUIDs', () => {
      uuids.forEach((uuid) => validate(uuid))
    })

    benchmark('uuid package - validate 1000 UUIDs', () => {
      uuids.forEach((uuid) => uuidPackageValidate(uuid))
    })

    benchmark('neo.uuid - version detect 1000 UUIDs', () => {
      uuids.forEach((uuid) => version(uuid))
    })

    benchmark('uuid package - version detect 1000 UUIDs', () => {
      uuids.forEach((uuid) => uuidPackageVersion(uuid))
    })
  })
})
