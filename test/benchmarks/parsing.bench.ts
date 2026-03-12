import { bench, describe } from 'vitest'
import { parse as uuidPackageParse, stringify as uuidPackageStringify } from 'uuid'
import { uuidv4, uuidv7, parse, stringify, extractTimestamp, extractTimestampMs } from '../../src/index.js'

describe('UUID Parsing Performance', () => {
  const testUuidV4 = uuidv4()
  const testUuidV7 = uuidv7()
  const testBytes = parse(testUuidV4)

  describe('Parse (String to Bytes)', () => {
    bench('neo.uuid - parse v4', () => {
      parse(testUuidV4)
    })

    bench('uuid package - parse v4', () => {
      uuidPackageParse(testUuidV4)
    })

    bench('neo.uuid - parse v7', () => {
      parse(testUuidV7)
    })

    bench('uuid package - parse v7', () => {
      uuidPackageParse(testUuidV7)
    })
  })

  describe('Stringify (Bytes to String)', () => {
    bench('neo.uuid - stringify', () => {
      stringify(testBytes)
    })

    bench('uuid package - stringify', () => {
      uuidPackageStringify(Array.from(testBytes))
    })
  })

  describe('Roundtrip (Parse + Stringify)', () => {
    bench('neo.uuid - parse + stringify', () => {
      const bytes = parse(testUuidV4)
      stringify(bytes)
    })

    bench('uuid package - parse + stringify', () => {
      const bytes = uuidPackageParse(testUuidV4)
      uuidPackageStringify(bytes)
    })
  })

  describe('Timestamp Extraction (v7 only)', () => {
    bench('neo.uuid - extractTimestamp()', () => {
      extractTimestamp(testUuidV7)
    })

    bench('neo.uuid - extractTimestampMs()', () => {
      extractTimestampMs(testUuidV7)
    })
  })

  describe('High-Volume Parsing', () => {
    const uuids = Array.from({ length: 1000 }, () => uuidv4())

    bench('neo.uuid - parse 1000 UUIDs', () => {
      uuids.forEach((uuid) => parse(uuid))
    })

    bench('uuid package - parse 1000 UUIDs', () => {
      uuids.forEach((uuid) => uuidPackageParse(uuid))
    })

    const bytesArray = uuids.map((uuid) => parse(uuid))

    bench('neo.uuid - stringify 1000 UUIDs', () => {
      bytesArray.forEach((bytes) => stringify(bytes))
    })

    bench('uuid package - stringify 1000 UUIDs', () => {
      bytesArray.forEach((bytes) => uuidPackageStringify(Array.from(bytes)))
    })
  })
})
