;(function () {
  const ESCAPE_TABLE = [0, 10, 13, 34, 38, 92]
  function b2sToArrayBuffer(str) {
    let n = 0
    let t = 0
    let e = 0
    console.log('str', str.slice(0, 50))
    console.log(typeof str)
    const out = new Uint8Array(Math.ceil(1.75 * str.length) + 8)

    function push7(v) {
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
        if (idx !== 7) push7(ESCAPE_TABLE[idx])
        push7(code & 127)
      } else {
        push7(code)
      }
    }

    return out.slice(0, e).buffer
  }
  function __adapter_unzip() {
    console.time('load resource')
    try {
      if (!window.__adapter_zip__) {
        console.warn('window.__adapter_zip__ is not found')
      } else {
        console.log('window.__adapter_zip__.slice(0, 50)', window.__adapter_zip__.slice(0, 50))
        console.log(typeof window.__adapter_zip__)
      }
      const zipData = b2sToArrayBuffer(window.__adapter_zip__)
      const decompressed = pako.inflate(zipData, { to: 'string' })
      window.__adapter_resource__ = JSON.parse(decompressed)
      __adapter_exec_js()
    } catch (error) {
      console.error(error)
      throw error
    }
    console.timeEnd('load resource')
  }
  function __adapter_exec_js() {
    window.__adapter_js__ = {}
    for (const filePath in window.__adapter_resource__) {
      let dirArr = filePath.split('.')
      if (dirArr[dirArr.length - 1] === 'js') {
        window.__adapter_js__[filePath] = window.__adapter_resource__[filePath]
      }
    }
    __adapter_success()
  }
  function __adapter_console() {
    if (window.__adapter_js__['vconsole.min.js']) {
      eval(window.__adapter_js__['vconsole.min.js'])
      delete window.__adapter_js__['vconsole.min.js']
      window.VConsole && (window.vConsole = new VConsole())
    }
  }
  function __adapter_success() {
    __adapter_console()
    window.__adapter_init && window.__adapter_init()
  }

  // 如果不存在pako，则直接运行js
  if (!window['pako']) {
    __adapter_exec_js()
    return
  }
  __adapter_unzip()
})()
