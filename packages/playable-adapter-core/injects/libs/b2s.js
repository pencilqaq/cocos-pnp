//二进制转字符串，字符串转二进制 优于Base64
// const ESCAPE_TABLE = [0, 10, 13, 34, 38, 92] // NUL, \n, \r, ", &, \

// function stringToBuffer(str) {
//   let n = 0,
//     t = 0,
//     e = 0
//   const out = new Uint8Array(Math.ceil(1.75 * str.length) + 8)

//   function push7(v) {
//     n |= (v <<= 1) >>> t
//     t += 7
//     if (t >= 8) {
//       out[e++] = n
//       t -= 8
//       n = (v << (7 - t)) & 255
//     }
//   }

//   for (let i = 0; i < str.length; i++) {
//     const code = str.charCodeAt(i)
//     if (code > 127) {
//       const idx = (code >>> 8) & 7
//       if (idx !== 7) push7(ESCAPE_TABLE[idx])
//       push7(code & 127)
//     } else {
//       push7(code)
//     }
//   }

//   return out.slice(0, e)
// }

// function bufferToString(input) {
//   const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
//   const idxMap = new Map(ESCAPE_TABLE.map((v, i) => [v, i]))

//   // 1) 8-bit -> 7-bit symbols
//   const syms = []
//   let acc = 0,
//     bits = 0
//   for (let i = 0; i < bytes.length; i++) {
//     acc = (acc << 8) | bytes[i]
//     bits += 8
//     while (bits >= 7) {
//       bits -= 7
//       syms.push((acc >> bits) & 0x7f)
//     }
//   }
//   if (bits > 0) syms.push((acc << (7 - bits)) & 0x7f)

//   // 2) symbols -> string（按你的解码规则反向编码）
//   let out = ''
//   for (let i = 0; i < syms.length; i++) {
//     const s = syms[i]
//     const idx = idxMap.get(s)

//     if (idx !== undefined) {
//       if (i + 1 < syms.length) {
//         const low = syms[++i]
//         const code = 128 | (idx << 8) | low // 保证 > 127
//         out += String.fromCharCode(code)
//       } else {
//         // 最后一个符号正好是特殊符号时，使用 idx=7 表示“无前缀”
//         const code = 128 | (7 << 8) | s
//         out += String.fromCharCode(code)
//       }
//     } else {
//       out += String.fromCharCode(s)
//     }
//   }

//   return out
// }

// // 导出
// module.exports = { bufferToString, stringToBuffer }

// const fs = require('fs')
// const path = require('path')
// const filePath = process.argv[2]
// const crypto = require('crypto')
// const zlib = require('zlib')

// // 直接运行: node codec.js
// if (require.main === module) {
//   if (filePath) {
//     const origin = fs.readFileSync(filePath)
//     const originHash = crypto.createHash('sha256')
//     originHash.update(origin)

//     const encoded = bufferToString(origin)
//     const encodedHash = crypto.createHash('sha256')
//     encodedHash.update(encoded)

//     const origin_compress = zlib.deflateSync(origin)
//     const origin_compress_edcoded = bufferToString(origin_compress)

//     const origin_encoded = bufferToString(origin)

//     const map = new Map()
//     map.set(origin_encoded, Buffer.byteLength(origin_encoded))
//     map.set(origin_compress_edcoded, Buffer.byteLength(origin_compress_edcoded))

//     // 创建一个对象存储所有结果
//     const buffers = {
//       origin_encoded: Buffer.from(origin_encoded),
//       origin_compress_edcoded: Buffer.from(origin_compress_edcoded),
//     }

//     // 找到最短的 buffer
//     let shortestKey = null
//     let shortestLength = Infinity
//     for (const [key, buffer] of Object.entries(buffers)) {
//       const length = buffer.length
//       if (length < shortestLength) {
//         shortestLength = length
//         shortestKey = key
//       }
//     }

//     // 计算最短 buffer 的哈希值
//     const shortestBuffer = buffers[shortestKey]
//     const hash = crypto.createHash('sha256').update(shortestBuffer).digest('hex')

//     // 输出结果
//     console.log(`最短的 buffer 是: ${shortestKey}`)
//     console.log(`长度: ${shortestLength}`)
//     console.log(`SHA256 哈希: ${hash}`)

//     const base64Encoded = Buffer.from(encoded).toString('base64')
//     const base64Hash = crypto.createHash('sha256')
//     base64Hash.update(base64Encoded)

//     const decoded = stringToBuffer(encoded)
//     const decodedHash = crypto.createHash('sha256')
//     decodedHash.update(decoded)

//     const fileName = path.basename(filePath)
//     const encodedFilePath = path.join(path.dirname(filePath), `${fileName}.txt`)

//     if (fs.existsSync(encodedFilePath)) {
//       console.log(`文件已存在，覆盖: ${encodedFilePath}`)
//     }
//     fs.writeFileSync(encodedFilePath, shortestBuffer, 'utf-8')
//   } else {
//     console.warn('请提供要读取的文件路径: node codec.js <filePath>')
//   }
// }
