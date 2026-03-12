import { bench, describe } from 'vitest'
import { validate as uuidPackageValidate, version as uuidPackageVersion } from 'uuid'
import { uuidv4, uuidv7, validate, version } from '../../src/index.js'

describe('UUID Validation Performance', () => {
  const validV4 = uuidv4()
  const validV7 = uuidv7()
  const invalidUuid = 'not-a-uuid'

  describe('Format Validation', () => {
    bench('neo.uuid - validate v4', () => {
      validate(validV4)
    })

    bench('uuid package - validate v4', () => {
      uuidPackageValidate(validV4)
    })

    bench('neo.uuid - validate v7', () => {
      validate(validV7)
    })

    bench('uuid package - validate v7', () => {
      uuidPackageValidate(validV7)
    })

    bench('neo.uuid - validate invalid', () => {
      validate(invalidUuid)
    })

    bench('uuid package - validate invalid', () => {
      uuidPackageValidate(invalidUuid)
    })
  })

  describe('Version Validation', () => {
    bench('neo.uuid - validate(uuid, 4)', () => {
      validate(validV4, 4)
    })

    bench('neo.uuid - validate(uuid, 7)', () => {
      validate(validV7, 7)
    })
  })

  describe('Version Detection', () => {
    bench('neo.uuid - version(v4)', () => {
      version(validV4)
    })

    bench('uuid package - version(v4)', () => {
      uuidPackageVersion(validV4)
    })

    bench('neo.uuid - version(v7)', () => {
      version(validV7)
    })

    bench('uuid package - version(v7)', () => {
      uuidPackageVersion(validV7)
    })
  })

  describe('High-Volume Validation', () => {
    const uuids = Array.from({ length: 1000 }, () => uuidv4())

    bench('neo.uuid - validate 1000 UUIDs', () => {
      uuids.forEach((uuid) => validate(uuid))
    })

    bench('uuid package - validate 1000 UUIDs', () => {
      uuids.forEach((uuid) => uuidPackageValidate(uuid))
    })

    bench('neo.uuid - version detect 1000 UUIDs', () => {
      uuids.forEach((uuid) => version(uuid))
    })

    bench('uuid package - version detect 1000 UUIDs', () => {
      uuids.forEach((uuid) => uuidPackageVersion(uuid))
    })
  })
})
