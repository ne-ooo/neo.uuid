import { describe } from 'vitest'
import { parse as uuidPackageParse, stringify as uuidPackageStringify } from 'uuid'
import { uuidv4, uuidv7, parse, stringify, extractTimestamp, extractTimestampMs } from '../../src/index.js'
import { benchmark } from './options.js'

describe('UUID Parsing Performance', () => {
  const testUuidV4 = uuidv4()
  const testUuidV7 = uuidv7()
  const testBytes = parse(testUuidV4)

  describe('Parse (String to Bytes)', () => {
    benchmark('neo.uuid - parse v4', () => {
      parse(testUuidV4)
    })

    benchmark('uuid package - parse v4', () => {
      uuidPackageParse(testUuidV4)
    })

    benchmark('neo.uuid - parse v7', () => {
      parse(testUuidV7)
    })

    benchmark('uuid package - parse v7', () => {
      uuidPackageParse(testUuidV7)
    })
  })

  describe('Stringify (Bytes to String)', () => {
    benchmark('neo.uuid - stringify', () => {
      stringify(testBytes)
    })

    benchmark('uuid package - stringify', () => {
      uuidPackageStringify(testBytes)
    })
  })

  describe('Roundtrip (Parse + Stringify)', () => {
    benchmark('neo.uuid - parse + stringify', () => {
      const bytes = parse(testUuidV4)
      stringify(bytes)
    })

    benchmark('uuid package - parse + stringify', () => {
      const bytes = uuidPackageParse(testUuidV4)
      uuidPackageStringify(bytes)
    })
  })

  describe('Timestamp Extraction (v7 only)', () => {
    benchmark('neo.uuid - extractTimestamp()', () => {
      extractTimestamp(testUuidV7)
    })

    benchmark('neo.uuid - extractTimestampMs()', () => {
      extractTimestampMs(testUuidV7)
    })
  })

  describe('High-Volume Parsing', () => {
    const uuids = Array.from({ length: 1000 }, () => uuidv4())

    benchmark('neo.uuid - parse 1000 UUIDs', () => {
      uuids.forEach((uuid) => parse(uuid))
    })

    benchmark('uuid package - parse 1000 UUIDs', () => {
      uuids.forEach((uuid) => uuidPackageParse(uuid))
    })

    const bytesArray = uuids.map((uuid) => parse(uuid))

    benchmark('neo.uuid - stringify 1000 UUIDs', () => {
      bytesArray.forEach((bytes) => stringify(bytes))
    })

    benchmark('uuid package - stringify 1000 UUIDs', () => {
      bytesArray.forEach((bytes) => uuidPackageStringify(bytes))
    })
  })
})
