import { webcrypto } from 'node:crypto'

/** Web Crypto for Node.js, including Node 18 where it is not a global. */
export const runtimeCrypto = (globalThis.crypto ?? webcrypto) as Crypto
