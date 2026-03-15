; (function () {
  const ESCAPE_TABLE = [0, 10, 13, 34, 38, 92];
  function b2sToArrayBuffer(str) {
    let n = 0;
    let t = 0;
    let e = 0;
    const out = new Uint8Array(Math.ceil(1.75 * str.length) + 8);

    function push7(v) {
      n |= (v <<= 1) >>> t;
      t += 7;
      if (t >= 8) {
        out[e++] = n;
        t -= 8;
        n = (v << (7 - t)) & 255;
      }
    }

    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code > 127) {
        const idx = (code >>> 8) & 7;
        if (idx !== 7) push7(ESCAPE_TABLE[idx]);
        push7(code & 127);
      } else {
        push7(code);
      }
    }

    return out.slice(0, e).buffer;
  }
  function __adapter_eval(txt) {
    txt && eval.call(window, txt);
  }
  function __adapter_unzip() {
    console.time("load resource");
    try {
      const zipData = b2sToArrayBuffer(window.__adapter_zip__);
      const decompressed = pako.inflate(zipData, { to: 'string' });
      window.__adapter_resource__ = JSON.parse(decompressed);
      __adapter_exec_js();
    } catch (error) {
      console.error(error)
      throw error;
    }
    console.timeEnd("load resource");
  }
  function __adapter_init_plugins() {
    if (!window.__adapter_plugins__ || window.__adapter_plugins__.length === 0) {
      return;
    }

    window.__adapter_plugins__.forEach((scriptPath) => {
      const fileName = 'src/' + scriptPath
      if (!window.__adapter_js__[fileName]) {
        console.warn('window.__adapter_js__ is not found ', fileName)
        return
      }

      __adapter_eval(window.__adapter_js__[fileName])
      delete window.__adapter_js__[fileName];
    })
  }
  function __adapter_exec_js() {
    window.__adapter_js__ = {};
    for (const filePath in window.__adapter_resource__) {
      let dirArr = filePath.split('.');
      if (dirArr[dirArr.length - 1] === 'js') {
        window.__adapter_js__[filePath] = window.__adapter_resource__[filePath];
      }
    }
    const jitExecList = ['src/settings.js', 'cocos2d-js.js', 'cocos2d-js-min.js', 'physics.js', 'physics-min.js', 'main.js'];
    for (let i = 0; i < jitExecList.length; i++) {
      try {
        if (!window.__adapter_js__[jitExecList[i]]) {
          console.warn(`${jitExecList[i]} is not existed`)
          continue
        }
        __adapter_eval(window.__adapter_js__[jitExecList[i]]);
        delete window.__adapter_js__[jitExecList[i]]
      } catch (error) {
        console.error(error)
      }
    }

    __adapter_init_plugins();
    __adapter_success();
  }
  function __adapter_console() {
    if (window.__adapter_js__['vconsole.min.js']) {
      eval(window.__adapter_js__['vconsole.min.js']);
      delete window.__adapter_js__['vconsole.min.js'];
      window.VConsole && (window.vConsole = new VConsole());
    }
  }
  function __adapter_success() {
    try {
      __adapter_console();
      const funGameRun = cc.game.run;
      cc.game.run = function (option, onStart) {
        option.jsList = [];
        funGameRun.call(cc.game, option, onStart);
      };
      window.__adapter_init && window.__adapter_init();
    } catch (error) {
      console.error(error)
    }
  }

  // 如果不存在pako，则直接运行js
  if (!window['pako']) {
    __adapter_exec_js();
    return;
  }
  __adapter_unzip();
})();
