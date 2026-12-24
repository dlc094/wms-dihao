/**
 * ============================================================================
 * STORE & INSTANT SELECTORS (0ms Navigasi & Filter Lokal)
 * ============================================================================
 */
window.Store = (function () {
  const KEY_TOKEN = 'wms_gudang_token_v2';
  const KEY_CACHE = 'wms_gudang_boot_v2';

  const state = {
    token: '',
    user: null,
    locators: [],
    buyers: [],
    poOrders: [],
    stock: [],
    logs: [],
    stoDocs: [],
    users: [],
    auditLogs: [],
    docTemplates: [],
    struk: { templates: [], printer: { lebar: 58, metode: 'BROWSER', rangkap: 1 } },
    rahasia: null,
    lastSyncAt: 0,
    syncing: false,
    booting: false
  };

  function hydrate() {
    try {
      state.token = localStorage.getItem(KEY_TOKEN) || '';
      const raw = localStorage.getItem(KEY_CACHE);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && cached.user) {
          applyBoot(cached, false);
        }
      }
    } catch (e) {}
  }

  function setSession(token, user) {
    state.token = token || '';
    state.user = user || null;
    try {
      if (token) localStorage.setItem(KEY_TOKEN, token);
      else localStorage.removeItem(KEY_TOKEN);
    } catch (e) {}
  }

  function clearSession() {
    state.token = '';
    state.user = null;
    state.locators = [];
    state.buyers = [];
    state.poOrders = [];
    state.stock = [];
    state.logs = [];
    state.stoDocs = [];
    state.users = [];
    state.auditLogs = [];
    state.lastSyncAt = 0;
    try {
      localStorage.removeItem(KEY_TOKEN);
      localStorage.removeItem(KEY_CACHE);
    } catch (e) {}
  }

  function saveCache() {
    try {
      const payload = {
        user: state.user,
        locators: state.locators,
        buyers: state.buyers,
        poOrders: state.poOrders,
        stock: state.stock,
        logs: state.logs.slice(0, 400),
        stoDocs: state.stoDocs,
        users: state.users,
        docTemplates: state.docTemplates,
        struk: state.struk,
        lastSyncAt: state.lastSyncAt
      };
      localStorage.setItem(KEY_CACHE, JSON.stringify(payload));
    } catch (e) {}
  }

  function applyBoot(data, persist) {
    if (!data) return;
    if (data.user) state.user = data.user;
    if (Array.isArray(data.locators)) state.locators = data.locators;
    if (Array.isArray(data.buyers)) state.buyers = data.buyers;
    if (Array.isArray(data.poOrders)) state.poOrders = data.poOrders;
    if (Array.isArray(data.stock)) state.stock = data.stock;
    if (Array.isArray(data.logs)) state.logs = data.logs;
    if (Array.isArray(data.stoDocs)) state.stoDocs = data.stoDocs;
    if (Array.isArray(data.users)) state.users = data.users;
    if (Array.isArray(data.auditLogs)) state.auditLogs = data.auditLogs;
    if (Array.isArray(data.docTemplates)) state.docTemplates = data.docTemplates;
    if (data.struk) state.struk = data.struk;
    if (data.rahasia) state.rahasia = data.rahasia;
    state.lastSyncAt = data.lastSyncAt || Date.now();
    if (persist !== false) saveCache();
  }

  function patchAfterWrite(data) {
    if (!data) return;
    if (Array.isArray(data.stock)) state.stock = data.stock;
    if (data.log) {
      state.logs = [data.log].concat(state.logs).slice(0, 600);
    }
    if (Array.isArray(data.logs)) state.logs = data.logs;
    if (Array.isArray(data.stoDocs)) state.stoDocs = data.stoDocs;
    if (Array.isArray(data.locators)) state.locators = data.locators;
    if (Array.isArray(data.buyers)) state.buyers = data.buyers;
    if (Array.isArray(data.poOrders)) state.poOrders = data.poOrders;
    if (Array.isArray(data.users)) state.users = data.users;
    state.lastSyncAt = Date.now();
    saveCache();
  }

  function getToken() {
    return state.token;
  }

  function isManagerOrOwner() {
    const r = state.user && state.user.role;
    return r === 'MANAGER_GUDANG' || r === 'OWNER';
  }

  function isOwner() {
    return (state.user && state.user.role) === 'OWNER';
  }

  function roleLabel(r) {
    if (r === 'OWNER') return window.I18n ? I18n.t('role_owner') : 'Owner';
    if (r === 'MANAGER_GUDANG') return window.I18n ? I18n.t('role_manager') : 'Manager Gudang';
    return window.I18n ? I18n.t('role_admin') : 'Admin Gudang';
  }

  function getActiveLocators() {
    return state.locators.filter(l => String(l.Status_Aktif).toUpperCase() === 'AKTIF');
  }

  function getActiveBuyers() {
    return (state.buyers || []).filter(b => String(b.Status_Aktif).toUpperCase() === 'AKTIF');
  }

  function getOpenPoOrders() {
    return (state.poOrders || []).filter(p => String(p.Status || '').toUpperCase() !== 'DITUTUP');
  }

  function getPoDashboardStats(list) {
    const src = Array.isArray(list) ? list : (state.poOrders || []);
    const poSet = new Set();
    let totalOrderPcs = 0, totalOrderKtn = 0;
    let totalMasukPcs = 0, totalMasukKtn = 0;
    let totalSisaPcs = 0, totalSisaKtn = 0;
    const byCurrency = {};
    const owner = isOwner();

    src.forEach(p => {
      const code = String(p.PO_Internal || '').trim();
      if (code) poSet.add(code.toUpperCase());
      const ord = Number(p.Qty_Order || 0);
      const ordKtn = Number(p.Kemasan_Order || 0);
      const msk = Number(p.Qty_Masuk || 0);
      const mskKtn = Number(p.Kemasan_Masuk || 0);
      const sisa = Math.max(0, ord - msk);
      const sisaKtn = Math.max(0, ordKtn - mskKtn);

      totalOrderPcs += ord;
      totalOrderKtn += ordKtn;
      totalMasukPcs += msk;
      totalMasukKtn += mskKtn;
      totalSisaPcs += sisa;
      totalSisaKtn += sisaKtn;

      if (owner) {
        const cur = String(p.Mata_Uang || 'IDR').toUpperCase() || 'IDR';
        const harga = Number(p.Harga || 0);
        if (!byCurrency[cur]) byCurrency[cur] = { orderVal: 0, masukVal: 0, sisaVal: 0 };
        byCurrency[cur].orderVal += ord * harga;
        byCurrency[cur].masukVal += Math.min(msk, ord) * harga;
        byCurrency[cur].sisaVal += sisa * harga;
      }
    });

    return {
      uniquePoCount: poSet.size,
      rowCount: src.length,
      totalOrderPcs,
      totalOrderKtn,
      totalMasukPcs,
      totalMasukKtn,
      totalSisaPcs,
      totalSisaKtn,
      byCurrency
    };
  }

  function normalizeScanToken(s) {
    return String(s || '')
      .replace(/[\r\n\t\x00-\x1f\u200B-\u200D\uFEFF]/g, '')
      .trim()
      .toUpperCase();
  }

  function stripLocatorNoise(s) {
    return normalizeScanToken(s)
      .replace(/^LOC[-_\s]*/i, '')
      .replace(/[-_\s]+/g, '');
  }

  function findLocatorByScan(code) {
    let q = normalizeScanToken(code);
    if (!q) return null;

    // Jika barcode/QR berisi URL dengan parameter ?lokator=... atau #lokator=...
    const urlMatch = q.match(/[?&#](?:LOKATOR|LOC)=([^&#]+)/i);
    if (urlMatch && urlMatch[1]) {
      try {
        q = normalizeScanToken(decodeURIComponent(urlMatch[1]));
      } catch (e) {
        q = normalizeScanToken(urlMatch[1]);
      }
    }

    // 1. Cocok persis dengan Kode_Lokator atau Kode_Barcode
    const exact = state.locators.find(l =>
      normalizeScanToken(l.Kode_Lokator) === q ||
      normalizeScanToken(l.Kode_Barcode) === q
    );
    if (exact) return exact;

    // 2. Cocok toleran (abaikan spasi/tanda hubung atau awalan LOC-)
    const qClean = stripLocatorNoise(q);
    if (!qClean) return null;
    return state.locators.find(l =>
      stripLocatorNoise(l.Kode_Lokator) === qClean ||
      stripLocatorNoise(l.Kode_Barcode) === qClean
    ) || null;
  }

  function findStockByScan(code) {
    const q = normalizeScanToken(code);
    if (!q) return [];
    return state.stock.filter(s => {
      const id = normalizeScanToken(s.ID_Stok);
      const poSize = normalizeScanToken((s.PO_Buyer || '') + '-' + (s.Size || ''));
      const po = normalizeScanToken(s.PO_Buyer);
      return id === q || poSize === q || (po && po === q);
    });
  }

  function getStockByLocator(kodeLokator) {
    const k = String(kodeLokator || '').trim().toUpperCase();
    return state.stock.filter(s => String(s.Lokator || '').trim().toUpperCase() === k);
  }

  function getPendingStoCount() {
    return state.stoDocs.filter(d => d.Status === 'MENUNGGU_APPROVAL').length;
  }

  function getAutocompleteItems() {
    const map = {};
    state.stock.forEach(s => {
      const k = [s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Warna, s.Size].join('|');
      if (!map[k]) {
        map[k] = {
          Nama_Barang: s.Nama_Barang,
          Brand: s.Brand,
          PO_Buyer: s.PO_Buyer,
          PO_Internal: s.PO_Internal,
          Warna: s.Warna,
          Size: s.Size,
          Satuan: s.Satuan || 'Pcs'
        };
      }
    });
    return Object.values(map);
  }

  function getDistinctField(list, field) {
    const set = new Set();
    (list || []).forEach(r => {
      const v = String(r[field] || '').trim();
      if (v) set.add(v);
    });
    return Array.from(set).sort();
  }

  function getDashboardStats(days) {
    days = Number(days || 7);
    const totalPcs = state.stock.reduce((a, b) => a + Number(b.Qty_Pcs || 0), 0);
    const totalKtn = state.stock.reduce((a, b) => a + Number(b.Kemasan_Karton || 0), 0);
    const activePoSet = new Set(state.stock.map(s => String(s.PO_Buyer || '').trim()).filter(Boolean));

    const todayStr = new Date().toISOString().slice(0, 10);
    let todayInPcs = 0, todayInKtn = 0, todayOutPcs = 0, todayOutKtn = 0;

    state.logs.forEach(l => {
      const dStr = String(l.Timestamp || '').slice(0, 10);
      if (dStr !== todayStr) return;
      if (l.Jenis_Transaksi === 'MASUK_PRODUKSI') {
        todayInPcs += Number(l.Qty_Pcs || 0);
        todayInKtn += Number(l.Kemasan_Karton || 0);
      } else if (l.Jenis_Transaksi === 'KELUAR_BUYER') {
        todayOutPcs += Number(l.Qty_Pcs || 0);
        todayOutKtn += Number(l.Kemasan_Karton || 0);
      }
    });

    const locale = (window.I18n && I18n.isZh()) ? 'zh-CN' : 'id-ID';
    // Seri harian N hari terakhir
    const daily = [];
    for (let i = days - 1; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const iso = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString(locale, { day: '2-digit', month: 'short' });
      daily.push({ date: iso, label: label, inPcs: 0, outPcs: 0 });
    }
    const dayMap = {};
    daily.forEach(d => { dayMap[d.date] = d; });
    state.logs.forEach(l => {
      const d = dayMap[String(l.Timestamp || '').slice(0, 10)];
      if (!d) return;
      if (l.Jenis_Transaksi === 'MASUK_PRODUKSI') d.inPcs += Number(l.Qty_Pcs || 0);
      if (l.Jenis_Transaksi === 'KELUAR_BUYER') d.outPcs += Number(l.Qty_Pcs || 0);
    });

    // Komposisi Brand
    const brandMap = {};
    state.stock.forEach(s => {
      const b = String(s.Brand || 'Lainnya').trim() || 'Lainnya';
      brandMap[b] = (brandMap[b] || 0) + Number(s.Qty_Pcs || 0);
    });
    const brands = Object.keys(brandMap)
      .map(b => ({ brand: b, pcs: brandMap[b], pct: totalPcs ? Math.round((brandMap[b] / totalPcs) * 100) : 0 }))
      .sort((a, b) => b.pcs - a.pcs);

    // Okupansi per lokator
    const locQty = {};
    state.stock.forEach(s => {
      const k = String(s.Lokator || '').trim().toUpperCase();
      locQty[k] = (locQty[k] || 0) + Number(s.Qty_Pcs || 0);
    });

    return {
      totalPcs,
      totalKtn,
      activePoCount: activePoSet.size,
      todayInPcs,
      todayInKtn,
      todayOutPcs,
      todayOutKtn,
      daily,
      brands,
      locQty
    };
  }

  function toYmdStr(val) {
    if (!val) return '';
    const s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const d = new Date(s);
    if (isNaN(d.getTime())) return s.slice(0, 10);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function buildKartuStok(kodeLokator, opts) {
    opts = opts || {};
    const target = String(kodeLokator || '').trim().toUpperCase();
    const locObj = (state.locators || []).find(l => String(l.Kode_Lokator || '').trim().toUpperCase() === target) || {
      Kode_Lokator: kodeLokator || '-',
      Zona_Area: '-',
      Kode_Barcode: kodeLokator ? ('LOC-' + kodeLokator) : '-',
      Kapasitas_Keterangan: '',
      Status_Aktif: 'AKTIF'
    };
    const canonical = String(locObj.Kode_Lokator || kodeLokator || '').trim();
    const canonicalUp = canonical.toUpperCase();

    const stockSrc = Array.isArray(opts.stockSource) ? opts.stockSource : (state.stock || []);
    const logsSrc = Array.isArray(opts.logsSource) ? opts.logsSource : (state.logs || []);

    const unfilteredStock = stockSrc.filter(s => String(s.Lokator || '').trim().toUpperCase() === canonicalUp);
    const curTotalPcs = unfilteredStock.reduce((a, b) => a + Number(b.Qty_Pcs || 0), 0);
    const curTotalKtn = unfilteredStock.reduce((a, b) => a + Number(b.Kemasan_Karton || 0), 0);

    // Kumpulkan seluruh mutasi yang melibatkan lokator ini, urutkan kronologis (terlama -> terbaru)
    const rawMatched = [];
    logsSrc.forEach(l => {
      const jenis = String(l.Jenis_Transaksi || '');
      const asal = String(l.Lokator_Asal || '').trim().toUpperCase();
      const tujuan = String(l.Lokator_Tujuan || '').trim().toUpperCase();
      const qty = Number(l.Qty_Pcs || 0);
      const ktn = Number(l.Kemasan_Karton || 0);

      let masukPcs = 0, keluarPcs = 0, masukKtn = 0, keluarKtn = 0;
      let deltaPcs = 0, deltaKtn = 0;
      let arah = '', pihak = '';

      if (jenis === 'MASUK_PRODUKSI') {
        if (tujuan !== canonicalUp) return;
        masukPcs = qty; masukKtn = ktn;
        deltaPcs = qty; deltaKtn = ktn;
        arah = 'MASUK'; pihak = l.Lokator_Asal || 'PRODUKSI';
      } else if (jenis === 'KELUAR_BUYER') {
        if (asal !== canonicalUp) return;
        keluarPcs = qty; keluarKtn = ktn;
        deltaPcs = -qty; deltaKtn = -ktn;
        arah = 'KELUAR'; pihak = l.Buyer ? ('BUYER: ' + l.Buyer) : (l.Lokator_Tujuan || 'BUYER');
      } else if (jenis === 'PINDAH_LOKASI') {
        if (asal === canonicalUp) {
          keluarPcs = qty; keluarKtn = ktn;
          deltaPcs = -qty; deltaKtn = -ktn;
          arah = 'PINDAH KELUAR'; pihak = '→ ' + (l.Lokator_Tujuan || '-');
        } else if (tujuan === canonicalUp) {
          masukPcs = qty; masukKtn = ktn;
          deltaPcs = qty; deltaKtn = ktn;
          arah = 'PINDAH MASUK'; pihak = '← ' + (l.Lokator_Asal || '-');
        } else {
          return;
        }
      } else if (jenis === 'PENYESUAIAN_STO') {
        if (tujuan !== canonicalUp && asal !== canonicalUp) return;
        deltaPcs = qty; deltaKtn = ktn;
        if (qty >= 0) { masukPcs = qty; masukKtn = Math.max(0, ktn); }
        else { keluarPcs = Math.abs(qty); keluarKtn = Math.abs(Math.min(0, ktn)); }
        arah = 'STO'; pihak = 'STOK OPNAME';
      } else if (jenis === 'KOREKSI_DATA') {
        if (asal === canonicalUp && tujuan === canonicalUp) {
          deltaPcs = qty; deltaKtn = ktn;
          if (qty >= 0) { masukPcs = qty; masukKtn = Math.max(0, ktn); }
          else { keluarPcs = Math.abs(qty); keluarKtn = Math.abs(Math.min(0, ktn)); }
          arah = 'KOREKSI'; pihak = 'KOREKSI DATA';
        } else if (asal === canonicalUp) {
          deltaPcs = qty < 0 ? qty : 0;
          deltaKtn = ktn < 0 ? ktn : 0;
          if (qty < 0) { keluarPcs = Math.abs(qty); keluarKtn = Math.abs(ktn); }
          arah = 'KOREKSI'; pihak = '→ ' + (l.Lokator_Tujuan || '-');
        } else if (tujuan === canonicalUp) {
          deltaPcs = qty > 0 ? qty : 0;
          deltaKtn = ktn > 0 ? ktn : 0;
          if (qty > 0) { masukPcs = qty; masukKtn = ktn; }
          arah = 'KOREKSI'; pihak = '← ' + (l.Lokator_Asal || '-');
        } else {
          return;
        }
      } else if (jenis === 'BATAL_TRANSAKSI') {
        if (tujuan === canonicalUp) {
          masukPcs = qty; masukKtn = ktn;
          deltaPcs = qty; deltaKtn = ktn;
          arah = 'BATAL (+)'; pihak = '← ' + (l.Lokator_Asal || '-');
        } else if (asal === canonicalUp) {
          keluarPcs = qty; keluarKtn = ktn;
          deltaPcs = -qty; deltaKtn = -ktn;
          arah = 'BATAL (-)'; pihak = '→ ' + (l.Lokator_Tujuan || '-');
        } else {
          return;
        }
      } else {
        return;
      }

      const ts = new Date(l.Timestamp || 0).getTime() || 0;
      const tglDoc = jenis === 'KELUAR_BUYER'
        ? (toYmdStr(l.Tanggal_Keluar) || toYmdStr(l.Timestamp))
        : jenis === 'MASUK_PRODUKSI'
          ? (toYmdStr(l.Tanggal_Masuk) || toYmdStr(l.Timestamp))
          : (toYmdStr(l.Timestamp) || toYmdStr(l.Tanggal_Keluar) || toYmdStr(l.Tanggal_Masuk));
      rawMatched.push({
        raw: l,
        ts,
        tglDoc,
        arah,
        pihak,
        masukPcs,
        keluarPcs,
        masukKtn,
        keluarKtn,
        deltaPcs,
        deltaKtn,
        saldoPcs: 0,
        saldoKtn: 0
      });
    });

    rawMatched.sort((a, b) => a.ts - b.ts);

    // Hitung saldo berjalan mundur dari stok aktual saat ini agar saldo akhir selalu konsisten
    let balPcs = curTotalPcs;
    let balKtn = curTotalKtn;
    for (let i = rawMatched.length - 1; i >= 0; i--) {
      rawMatched[i].saldoPcs = balPcs;
      rawMatched[i].saldoKtn = balKtn;
      balPcs -= rawMatched[i].deltaPcs;
      balKtn -= rawMatched[i].deltaKtn;
    }

    const q = String(opts.q || '').trim().toLowerCase();
    const from = String(opts.from || '').trim();
    const to = String(opts.to || '').trim();

    const filteredStock = q ? unfilteredStock.filter(s =>
      [s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Warna, s.Size, s.Keterangan]
        .join(' ').toLowerCase().includes(q)
    ) : unfilteredStock;

    const filteredMutations = rawMatched.filter(m => {
      if (from && m.tglDoc < from) return false;
      if (to && m.tglDoc > to) return false;
      if (q) {
        const l = m.raw;
        const hay = [l.ID_Transaksi, l.Nama_Barang, l.Brand, l.PO_Buyer, l.PO_Internal, l.Warna, l.Size, l.Buyer, l.Petugas_Nama, l.Keterangan, m.arah, m.pihak].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const totalStockPcs = filteredStock.reduce((a, b) => a + Number(b.Qty_Pcs || 0), 0);
    const totalStockKtn = filteredStock.reduce((a, b) => a + Number(b.Kemasan_Karton || 0), 0);
    const poCount = new Set(filteredStock.map(s => String(s.PO_Buyer || '').trim()).filter(Boolean)).size;

    const totalMasukPcs = filteredMutations.reduce((a, m) => a + m.masukPcs, 0);
    const totalMasukKtn = filteredMutations.reduce((a, m) => a + m.masukKtn, 0);
    const totalKeluarPcs = filteredMutations.reduce((a, m) => a + m.keluarPcs, 0);
    const totalKeluarKtn = filteredMutations.reduce((a, m) => a + m.keluarKtn, 0);

    let saldoAwalPcs = curTotalPcs;
    let saldoAwalKtn = curTotalKtn;
    let saldoAkhirPcs = curTotalPcs;
    let saldoAkhirKtn = curTotalKtn;

    if (filteredMutations.length) {
      saldoAwalPcs = filteredMutations[0].saldoPcs - filteredMutations[0].deltaPcs;
      saldoAwalKtn = filteredMutations[0].saldoKtn - filteredMutations[0].deltaKtn;
      saldoAkhirPcs = filteredMutations[filteredMutations.length - 1].saldoPcs;
      saldoAkhirKtn = filteredMutations[filteredMutations.length - 1].saldoKtn;
    }

    return {
      locator: locObj,
      currentStock: filteredStock,
      totalStockPcs,
      totalStockKtn,
      skuCount: filteredStock.length,
      poCount,
      mutations: filteredMutations,
      totalMutasiCount: rawMatched.length,
      totalMasukPcs,
      totalMasukKtn,
      totalKeluarPcs,
      totalKeluarKtn,
      saldoAwalPcs,
      saldoAwalKtn,
      saldoAkhirPcs,
      saldoAkhirKtn
    };
  }

  function buildAllKartuStok(opts) {
    opts = opts || {};
    const onlyWithActivity = Boolean(opts.onlyWithActivity);
    const list = (state.locators || []).map(l => buildKartuStok(l.Kode_Lokator, opts));
    return onlyWithActivity
      ? list.filter(k => k.currentStock.length > 0 || k.mutations.length > 0)
      : list;
  }

  hydrate();

  return {
    state,
    hydrate,
    setSession,
    clearSession,
    saveCache,
    applyBoot,
    patchAfterWrite,
    getToken,
    isManagerOrOwner,
    isOwner,
    roleLabel,
    getActiveLocators,
    getActiveBuyers,
    getOpenPoOrders,
    getPoDashboardStats,
    findLocatorByScan,
    findStockByScan,
    getStockByLocator,
    getPendingStoCount,
    getAutocompleteItems,
    getDistinctField,
    getDashboardStats,
    buildKartuStok,
    buildAllKartuStok
  };
})();

/**
 * Helper Escaping HTML, Format Tanggal & Angka
 */
window.Fmt = {
  esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },
  num(n) {
    const loc = (window.I18n && I18n.isZh()) ? 'zh-CN' : 'id-ID';
    return Number(n || 0).toLocaleString(loc);
  },
  money(n, currency) {
    const cur = String(currency || 'IDR').toUpperCase();
    const val = Number(n || 0);
    if (cur === 'USD') {
      return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    if (cur === 'RMB' || cur === 'CNY') {
      return '¥' + val.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return 'Rp ' + Math.round(val).toLocaleString('id-ID');
  },
  todayYmd() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  ymd(val) {
    if (!val) return '';
    const s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const d = new Date(s);
    if (isNaN(d.getTime())) return s.slice(0, 10);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  dateTime(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    const loc = (window.I18n && I18n.isZh()) ? 'zh-CN' : 'id-ID';
    return d.toLocaleDateString(loc, { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' ' + d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
  },
  dateShort(iso) {
    if (!iso) return '-';
    const s = String(iso).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(s);
    if (isNaN(d.getTime())) return s;
    const loc = (window.I18n && I18n.isZh()) ? 'zh-CN' : 'id-ID';
    return d.toLocaleDateString(loc, { day: '2-digit', month: 'short', year: 'numeric' });
  },
  trxBadge(jenis) {
    const t = window.I18n ? (k) => I18n.t(k) : (k) => k;
    if (jenis === 'MASUK_PRODUKSI') return `<span class="px-2.5 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-semibold">${t('trx_masuk')}</span>`;
    if (jenis === 'KELUAR_BUYER') return `<span class="px-2.5 py-0.5 rounded-full bg-danger-badge-bg text-danger-badge-text text-xs font-semibold">${t('trx_keluar')}</span>`;
    if (jenis === 'PINDAH_LOKASI') return `<span class="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-semibold">${t('trx_pindah')}</span>`;
    if (jenis === 'KOREKSI_DATA') return `<span class="px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary-container text-xs font-semibold">${t('trx_koreksi')}</span>`;
    if (jenis === 'BATAL_TRANSAKSI') return `<span class="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold">${t('trx_batal')}</span>`;
    return `<span class="px-2.5 py-0.5 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-semibold">${t('trx_sto')}</span>`;
  }
};

/**
 * Toast Notification System
 */
window.Toast = {
  show(message, type) {
    type = type || 'info';
    const root = document.getElementById('toast-root');
    if (!root) return;
    const colors = {
      success: 'bg-inbound-green text-white',
      error: 'bg-danger-red text-white',
      warning: 'bg-sto-amber text-white',
      info: 'bg-sidebar-dark text-white'
    };
    const icons = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info'
    };
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold view-enter ' + (colors[type] || colors.info);
    el.innerHTML = `<span class="material-symbols-outlined text-[20px] shrink-0">${icons[type] || 'info'}</span><span class="flex-1">${Fmt.esc(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }
};

/**
 * Global Modal Controller
 */
window.Modal = {
  open(html, maxWidthClass) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="w-full ${maxWidthClass || 'md:max-w-lg'} bg-surface-white rounded-t-2xl md:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden view-enter" onclick="event.stopPropagation()">
        ${html}
      </div>
    `;
    root.classList.remove('hidden');
    root.onclick = () => Modal.close();
  },
  close() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
    root.onclick = null;
  }
};
