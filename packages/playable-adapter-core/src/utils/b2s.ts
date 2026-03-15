const ESCAPE_TABLE = [0, 10, 13, 34, 38, 92]

const ESCAPE_INDEX = new Map<number, number>(ESCAPE_TABLE.map((value, index) => [value, index]))

export const encodeBufferToB2S = (input: Uint8Array | ArrayBuffer): string => {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)

  const symbols: number[] = []
  let acc = 0
  let bits = 0

  for (let i = 0; i < bytes.length; i++) {
    acc = (acc << 8) | bytes[i]
    bits += 8

    while (bits >= 7) {
      bits -= 7
      symbols.push((acc >> bits) & 0x7f)
    }
  }

  if (bits > 0) {
    symbols.push((acc << (7 - bits)) & 0x7f)
  }

  let out = ''
  for (let i = 0; i < symbols.length; i++) {
    const symbol = symbols[i]
    const idx = ESCAPE_INDEX.get(symbol)

    if (idx !== undefined) {
      if (i + 1 < symbols.length) {
        const low = symbols[++i]
        const code = 128 | (idx << 8) | low
        out += String.fromCharCode(code)
      } else {
        const code = 128 | (7 << 8) | symbol
        out += String.fromCharCode(code)
      }
    } else {
      out += String.fromCharCode(symbol)
    }
  }

  return out
}

export const decodeB2SToBuffer = (str: string): Uint8Array => {
  let n = 0
  let t = 0
  let e = 0
  const out = new Uint8Array(Math.ceil(1.75 * str.length) + 8)

  const push7 = (value: number) => {
    let v = value
    n |= (v <<= 1) >>> t
    t += 7
    if (t >= 8) {
      out[e++] = n
      t -= 8
      n = (v << (7 - t)) & 255
    }
  }

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    if (code > 127) {
      const idx = (code >>> 8) & 7
      if (idx !== 7) {
        push7(ESCAPE_TABLE[idx])
      }
      push7(code & 127)
    } else {
      push7(code)
    }
  }

  return out.slice(0, e)
}

export const serializeInlineScriptString = (value: string): string => {
  return JSON.stringify(value)
    .replace(/</g, '\\u003C')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
