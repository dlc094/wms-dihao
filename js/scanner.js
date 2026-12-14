/**
 * ============================================================================
 * KAMERA SCANNER BARCODE & QR (Html5Qrcode — 100% Client-Side + Fallback)
 * ============================================================================
 * Mendukung:
 * - Barcode 1D (Code128, EAN, Code39) & QR Code
 * - Kamera belakang HP & fallback otomatis ke kamera laptop / pilih kamera
 * - Scan foto/gambar barcode (scanImageFile)
 * - Bunyi beep konfirmasi saat barcode terbaca
 * ============================================================================
 */
window.Scanner = (function () {
  let _instance = null;
  let _running = false;
  let _torchOn = false;
  let _cameras = [];
  let _activeCamIdx = 0;
  let _lastElementId = '';
  let _lastOnDetected = null;
  let _lastOnError = null;

  function playBeep() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1150;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close().catch(() => {});
      }, 95);
    } catch (e) {}
  }

  async function waitForLibrary(maxWaitMs) {
    const startAt = Date.now();
    while (typeof Html5Qrcode === 'undefined' && (Date.now() - startAt) < (maxWaitMs || 3000)) {
      await new Promise(r => setTimeout(r, 200));
    }
    return typeof Html5Qrcode !== 'undefined';
  }

  async function stop() {
    if (_instance) {
      if (_running) {
        try {
          await _instance.stop();
        } catch (e) {}
      }
      try {
        await _instance.clear();
      } catch (e) {}
    }
    _instance = null;
    _running = false;
    _torchOn = false;
  }

  function buildConfig() {
    return {
      fps: 12,
      qrbox: function (w, h) {
        const bw = Math.max(50, Math.min(w - 16, Math.floor(w * 0.86)));
        const bh = Math.max(50, Math.min(h - 16, Math.floor(h * 0.56)));
        return { width: bw, height: bh };
      },
      experimentalFeatures: {
        useBarCodeDetectorIfSupported: true
      }
    };
  }

  async function start(elementId, onDetected, onError, preferredCameraId) {
    await stop();
    _lastElementId = elementId;
    _lastOnDetected = onDetected;
    _lastOnError = onError;

    const ready = await waitForLibrary(3000);
    if (!ready) {
      if (onError) onError('Pustaka kamera gagal dimuat. Gunakan input barcode manual atau pilih lokator di bawah.');
      return false;
    }

    const hostEl = document.getElementById(elementId);
    if (!hostEl) return false;

    // Tunggu 1 frame agar container memiliki lebar & tinggi nyata
    await new Promise(r => requestAnimationFrame(r));

    try {
      _instance = new Html5Qrcode(elementId, { verbose: false });
      const config = buildConfig();
      const handleSuccess = (decodedText) => {
        if (onDetected) onDetected(decodedText);
      };
      const handleScanFailure = () => {};

      if (preferredCameraId) {
        await _instance.start(preferredCameraId, config, handleSuccess, handleScanFailure);
        _running = true;
        return true;
      }

      try {
        await _instance.start({ facingMode: 'environment' }, config, handleSuccess, handleScanFailure);
        _running = true;
        try {
          _cameras = await Html5Qrcode.getCameras();
        } catch (e) {}
        return true;
      } catch (envErr) {
        // Fallback: ambil daftar kamera (untuk webcam desktop atau device tanpa facingMode environment)
        _cameras = await Html5Qrcode.getCameras();
        if (!_cameras || !_cameras.length) throw envErr;
        const backIdx = _cameras.findIndex(c => /back|rear|environment|belakang/i.test(c.label || ''));
        _activeCamIdx = backIdx > -1 ? backIdx : 0;
        await _instance.start(_cameras[_activeCamIdx].id, config, handleSuccess, handleScanFailure);
        _running = true;
        return true;
      }
    } catch (err) {
      await stop();
      const msg = String((err && err.message) || err || '');
      const denied = /NotAllowedError|Permission/i.test(msg);
      if (onError) {
        onError(denied
          ? 'Izin kamera ditolak oleh browser. Izinkan kamera, unggah foto barcode, atau ketik/scan ke kolom input di bawah.'
          : 'Kamera tidak tersedia di perangkat ini. Gunakan kolom input scanner/manual, unggah foto barcode, atau pilih lokator di bawah.');
      }
      return false;
    }
  }

  async function switchCamera() {
    try {
      if (!_cameras || !_cameras.length) {
        if (typeof Html5Qrcode !== 'undefined') _cameras = await Html5Qrcode.getCameras();
      }
      if (!_cameras || _cameras.length < 2) {
        Toast.show('Hanya 1 kamera yang terdeteksi di perangkat ini.', 'info');
        return false;
      }
      _activeCamIdx = (_activeCamIdx + 1) % _cameras.length;
      const cam = _cameras[_activeCamIdx];
      Toast.show('Beralih ke: ' + (cam.label || ('Kamera ' + (_activeCamIdx + 1))), 'info');
      return start(_lastElementId, _lastOnDetected, _lastOnError, cam.id);
    } catch (e) {
      Toast.show('Gagal mengganti kamera.', 'warning');
      return false;
    }
  }

  async function scanImageFile(file) {
    if (!file) throw new Error('Tidak ada file gambar dipilih.');
    const ready = await waitForLibrary(3000);
    if (!ready) throw new Error('Pustaka pembaca barcode belum siap.');

    const tempId = 'wms-file-scan-tmp';
    let tmp = document.getElementById(tempId);
    if (!tmp) {
      tmp = document.createElement('div');
      tmp.id = tempId;
      tmp.className = 'hidden';
      document.body.appendChild(tmp);
    }
    const scanner = new Html5Qrcode(tempId, {
      verbose: false,
      experimentalFeatures: { useBarCodeDetectorIfSupported: true }
    });
    try {
      const result = await scanner.scanFile(file, false);
      return result;
    } finally {
      try { await scanner.clear(); } catch (e) {}
    }
  }

  async function toggleTorch() {
    if (!_instance || !_running) return false;
    try {
      _torchOn = !_torchOn;
      await _instance.applyVideoConstraints({
        advanced: [{ torch: _torchOn }]
      });
      return _torchOn;
    } catch (e) {
      _torchOn = false;
      Toast.show('Senter tidak didukung oleh kamera perangkat ini.', 'warning');
      return false;
    }
  }

  function openQuickScanModal(onPicked) {
    const locs = Store.getActiveLocators();
    const L = (id, zh) => (window.I18n ? I18n.l(id, zh) : id);
    Modal.open(`
      <div class="p-4 border-b border-border-crisp flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-primary-container">qr_code_scanner</span>
          <h3 class="font-bold text-base text-on-surface">${L('Scan Barcode / QR Lokator', '扫描库位条码 / 二维码')}</h3>
        </div>
        <button type="button" onclick="Scanner.stop(); Modal.close()" class="w-9 h-9 rounded-full hover:bg-bg-canvas flex items-center justify-center">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="p-4 flex flex-col gap-3.5 overflow-y-auto">
        <form id="modal-scan-manual-form" class="flex gap-2">
          <input id="modal-scan-manual" type="text" placeholder="${L('Scan alat / ketik kode (mis: LOC-A4 atau A4)...', '扫码枪扫描或输入代码 (如 LOC-A4 或 A4)...')}"
            class="flex-1 h-11 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary-container" />
          <button type="submit" class="h-11 px-4 rounded-lg bg-primary-container text-white text-xs font-bold shrink-0">${L('Pilih', '选择')}</button>
        </form>
        <div class="bg-sidebar-dark rounded-xl overflow-hidden relative min-h-[200px] flex items-center justify-center">
          <div id="modal-qr-reader" class="w-full"></div>
          <div id="modal-qr-err" class="hidden p-4 text-center text-xs text-slate-300"></div>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">${L('Atau Pilih Lokator Manual:', '或手动选择库位：')}</p>
          <div class="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
            ${locs.map(l => `
              <button type="button" data-pick-loc="${Fmt.esc(l.Kode_Lokator)}"
                class="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary-container hover:text-white font-mono text-xs font-semibold transition-colors">
                ${Fmt.esc(l.Kode_Lokator)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `);

    const pickAndClose = async (rawCode) => {
      const found = Store.findLocatorByScan(rawCode);
      if (!found) {
        Toast.show('Barcode "' + rawCode + '" tidak cocok dengan Master Lokator.', 'warning');
        return;
      }
      playBeep();
      await stop();
      Modal.close();
      if (onPicked) onPicked(found.Kode_Lokator);
    };

    document.getElementById('modal-scan-manual-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = document.getElementById('modal-scan-manual').value.trim();
      if (v) await pickAndClose(v);
    });

    document.querySelectorAll('[data-pick-loc]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const code = btn.getAttribute('data-pick-loc');
        await stop();
        Modal.close();
        if (onPicked) onPicked(code);
      });
    });

    start('modal-qr-reader', async (text) => {
      await pickAndClose(text);
    }, (errMsg) => {
      const el = document.getElementById('modal-qr-err');
      if (el) {
        el.textContent = errMsg;
        el.classList.remove('hidden');
      }
    });
  }

  return {
    start,
    stop,
    switchCamera,
    scanImageFile,
    toggleTorch,
    playBeep,
    openQuickScanModal,
    isRunning: () => _running
  };
})();
