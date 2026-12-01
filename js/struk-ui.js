/**
 * ============================================================================
 * STRUK UI — PRATINJAU CETAK THERMAL & EDITOR TEMPLATE OWNER
 * ============================================================================
 */
window.StrukUI = (function () {
  function pratinjau(opts) {
    const tpl = StrukPrinter.getTemplate(opts.kode || 'LABEL_LOKATOR');
    if (!tpl) {
      Toast.show('Template cetak thermal belum tersedia.', 'error');
      return;
    }

    const prefs = StrukPrinter.getPrefs();
    let lebar = Number(opts.lebar || prefs.lebar || tpl.lebar || 58);
    let metode = prefs.metode || 'BROWSER';
    let rangkap = Number(prefs.rangkap || 1);

    const renderPreview = () => {
      const lines = StrukEngine.parseLines(tpl.template, opts.data || {}, lebar);
      const rendered = StrukEngine.renderHtml(lines, lebar);
      const box = document.getElementById('struk-preview-box');
      if (box) {
        box.innerHTML = rendered.html;
        rendered.mountBarcodes(box);
      }
      return { lines, rendered };
    };

    Modal.open(`
      <div class="p-4 border-b border-border-crisp flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-primary-container">receipt_long</span>
          <div>
            <h3 class="font-bold text-base text-on-surface">Pratinjau Cetak Thermal</h3>
            <p class="text-xs text-text-secondary">${Fmt.esc(tpl.nama)}</p>
          </div>
        </div>
        <button type="button" onclick="Modal.close()" class="w-9 h-9 rounded-full hover:bg-bg-canvas flex items-center justify-center">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="p-4 flex flex-col gap-4 overflow-y-auto bg-bg-canvas">
        <div class="grid grid-cols-3 gap-2 bg-surface-white p-3 rounded-xl border border-border-crisp text-xs">
          <div>
            <label class="font-semibold text-text-secondary block mb-1">Lebar Kertas</label>
            <select id="st-opt-lebar" class="w-full h-9 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-semibold">
              <option value="58" ${lebar === 58 ? 'selected' : ''}>58 mm (32 kol)</option>
              <option value="80" ${lebar === 80 ? 'selected' : ''}>80 mm (48 kol)</option>
            </select>
          </div>
          <div>
            <label class="font-semibold text-text-secondary block mb-1">Metode Cetak</label>
            <select id="st-opt-metode" class="w-full h-9 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-semibold">
              <option value="BROWSER" ${metode === 'BROWSER' ? 'selected' : ''}>Dialog Browser</option>
              <option value="BLUETOOTH" ${metode === 'BLUETOOTH' ? 'selected' : ''}>Web Bluetooth</option>
              <option value="RAWBT" ${metode === 'RAWBT' ? 'selected' : ''}>RawBT Android</option>
            </select>
          </div>
          <div>
            <label class="font-semibold text-text-secondary block mb-1">Rangkap</label>
            <select id="st-opt-rangkap" class="w-full h-9 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-semibold">
              <option value="1" ${rangkap === 1 ? 'selected' : ''}>1x Cetak</option>
              <option value="2" ${rangkap === 2 ? 'selected' : ''}>2x Rangkap</option>
              <option value="3" ${rangkap === 3 ? 'selected' : ''}>3x Rangkap</option>
            </select>
          </div>
        </div>

        <div id="struk-preview-box" class="py-2 flex justify-center overflow-x-auto"></div>
      </div>
      <div class="p-4 border-t border-border-crisp bg-surface-white flex flex-wrap items-center justify-between gap-2">
        <button type="button" id="st-copy-wa" class="px-3.5 py-2.5 rounded-lg border border-border-crisp text-xs font-semibold text-on-surface hover:bg-bg-canvas flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[16px] text-inbound-green">content_copy</span>
          Salin Teks WA
        </button>
        <div class="flex items-center gap-2">
          <button type="button" onclick="Modal.close()" class="px-4 py-2.5 rounded-lg border border-border-crisp text-sm font-semibold text-text-secondary">Tutup</button>
          <button type="button" id="st-btn-print" class="px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-bold flex items-center gap-1.5 shadow-sm">
            <span class="material-symbols-outlined text-[18px]">print</span>
            Cetak Sekarang
          </button>
        </div>
      </div>
    `, 'md:max-w-xl');

    let current = renderPreview();

    const syncOpts = () => {
      lebar = Number(document.getElementById('st-opt-lebar').value);
      metode = document.getElementById('st-opt-metode').value;
      rangkap = Number(document.getElementById('st-opt-rangkap').value);
      StrukPrinter.saveLocalPrefs({ lebar, metode, rangkap, potong: true });
      current = renderPreview();
    };

    document.getElementById('st-opt-lebar').addEventListener('change', syncOpts);
    document.getElementById('st-opt-metode').addEventListener('change', syncOpts);
    document.getElementById('st-opt-rangkap').addEventListener('change', syncOpts);

    document.getElementById('st-copy-wa').addEventListener('click', async () => {
      const txt = StrukEngine.toPlainText(current.lines);
      try {
        await navigator.clipboard.writeText(txt);
        Toast.show('Teks struk disalin untuk dikirim ke WhatsApp.', 'success');
      } catch (e) {
        Toast.show('Gagal menyalin teks.', 'error');
      }
    });

    document.getElementById('st-btn-print').addEventListener('click', () => {
      StrukPrinter.cetak(current.lines, current.rendered, { lebar, metode, rangkap, potong: true });
    });
  }

  function openOwnerEditor() {
    const templates = StrukPrinter.getAllTemplates();
    if (!templates.length) {
      Toast.show('Tidak ada template thermal.', 'warning');
      return;
    }
    let activeTpl = templates[0];

    const sampleData = {
      KODE_LOKATOR: 'A5',
      ZONA_AREA: 'Zona A • Rak Utama',
      KODE_BARCODE: 'LOC-A5',
      NAMA_BARANG: 'Kemeja Lengan Panjang',
      BRAND: 'ZARA',
      PO_BUYER: 'PO-2026-01',
      PO_INTERNAL: 'INT-042',
      WARNA: 'Navy',
      SIZE: 'L',
      LOKATOR: 'A5',
      QTY_PCS: 200,
      KEMASAN_KARTON: 10,
      SATUAN: 'Pcs',
      KETERANGAN: 'Batch ekspor siap kirim',
      JENIS_TRANSAKSI: 'MASUK_PRODUKSI',
      ID_TRANSAKSI: 'TRX-SAMPLE01',
      TANGGAL: new Date().toLocaleDateString('id-ID'),
      PETUGAS: 'Budi',
      LOKATOR_ASAL: 'PRODUKSI',
      LOKATOR_TUJUAN: 'A5',
      URL_VERIFIKASI: window.location.origin
    };

    Modal.open(`
      <div class="p-4 border-b border-border-crisp flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-primary-container">tune</span>
          <h3 class="font-bold text-base text-on-surface">Editor Template Thermal (Owner)</h3>
        </div>
        <button type="button" onclick="Modal.close()" class="w-9 h-9 rounded-full hover:bg-bg-canvas flex items-center justify-center">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
        <div class="flex flex-col gap-3">
          <div>
            <label class="text-xs font-semibold text-text-secondary block mb-1">Pilih Template</label>
            <select id="ed-tpl-select" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
              ${templates.map(t => `<option value="${Fmt.esc(t.kode)}">${Fmt.esc(t.nama)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-xs font-semibold text-text-secondary block mb-1">Direktif ([C], [B], [2], [LR], [BAR], [QR], [-], [CUT])</label>
            <textarea id="ed-tpl-text" rows="11" class="w-full p-3 rounded-xl border border-border-crisp bg-bg-canvas font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary-container">${Fmt.esc(activeTpl.template)}</textarea>
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <span class="text-xs font-semibold text-text-secondary">Pratinjau Langsung (58mm)</span>
          <div id="ed-tpl-preview" class="flex-1 bg-bg-canvas p-3 rounded-xl border border-border-crisp flex items-center justify-center overflow-auto"></div>
        </div>
      </div>
      <div class="p-4 border-t border-border-crisp flex items-center justify-between gap-2">
        <button type="button" id="ed-tpl-reset" class="px-3.5 py-2 rounded-lg text-xs font-semibold text-danger-red hover:bg-danger-badge-bg">Reset Bawaan</button>
        <div class="flex gap-2">
          <button type="button" onclick="Modal.close()" class="px-4 py-2 rounded-lg border border-border-crisp text-sm font-semibold">Batal</button>
          <button type="button" id="ed-tpl-save" class="px-5 py-2 rounded-lg bg-primary-container text-white text-sm font-bold hover:bg-primary-hover">Simpan Template</button>
        </div>
      </div>
    `, 'md:max-w-3xl');

    const sel = document.getElementById('ed-tpl-select');
    const ta = document.getElementById('ed-tpl-text');
    const prev = document.getElementById('ed-tpl-preview');

    const updateLive = () => {
      const lines = StrukEngine.parseLines(ta.value, sampleData, 58);
      const rendered = StrukEngine.renderHtml(lines, 58);
      prev.innerHTML = rendered.html;
      rendered.mountBarcodes(prev);
    };

    sel.addEventListener('change', () => {
      activeTpl = templates.find(t => t.kode === sel.value) || templates[0];
      ta.value = activeTpl.template;
      updateLive();
    });
    ta.addEventListener('input', updateLive);
    updateLive();

    document.getElementById('ed-tpl-save').addEventListener('click', async () => {
      const btn = document.getElementById('ed-tpl-save');
      btn.disabled = true;
      btn.textContent = 'Menyimpan...';
      const res = await Api.call('struk.simpan', {
        kode: activeTpl.kode,
        nama: activeTpl.nama,
        lebar: activeTpl.lebar || 58,
        template: ta.value
      });
      if (res.success) {
        Store.state.struk.templates = res.data;
        StrukPrinter.pasang({ templates: res.data });
        Store.saveCache();
        Toast.show(res.message, 'success');
        Modal.close();
      } else {
        Toast.show(res.message || 'Gagal menyimpan template.', 'error');
        btn.disabled = false;
        btn.textContent = 'Simpan Template';
      }
    });

    document.getElementById('ed-tpl-reset').addEventListener('click', async () => {
      if (!confirm('Kembalikan seluruh template thermal ke bawaan awal?')) return;
      const res = await Api.call('struk.reset', {});
      if (res.success) {
        Store.state.struk.templates = res.data;
        StrukPrinter.pasang({ templates: res.data });
        Store.saveCache();
        Toast.show(res.message, 'success');
        Modal.close();
      } else {
        Toast.show(res.message, 'error');
      }
    });
  }

  return {
    pratinjau,
    openOwnerEditor
  };
})();
