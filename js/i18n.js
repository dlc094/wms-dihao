/**
 * ============================================================================
 * INTERNATIONALIZATION (Bahasa Indonesia & Mandarin 中文)
 * ============================================================================
 */
window.I18n = (function () {
  const KEY_LANG = 'wms_gudang_lang_v1';
  let _lang = 'id';

  try {
    const saved = localStorage.getItem(KEY_LANG);
    if (saved === 'zh' || saved === 'id') _lang = saved;
  } catch (e) {}

  function applyHtmlLang() {
    if (document.documentElement) {
      document.documentElement.lang = _lang === 'zh' ? 'zh-CN' : 'id';
    }
  }
  applyHtmlLang();

  const DICT = {
    // App & Auth
    app_name: { id: 'FGMS', zh: 'FGMS' },
    app_sub: { id: 'Finish Good Management System', zh: 'Finish Good Management System' },
    role_owner: { id: 'Owner', zh: '老板' },
    role_manager: { id: 'Manager Gudang', zh: '仓库经理' },
    role_admin: { id: 'Admin Gudang', zh: '仓库管理员' },

    // Common Actions
    sync_data: { id: 'Sinkronkan Data', zh: '同步数据' },
    syncing: { id: 'Menyinkronkan...', zh: '正在同步...' },
    synced: { id: 'Tersinkronisasi', zh: '已同步' },
    logout: { id: 'Keluar', zh: '退出登录' },
    back: { id: 'Kembali', zh: '返回' },
    cancel: { id: 'Batal', zh: '取消' },
    close: { id: 'Tutup', zh: '关闭' },
    save: { id: 'Simpan', zh: '保存' },
    saving: { id: 'Menyimpan...', zh: '正在保存...' },
    edit: { id: 'Edit', zh: '编辑' },
    fix: { id: 'Perbaiki', zh: '修正' },
    delete_btn: { id: 'Hapus', zh: '删除' },
    print_btn: { id: 'Cetak', zh: '打印' },
    receipt_btn: { id: 'Struk', zh: '小票' },
    reset_filter: { id: 'Reset Filter', zh: '重置筛选' },
    export_excel: { id: 'UNDUH EXCEL', zh: '导出 EXCEL' },
    export_pdf: { id: 'UNDUH PDF', zh: '导出 PDF' },
    all: { id: 'Semua', zh: '全部' },
    active: { id: 'AKTIF', zh: '启用' },
    inactive: { id: 'NONAKTIF', zh: '停用' },
    lang_label: { id: 'Bahasa', zh: '语言' },

    // Navigation (Desktop & Mobile)
    nav_beranda: { id: 'Beranda', zh: '首页' },
    nav_scan: { id: 'Scan', zh: '扫码' },
    nav_scan_full: { id: 'Scan Barcode', zh: '扫描条码' },
    nav_stok: { id: 'Stok', zh: '库存' },
    nav_riwayat: { id: 'Riwayat', zh: '记录' },
    nav_dashboard: { id: 'Dashboard', zh: '仪表盘' },
    nav_mobile_mode: { id: 'Mode Operasi HP', zh: '手机操作模式' },
    nav_approval_sto: { id: 'Approval STO', zh: '盘点审批' },
    nav_perbaikan: { id: 'Perbaikan Data', zh: '数据修正' },
    nav_laporan: { id: 'Stok & Laporan Gudang', zh: '库存与仓库报表' },
    nav_laporan_short: { id: 'Laporan Stok & Log', zh: '库存与日志报表' },
    nav_laporan_keluar: { id: 'Laporan Barang Keluar', zh: '出库报表' },
    nav_kartu_stok: { id: 'Kartu Stok Lokator', zh: '库位库存卡' },
    nav_master_lokator: { id: 'Master Lokator & Label', zh: '库位主数据与标签' },
    nav_master_buyer: { id: 'Master Buyer', zh: '买家主数据' },
    nav_po_internal: { id: 'PO Internal', zh: '内部PO订单' },
    nav_manajemen_user: { id: 'Akun, Audit & Sistem', zh: '账号、审计与系统' },
    kartu_stok_btn: { id: 'Kartu Stok', zh: '库存卡' },
    unduh_kartu_stok: { id: 'Unduh Kartu Stok', zh: '下载库存卡' },

    // Transaction Badges
    trx_masuk: { id: 'MASUK', zh: '入库' },
    trx_keluar: { id: 'KELUAR', zh: '出库' },
    trx_pindah: { id: 'PINDAH', zh: '移位' },
    trx_koreksi: { id: 'KOREKSI', zh: '修正' },
    trx_batal: { id: 'BATAL', zh: '作废' },
    trx_sto: { id: 'STO', zh: '盘点' },

    // Fields
    tgl_masuk: { id: 'Tgl Masuk', zh: '入库日期' },
    tgl_keluar: { id: 'Tgl Keluar', zh: '出库日期' },
    lokator: { id: 'Lokator', zh: '库位' },
    nama_barang: { id: 'Nama Barang', zh: '货品名称' },
    brand: { id: 'Brand', zh: '品牌' },
    po_buyer: { id: 'PO Buyer', zh: '买家PO' },
    po_internal: { id: 'PO Internal', zh: '内部PO' },
    warna: { id: 'Warna', zh: '颜色' },
    size: { id: 'Size', zh: '尺码' },
    qty_pcs: { id: 'Qty (pcs)', zh: '数量 (件)' },
    karton: { id: 'Karton', zh: '箱数' },
    satuan: { id: 'Satuan', zh: '单位' },
    keterangan: { id: 'Keterangan', zh: '备注' },
    buyer: { id: 'Buyer', zh: '买家' },
    petugas: { id: 'Petugas', zh: '操作员' },
    aksi: { id: 'Aksi', zh: '操作' }
  };

  function getLang() {
    return _lang;
  }

  function isZh() {
    return _lang === 'zh';
  }

  function t(key) {
    const item = DICT[key];
    if (!item) return key;
    return item[_lang] || item.id || key;
  }

  function l(idText, zhText) {
    return _lang === 'zh' ? zhText : idText;
  }

  function setLang(lang) {
    const next = lang === 'zh' ? 'zh' : 'id';
    if (_lang === next) return;
    _lang = next;
    try { localStorage.setItem(KEY_LANG, next); } catch (e) {}
    applyHtmlLang();
    if (window.App && typeof window.App.onLanguageChanged === 'function') {
      window.App.onLanguageChanged();
    }
  }

  function renderSwitcher(variant) {
    const isId = _lang === 'id';
    if (variant === 'sidebar') {
      return `
        <div class="px-2 py-1.5 flex items-center justify-between gap-2 text-xs">
          <span class="flex items-center gap-1.5 text-slate-400 font-semibold">
            <span class="material-symbols-outlined text-[16px]">translate</span>
            <span>${t('lang_label')}</span>
          </span>
          <div class="inline-flex rounded-lg bg-white/10 p-0.5 text-[11px] font-bold">
            <button type="button" data-set-lang="id" class="px-2 py-1 rounded-md transition-colors ${isId ? 'bg-primary-container text-white' : 'text-slate-300 hover:text-white'}">ID</button>
            <button type="button" data-set-lang="zh" class="px-2 py-1 rounded-md transition-colors ${!isId ? 'bg-primary-container text-white' : 'text-slate-300 hover:text-white'}">中文</button>
          </div>
        </div>
      `;
    }
    if (variant === 'mobile-header') {
      return `
        <div class="inline-flex items-center rounded-full bg-surface-container-low border border-border-crisp p-0.5 text-[11px] font-bold shrink-0" title="${l('Ganti Bahasa (Indonesia / Mandarin)', '切换语言 (印尼语 / 中文)')}">
          <button type="button" data-set-lang="id" class="px-2 py-0.5 rounded-full transition-colors ${isId ? 'bg-primary-container text-white shadow-xs' : 'text-text-secondary hover:text-on-surface'}">ID</button>
          <button type="button" data-set-lang="zh" class="px-2 py-0.5 rounded-full transition-colors ${!isId ? 'bg-primary-container text-white shadow-xs' : 'text-text-secondary hover:text-on-surface'}">中文</button>
        </div>
      `;
    }
    if (variant === 'beranda') {
      return `
        <div class="bg-surface-white rounded-xl px-4 py-2.5 shadow-sm border border-border-crisp flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="material-symbols-outlined text-primary-container text-[20px]">translate</span>
            <div class="min-w-0">
              <span class="text-xs font-bold text-on-surface">${l('Bahasa Aplikasi', '应用语言')}</span>
              <span class="text-[11px] text-text-secondary ml-1.5 hidden sm:inline">(${l('Pilih Bahasa', '选择语言')})</span>
            </div>
          </div>
          <div class="inline-flex rounded-lg bg-surface-container-low p-0.5 text-xs font-bold shrink-0">
            <button type="button" data-set-lang="id" class="px-3 py-1 rounded-md transition-colors ${isId ? 'bg-primary-container text-white shadow-sm' : 'text-text-secondary hover:text-on-surface'}">Indonesia</button>
            <button type="button" data-set-lang="zh" class="px-3 py-1 rounded-md transition-colors ${!isId ? 'bg-primary-container text-white shadow-sm' : 'text-text-secondary hover:text-on-surface'}">中文</button>
          </div>
        </div>
      `;
    }
    // desktop-header & login default
    return `
      <div class="inline-flex items-center gap-1 rounded-full bg-surface-container-low border border-border-crisp p-0.5 text-xs font-bold" title="${l('Ganti Bahasa (Indonesia / Mandarin)', '切换语言 (印尼语 / 中文)')}">
        <span class="material-symbols-outlined text-[15px] text-primary-container pl-1.5">translate</span>
        <button type="button" data-set-lang="id" class="px-2.5 py-1 rounded-full transition-colors ${isId ? 'bg-primary-container text-white shadow-xs' : 'text-text-secondary hover:text-on-surface'}">ID</button>
        <button type="button" data-set-lang="zh" class="px-2.5 py-1 rounded-full transition-colors ${!isId ? 'bg-primary-container text-white shadow-xs' : 'text-text-secondary hover:text-on-surface'}">中文</button>
      </div>
    `;
  }

  // Delegated click handler so language switchers work on every view/modal
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-set-lang]') : null;
    if (!btn) return;
    const lang = btn.getAttribute('data-set-lang');
    if (lang) setLang(lang);
  });

  return {
    getLang,
    isZh,
    setLang,
    t,
    l,
    renderSwitcher
  };
})();
