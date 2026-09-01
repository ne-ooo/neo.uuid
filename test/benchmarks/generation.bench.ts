import { randomUUID } from 'node:crypto'
import { describe } from 'vitest'
import { v4 as uuidPackageV4, v7 as uuidPackageV7, v5 as uuidPackageV5 } from 'uuid'
import { nanoid } from 'nanoid'
import {
  createUuidV7Generator,
  uuidv4,
  uuidv7,
  uuidv5,
  uuidv5Sync,
  NAMESPACE_DNS,
} from '../../src/index.js'
import { benchmark } from './options.js'

const sequentialNeoV7 = createUuidV7Generator()
const SEQUENTIAL_TIMESTAMP = 1_700_000_000_000
export let generatedId = ''

describe('UUID Generation Performance', () => {
  describe('UUID v4 Generation', () => {
    benchmark('neo.uuid - uuidv4()', () => {
      generatedId = uuidv4()
    })

    benchmark('uuid package - v4()', () => {
      generatedId = uuidPackageV4()
    })

    benchmark('native - crypto.randomUUID()', () => {
      generatedId = randomUUID()
    })

    benchmark('nanoid', () => {
      generatedId = nanoid()
    })
  })

  describe('UUID v7 Generation', () => {
    benchmark('neo.uuid - uuidv7()', () => {
      generatedId = uuidv7()
    })

    benchmark('uuid package - v7()', () => {
      generatedId = uuidPackageV7()
    })
  })

  describe('UUID v5 Async Generation', () => {
    benchmark('neo.uuid - uuidv5() [async]', async () => {
      generatedId = await uuidv5('example.com', NAMESPACE_DNS)
    })
  })

  describe('UUID v5 Sync Generation', () => {
    benchmark('neo.uuid - uuidv5Sync() [sync]', () => {
      generatedId = uuidv5Sync('example.com', NAMESPACE_DNS)
    })

    benchmark('uuid package - v5() [sync]', () => {
      generatedId = uuidPackageV5('example.com', NAMESPACE_DNS)
    })
  })

  describe('High-Volume Generation', () => {
    benchmark('neo.uuid - 1000 v4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        generatedId = uuidv4()
      }
    })

    benchmark('uuid package - 1000 v4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        generatedId = uuidPackageV4()
      }
    })

    benchmark('neo.uuid - 1000 v7 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        generatedId = uuidv7()
      }
    })

    benchmark('uuid package - 1000 v7 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        generatedId = uuidPackageV7()
      }
    })

    benchmark('nanoid - 1000 IDs', () => {
      for (let i = 0; i < 1000; i++) {
        generatedId = nanoid()
      }
    })
  })

  describe('Sequential UUID v7 (Monotonicity Test)', () => {
    benchmark('neo.uuid - 100 sequential v7 same millisecond', () => {
      for (let i = 0; i < 100; i++) {
        generatedId = sequentialNeoV7({ timestamp: SEQUENTIAL_TIMESTAMP })
      }
    })

    benchmark('uuid package - 100 sequential v7 same millisecond', () => {
      for (let i = 0; i < 100; i++) {
        generatedId = uuidPackageV7({ msecs: SEQUENTIAL_TIMESTAMP })
      }
    })
  })
})
