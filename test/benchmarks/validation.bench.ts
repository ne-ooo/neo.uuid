import { describe } from 'vitest'
import { validate as uuidPackageValidate, version as uuidPackageVersion } from 'uuid'
import { uuidv4, uuidv7, validate, version } from '../../src/index.js'
import { benchmark } from './options.js'

export let validationResult = false
export let detectedVersion: number | null = null

describe('UUID Validation Performance', () => {
  const validV4 = uuidv4()
  const validV7 = uuidv7()
  const invalidUuid = 'not-a-uuid'

  describe('Format Validation', () => {
    benchmark('neo.uuid - validate v4', () => {
      validationResult = validate(validV4)
    })

    benchmark('uuid package - validate v4', () => {
      validationResult = uuidPackageValidate(validV4)
    })

    benchmark('neo.uuid - validate v7', () => {
      validationResult = validate(validV7)
    })

    benchmark('uuid package - validate v7', () => {
      validationResult = uuidPackageValidate(validV7)
    })

    benchmark('neo.uuid - validate invalid', () => {
      validationResult = validate(invalidUuid)
    })

    benchmark('uuid package - validate invalid', () => {
      validationResult = uuidPackageValidate(invalidUuid)
    })
  })

  describe('Version Validation', () => {
    benchmark('neo.uuid - validate(uuid, 4)', () => {
      validationResult = validate(validV4, 4)
    })

    benchmark('neo.uuid - validate(uuid, 7)', () => {
      validationResult = validate(validV7, 7)
    })
  })

  describe('Version Detection', () => {
    benchmark('neo.uuid - version(v4)', () => {
      detectedVersion = version(validV4)
    })

    benchmark('uuid package - version(v4)', () => {
      detectedVersion = uuidPackageVersion(validV4)
    })

    benchmark('neo.uuid - version(v7)', () => {
      detectedVersion = version(validV7)
    })

    benchmark('uuid package - version(v7)', () => {
      detectedVersion = uuidPackageVersion(validV7)
    })
  })

  describe('High-Volume Validation', () => {
    const uuids = Array.from({ length: 1000 }, () => uuidv4())

    benchmark('neo.uuid - validate 1000 UUIDs', () => {
      uuids.forEach((uuid) => {
        validationResult = validate(uuid)
      })
    })

    benchmark('uuid package - validate 1000 UUIDs', () => {
      uuids.forEach((uuid) => {
        validationResult = uuidPackageValidate(uuid)
      })
    })

    benchmark('neo.uuid - version detect 1000 UUIDs', () => {
      uuids.forEach((uuid) => {
        detectedVersion = version(uuid)
      })
    })

    benchmark('uuid package - version detect 1000 UUIDs', () => {
      uuids.forEach((uuid) => {
        detectedVersion = uuidPackageVersion(uuid)
      })
    })
  })
})
