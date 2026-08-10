/**
 * Compute a SHA-1 digest synchronously.
 *
 * UUID v5 requires SHA-1 by definition. This implementation keeps the
 * synchronous UUID API portable across ESM, CommonJS, and browsers without
 * relying on Node.js `require()`.
 */
export function sha1(input: Uint8Array): Uint8Array {
  const paddedLength = Math.ceil((input.length + 9) / 64) * 64
  const data = new Uint8Array(paddedLength)
  data.set(input)
  data[input.length] = 0x80

  const bitLength = input.length * 8
  writeUint32(data, paddedLength - 8, Math.floor(bitLength / 0x100000000))
  writeUint32(data, paddedLength - 4, bitLength)

  let h0 = 0x67452301
  let h1 = 0xefcdab89
  let h2 = 0x98badcfe
  let h3 = 0x10325476
  let h4 = 0xc3d2e1f0
  const words = SHA1_WORDS

  for (let offset = 0; offset < data.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      const index = offset + i * 4
      words[i] =
        ((data[index]! << 24) |
          (data[index + 1]! << 16) |
          (data[index + 2]! << 8) |
          data[index + 3]!) >>>
        0
    }

    for (let i = 16; i < 80; i++) {
      words[i] = rotateLeft(
        words[i - 3]! ^ words[i - 8]! ^ words[i - 14]! ^ words[i - 16]!,
        1
      )
    }

    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4

    for (let i = 0; i < 80; i++) {
      let f: number
      let k: number

      if (i < 20) {
        f = (b & c) | (~b & d)
        k = 0x5a827999
      } else if (i < 40) {
        f = b ^ c ^ d
        k = 0x6ed9eba1
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d)
        k = 0x8f1bbcdc
      } else {
        f = b ^ c ^ d
        k = 0xca62c1d6
      }

      const temp = (rotateLeft(a, 5) + f + e + k + words[i]!) >>> 0
      e = d
      d = c
      c = rotateLeft(b, 30)
      b = a
      a = temp
    }

    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
  }

  const digest = new Uint8Array(20)
  writeUint32(digest, 0, h0)
  writeUint32(digest, 4, h1)
  writeUint32(digest, 8, h2)
  writeUint32(digest, 12, h3)
  writeUint32(digest, 16, h4)
  return digest
}

// SHA-1 is synchronous and performs no user callbacks, so one reusable
// schedule removes an 80-word allocation from every UUID v5 generation.
const SHA1_WORDS = new Uint32Array(80)

function rotateLeft(value: number, bits: number): number {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0
}

function writeUint32(target: Uint8Array, offset: number, value: number): void {
  target[offset] = value >>> 24
  target[offset + 1] = value >>> 16
  target[offset + 2] = value >>> 8
  target[offset + 3] = value
}
