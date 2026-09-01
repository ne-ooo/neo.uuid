const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object
const typedArrayTagGetter = Object.getOwnPropertyDescriptor(
  typedArrayPrototype,
  Symbol.toStringTag
)?.get as (this: unknown) => unknown
const typedArrayLengthGetter = Object.getOwnPropertyDescriptor(
  typedArrayPrototype,
  'length'
)?.get as (this: unknown) => unknown
const isArrayBufferView = ArrayBuffer.isView
const callIntrinsic = Function.prototype.call
const readTypedArrayTag = callIntrinsic.bind(typedArrayTagGetter) as (
  value: unknown
) => unknown
const readTypedArrayLength = callIntrinsic.bind(typedArrayLengthGetter) as (
  value: unknown
) => unknown

/** Detect Uint8Array values without relying on realm-specific prototypes. */
export function isUint8Array(value: unknown): value is Uint8Array {
  return (
    isArrayBufferView(value) &&
    readTypedArrayTag(value) === 'Uint8Array'
  )
}

/** Read a Uint8Array length from its internal slot, ignoring own properties. */
export function uint8ArrayLength(value: Uint8Array): number {
  return readTypedArrayLength(value) as number
}
