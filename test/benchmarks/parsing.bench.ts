import { describe } from 'vitest'
import { parse as uuidPackageParse, stringify as uuidPackageStringify } from 'uuid'
import { uuidv4, uuidv7, parse, stringify, extractTimestamp, extractTimestampMs } from '../../src/index.js'
import { benchmark } from './options.js'

export let parsedBytes: Uint8Array<ArrayBufferLike> = new Uint8Array(0)
export let stringifiedUuid = ''
export let extractedDate: Date | null = null
export let extractedMilliseconds: number | null = null

describe('UUID Parsing Performance', () => {
  const testUuidV4 = uuidv4()
  const testUuidV7 = uuidv7()
  const testBytes = parse(testUuidV4)

  describe('Parse (String to Bytes)', () => {
    benchmark('neo.uuid - parse v4', () => {
      parsedBytes = parse(testUuidV4)
    })

    benchmark('uuid package - parse v4', () => {
      parsedBytes = uuidPackageParse(testUuidV4)
    })

    benchmark('neo.uuid - parse v7', () => {
      parsedBytes = parse(testUuidV7)
    })

    benchmark('uuid package - parse v7', () => {
      parsedBytes = uuidPackageParse(testUuidV7)
    })
  })

  describe('Stringify (Bytes to String)', () => {
    benchmark('neo.uuid - stringify', () => {
      stringifiedUuid = stringify(testBytes)
    })

    benchmark('uuid package - stringify', () => {
      stringifiedUuid = uuidPackageStringify(testBytes)
    })
  })

  describe('Roundtrip (Parse + Stringify)', () => {
    benchmark('neo.uuid - parse + stringify', () => {
      const bytes = parse(testUuidV4)
      stringifiedUuid = stringify(bytes)
    })

    benchmark('uuid package - parse + stringify', () => {
      const bytes = uuidPackageParse(testUuidV4)
      stringifiedUuid = uuidPackageStringify(bytes)
    })
  })

  describe('Timestamp Extraction (v7 only)', () => {
    benchmark('neo.uuid - extractTimestamp()', () => {
      extractedDate = extractTimestamp(testUuidV7)
    })

    benchmark('neo.uuid - extractTimestampMs()', () => {
      extractedMilliseconds = extractTimestampMs(testUuidV7)
    })
  })

  describe('High-Volume Parsing', () => {
    const uuids = Array.from({ length: 1000 }, () => uuidv4())

    benchmark('neo.uuid - parse 1000 UUIDs', () => {
      uuids.forEach((uuid) => {
        parsedBytes = parse(uuid)
      })
    })

    benchmark('uuid package - parse 1000 UUIDs', () => {
      uuids.forEach((uuid) => {
        parsedBytes = uuidPackageParse(uuid)
      })
    })

    const bytesArray = uuids.map((uuid) => parse(uuid))

    benchmark('neo.uuid - stringify 1000 UUIDs', () => {
      bytesArray.forEach((bytes) => {
        stringifiedUuid = stringify(bytes)
      })
    })

    benchmark('uuid package - stringify 1000 UUIDs', () => {
      bytesArray.forEach((bytes) => {
        stringifiedUuid = uuidPackageStringify(bytes)
      })
    })
  })
})
