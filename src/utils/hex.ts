/** Decode one byte from two already-validated hexadecimal characters. */
export function hexByte(value: string, offset: number): number {
  return (
    (hexNibble(value.charCodeAt(offset)) << 4) |
    hexNibble(value.charCodeAt(offset + 1))
  )
}

function hexNibble(code: number): number {
  return code <= 0x39 ? code - 0x30 : (code | 0x20) - 0x57
}
