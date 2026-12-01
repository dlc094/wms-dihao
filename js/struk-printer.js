/**
 * ============================================================================
 * STRUK PRINTER ADAPTER (Web Bluetooth ESC/POS, RawBT Android, Browser Print)
 * ============================================================================
 */
window.StrukPrinter = (function () {
  const PREF_KEY = 'wms_thermal_printer_pref';
  let _config = {
    templates: [],
    server: { lebar: 58, metode: 'BROWSER', rangkap: 1, potong: true, beep: false }
  };
  let _btChar = null;

  function pasang(cfg) {
    if (cfg && Array.isArray(cfg.templates)) _config.templates = cfg.templates;
    if (cfg && cfg.server) _config.server = Object.assign({}, _config.server, cfg.server);
  }

  function getPrefs() {
    let local = {};
    try { local = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch (e) {}
    return Object.assign({}, _config.server, local);
  }

  function saveLocalPrefs(p) {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) {}
  }

  function getTemplate(kode) {
    return _config.templates.find(t => String(t.kode).toUpperCase() === String(kode).toUpperCase()) || _config.templates[0] || null;
  }

  async function printWebBluetooth(bytes) {
    if (!navigator.bluetooth) {
      throw new Error('Browser tidak mendukung Web Bluetooth (gunakan Chrome Android/Desktop atau metode Browser/RawBT).');
    }
    if (!_btChar) {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb', '49535343-fe7d-4ae5-8fa9-9fafd205e455']
      });
      const server = await device.gatt.connect();
      const services = await server.getPrimaryServices();
      for (const svc of services) {
        const chars = await svc.getCharacteristics();
        for (const ch of chars) {
          if (ch.properties.write || ch.properties.writeWithoutResponse) {
            _btChar = ch;
            break;
          }
        }
        if (_btChar) break;
      }
      if (!_btChar) throw new Error('Karakteristik tulis ESC/POS tidak ditemukan di printer.');
    }

    const chunk = 100;
    for (let i = 0; i < bytes.length; i += chunk) {
      const slice = bytes.slice(i, i + chunk);
      if (_btChar.writeValueWithoutResponse) {
        await _btChar.writeValueWithoutResponse(slice);
      } else {
        await _btChar.writeValue(slice);
      }
    }
  }

  function printRawBt(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    window.location.href = 'rawbt:base64,' + b64;
  }

  function printBrowserDialog(renderedHtmlObj, widthMm, rangkap) {
    const printArea = document.getElementById('print-area');
    if (!printArea) return;
    const count = Math.min(3, Math.max(1, Number(rangkap || 1)));
    let copies = '';
    for (let i = 0; i < count; i++) {
      copies += `<div class="mb-4">${renderedHtmlObj.html}</div>`;
    }
    printArea.innerHTML = `<div style="width:${Number(widthMm) === 80 ? '80mm' : '58mm'};margin:0 auto;">${copies}</div>`;
    renderedHtmlObj.mountBarcodes(printArea);
    setTimeout(() => window.print(), 160);
  }

  async function cetak(lines, renderedHtmlObj, opts) {
    opts = opts || getPrefs();
    const metode = opts.metode || 'BROWSER';
    const rangkap = Math.min(3, Math.max(1, Number(opts.rangkap || 1)));

    if (metode === 'BLUETOOTH') {
      try {
        const bytes = StrukEngine.toEscPosBytes(lines, opts);
        for (let r = 0; r < rangkap; r++) await printWebBluetooth(bytes);
        Toast.show('Berhasil mencetak ke printer Bluetooth ESC/POS.', 'success');
        return;
      } catch (err) {
        Toast.show(err.message + ' Beralih ke Dialog Cetak Browser.', 'warning');
        printBrowserDialog(renderedHtmlObj, opts.lebar, rangkap);
        return;
      }
    }

    if (metode === 'RAWBT') {
      try {
        const bytes = StrukEngine.toEscPosBytes(lines, opts);
        printRawBt(bytes);
        Toast.show('Mengirim perintah cetak ke aplikasi RawBT Android.', 'info');
        return;
      } catch (e) {
        printBrowserDialog(renderedHtmlObj, opts.lebar, rangkap);
        return;
      }
    }

    printBrowserDialog(renderedHtmlObj, opts.lebar, rangkap);
  }

  return {
    pasang,
    getPrefs,
    saveLocalPrefs,
    getTemplate,
    getAllTemplates: () => _config.templates,
    cetak
  };
})();
