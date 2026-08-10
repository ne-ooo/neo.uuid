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

describe('UUID Generation Performance', () => {
  describe('UUID v4 Generation', () => {
    benchmark('neo.uuid - uuidv4()', () => {
      uuidv4()
    })

    benchmark('uuid package - v4()', () => {
      uuidPackageV4()
    })

    benchmark('native - crypto.randomUUID()', () => {
      randomUUID()
    })

    benchmark('nanoid', () => {
      nanoid()
    })
  })

  describe('UUID v7 Generation', () => {
    benchmark('neo.uuid - uuidv7()', () => {
      uuidv7()
    })

    benchmark('uuid package - v7()', () => {
      uuidPackageV7()
    })
  })

  describe('UUID v5 Async Generation', () => {
    benchmark('neo.uuid - uuidv5() [async]', async () => {
      await uuidv5('example.com', NAMESPACE_DNS)
    })
  })

  describe('UUID v5 Sync Generation', () => {
    benchmark('neo.uuid - uuidv5Sync() [sync]', () => {
      uuidv5Sync('example.com', NAMESPACE_DNS)
    })

    benchmark('uuid package - v5() [sync]', () => {
      uuidPackageV5('example.com', NAMESPACE_DNS)
    })
  })

  describe('High-Volume Generation', () => {
    benchmark('neo.uuid - 1000 v4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidv4()
      }
    })

    benchmark('uuid package - 1000 v4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidPackageV4()
      }
    })

    benchmark('neo.uuid - 1000 v7 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidv7()
      }
    })

    benchmark('uuid package - 1000 v7 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidPackageV7()
      }
    })

    benchmark('nanoid - 1000 IDs', () => {
      for (let i = 0; i < 1000; i++) {
        nanoid()
      }
    })
  })

  describe('Sequential UUID v7 (Monotonicity Test)', () => {
    benchmark('neo.uuid - 100 sequential v7 same millisecond', () => {
      for (let i = 0; i < 100; i++) {
        sequentialNeoV7({ timestamp: SEQUENTIAL_TIMESTAMP })
      }
    })

    benchmark('uuid package - 100 sequential v7 same millisecond', () => {
      for (let i = 0; i < 100; i++) {
        uuidPackageV7({ msecs: SEQUENTIAL_TIMESTAMP })
      }
    })
  })
})
