/**
 * ============================================================================
 * KAMERA SCANNER BARCODE & QR (Html5Qrcode — 100% Client-Side Tanpa Delay)
 * ============================================================================
 */
window.Scanner = (function () {
  let _instance = null;
  let _running = false;
  let _torchOn = false;

  async function stop() {
    if (_instance && _running) {
      try {
        await _instance.stop();
        await _instance.clear();
      } catch (e) {}
    }
    _running = false;
    _torchOn = false;
  }

  async function start(elementId, onDetected, onError) {
    await stop();
    if (typeof Html5Qrcode === 'undefined') {
      if (onError) onError('Pustaka kamera sedang dimuat. Coba sebentar lagi atau pilih lokator manual.');
      return false;
    }
    try {
      _instance = new Html5Qrcode(elementId);
      const config = {
        fps: 12,
        qrbox: function (w, h) {
          const edge = Math.min(w, h);
          const size = Math.max(160, Math.floor(edge * 0.72));
          return { width: size, height: Math.floor(size * 0.72) };
        },
        aspectRatio: 1.333333
      };

      await _instance.start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          if (onDetected) onDetected(decodedText);
        },
        () => {}
      );
      _running = true;
      return true;
    } catch (err) {
      _running = false;
      if (onError) onError('Kamera tidak tersedia atau izin ditolak. Gunakan pilihan lokator manual di bawah.');
      return false;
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
    Modal.open(`
      <div class="p-4 border-b border-border-crisp flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-primary-container">qr_code_scanner</span>
          <h3 class="font-bold text-base text-on-surface">Scan Barcode / QR Lokator</h3>
        </div>
        <button type="button" onclick="Scanner.stop(); Modal.close()" class="w-9 h-9 rounded-full hover:bg-bg-canvas flex items-center justify-center">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="p-4 flex flex-col gap-4 overflow-y-auto">
        <div class="bg-sidebar-dark rounded-xl overflow-hidden relative min-h-[220px] flex items-center justify-center">
          <div id="modal-qr-reader" class="w-full"></div>
          <div id="modal-qr-err" class="hidden p-4 text-center text-xs text-slate-300"></div>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Atau Pilih Lokator Manual:</p>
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

    document.querySelectorAll('[data-pick-loc]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const code = btn.getAttribute('data-pick-loc');
        await stop();
        Modal.close();
        if (onPicked) onPicked(code);
      });
    });

    start('modal-qr-reader', async (text) => {
      const found = Store.findLocatorByScan(text);
      const code = found ? found.Kode_Lokator : String(text || '').trim();
      await stop();
      Modal.close();
      if (onPicked) onPicked(code);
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
    toggleTorch,
    openQuickScanModal,
    isRunning: () => _running
  };
})();
