import { bench, describe } from 'vitest'
import { v4 as uuidPackageV4, v7 as uuidPackageV7, v5 as uuidPackageV5 } from 'uuid'
import { nanoid } from 'nanoid'
import { uuidv4, uuidv7, uuidv5, NAMESPACE_DNS } from '../../src/index.js'

describe('UUID Generation Performance', () => {
  describe('UUID v4 Generation', () => {
    bench('neo.uuid - uuidv4()', () => {
      uuidv4()
    })

    bench('uuid package - v4()', () => {
      uuidPackageV4()
    })

    bench('native - crypto.randomUUID()', () => {
      crypto.randomUUID()
    })

    bench('nanoid', () => {
      nanoid()
    })
  })

  describe('UUID v7 Generation', () => {
    bench('neo.uuid - uuidv7()', () => {
      uuidv7()
    })

    bench('uuid package - v7()', () => {
      uuidPackageV7()
    })
  })

  describe('UUID v5 Generation', () => {
    bench('neo.uuid - uuidv5() [async]', async () => {
      await uuidv5('example.com', NAMESPACE_DNS)
    })

    bench('uuid package - v5() [sync]', () => {
      uuidPackageV5('example.com', NAMESPACE_DNS)
    })
  })

  describe('High-Volume Generation', () => {
    bench('neo.uuid - 1000 v4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidv4()
      }
    })

    bench('uuid package - 1000 v4 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidPackageV4()
      }
    })

    bench('neo.uuid - 1000 v7 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidv7()
      }
    })

    bench('uuid package - 1000 v7 UUIDs', () => {
      for (let i = 0; i < 1000; i++) {
        uuidPackageV7()
      }
    })

    bench('nanoid - 1000 IDs', () => {
      for (let i = 0; i < 1000; i++) {
        nanoid()
      }
    })
  })

  describe('Sequential UUID v7 (Monotonicity Test)', () => {
    bench('neo.uuid - 100 sequential v7 same millisecond', () => {
      const timestamp = Date.now()
      for (let i = 0; i < 100; i++) {
        uuidv7({ timestamp })
      }
    })

    bench('uuid package - 100 sequential v7 same millisecond', () => {
      const timestamp = Date.now()
      for (let i = 0; i < 100; i++) {
        uuidPackageV7({ msecs: timestamp })
      }
    })
  })
})
