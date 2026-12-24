/**
 * ============================================================================
 * APP ROUTER & LIFECYCLE CONTROLLER (0ms Menu Switching + SWR Sync)
 * ============================================================================
 */
window.App = (function () {
  let _currentRoute = 'login';
  let _currentParams = {};
  let _pollTimer = null;
  let _lastActivity = Date.now();

  function trackActivity() {
    _lastActivity = Date.now();
  }

  async function go(route, params) {
    _currentParams = params || {};

    // Matikan kamera otomatis saat meninggalkan halaman Scan
    if (_currentRoute === 'scan' && route !== 'scan') {
      await Scanner.stop();
    }

    if (!Store.getToken() || !Store.state.user) {
      _currentRoute = 'login';
      ViewsMobile.renderLogin();
      return;
    }

    // RBAC Guard di UI
    if (route === 'manajemen-user' && !Store.isOwner()) {
      Toast.show(I18n.l('Halaman ini khusus untuk Owner.', '此页面仅限老板访问。'), 'warning');
      route = 'beranda';
    }
    if ((route === 'approval-sto' || route === 'master-lokator' || route === 'master-buyer' || route === 'dashboard' || route === 'perbaikan-data') && !Store.isManagerOrOwner()) {
      Toast.show(I18n.l('Halaman ini khusus untuk Manager Gudang atau Owner.', '此页面仅限仓库经理或老板访问。'), 'warning');
      route = 'beranda';
    }

    _currentRoute = route;

    switch (route) {
      case 'beranda': ViewsMobile.renderBeranda(); break;
      case 'scan': ViewsMobile.renderScan(_currentParams); break;
      case 'masuk': ViewsMobile.renderMasuk(_currentParams); break;
      case 'keluar': ViewsMobile.renderKeluar(_currentParams); break;
      case 'pindah': ViewsMobile.renderPindah(_currentParams); break;
      case 'sto': ViewsMobile.renderSto(_currentParams); break;
      case 'dashboard': ViewsDesktop.renderDashboard(_currentParams); break;
      case 'approval-sto': ViewsDesktop.renderApprovalSto(_currentParams); break;
      case 'perbaikan-data': ViewsDesktop.renderPerbaikanData(_currentParams); break;
      case 'laporan': ViewsDesktop.renderLaporan('stok', Boolean(_currentParams && _currentParams._preserveTab)); break;
      case 'riwayat': ViewsDesktop.renderLaporan('riwayat', Boolean(_currentParams && _currentParams._preserveTab)); break;
      case 'laporan-keluar': ViewsDesktop.renderLaporanKeluar(_currentParams); break;
      case 'kartu-stok': ViewsDesktop.renderKartuStok(_currentParams); break;
      case 'po-internal': ViewsDesktop.renderPoInternal(_currentParams); break;
      case 'master-lokator': ViewsDesktop.renderMasterLokator(); break;
      case 'master-buyer': ViewsDesktop.renderMasterBuyer(); break;
      case 'manajemen-user': ViewsDesktop.renderManajemenUser(_currentParams); break;
      default: ViewsMobile.renderBeranda(); break;
    }

    window.scrollTo(0, 0);

    // Background SWR refresh jika cache lebih tua dari TTL
    const age = Date.now() - (Store.state.lastSyncAt || 0);
    const ttl = (window.WMS_CONFIG && window.WMS_CONFIG.CACHE_TTL_MS) || 120000;
    if (age > ttl && !Store.state.syncing) {
      syncBoot(false);
    }
  }

  function dataFingerprint() {
    const s = Store.state;
    const topLog = s.logs && s.logs[0] ? (s.logs[0].ID_Transaksi + ':' + s.logs[0].Timestamp) : '';
    const topSto = s.stoDocs && s.stoDocs[0] ? (s.stoDocs[0].ID_STO + ':' + s.stoDocs[0].Status) : '';
    const totQty = (s.stock || []).reduce((a, b) => a + Number(b.Qty_Pcs || 0), 0);
    const poInQty = (s.poOrders || []).reduce((a, b) => a + Number(b.Qty_Masuk || 0) + Number(b.Qty_Order || 0), 0);
    return [
      (s.stock || []).length,
      totQty,
      (s.logs || []).length,
      topLog,
      (s.stoDocs || []).length,
      topSto,
      (s.locators || []).length,
      (s.buyers || []).length,
      (s.poOrders || []).length,
      poInQty,
      (s.users || []).length
    ].join('|');
  }

  async function syncBoot(showToast) {
    if (!Store.getToken() || Store.state.syncing) return;
    Store.state.syncing = true;
    const beforeSig = dataFingerprint();
    try {
      const res = await Api.call('boot', {});
      if (res && res.success && res.data) {
        Store.applyBoot(res.data, true);
        if (res.data.struk) StrukPrinter.pasang(res.data.struk);
        if (showToast) Toast.show(I18n.l('Data tersinkronisasi', '数据已同步') + ' (' + (res.ms || 0) + ' ms)', 'success');
        const changed = beforeSig !== dataFingerprint();
        // Re-render view aktif secara aman tanpa mereset filter/tab/modal yang sedang dipakai user
        const modalRoot = document.getElementById('modal-root');
        const modalOpen = modalRoot && !modalRoot.classList.contains('hidden');
        const activeTag = (document.activeElement && document.activeElement.tagName) || '';
        const userTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
        if (changed || showToast) {
          if (_currentRoute === 'scan') {
            ViewsMobile.refreshScanResult();
          } else if (['laporan', 'riwayat', 'laporan-keluar', 'kartu-stok', 'perbaikan-data', 'po-internal'].includes(_currentRoute)) {
            if (!modalOpen && ViewsDesktop.refreshActiveView) ViewsDesktop.refreshActiveView();
          } else if (!modalOpen && !userTyping && ['beranda', 'dashboard', 'approval-sto', 'master-lokator', 'master-buyer', 'manajemen-user'].includes(_currentRoute)) {
            go(_currentRoute, _currentParams);
          }
        }
      } else if (res && !res.success && showToast) {
        Toast.show(res.message || I18n.l('Gagal menyinkronkan data.', '数据同步失败。'), 'error');
      }
    } catch (e) {
      if (showToast) Toast.show(I18n.l('Koneksi ke server GAS terputus.', '与 GAS 服务器的连接已断开。'), 'error');
    } finally {
      Store.state.syncing = false;
    }
  }

  function onLanguageChanged() {
    if (_currentRoute === 'login' || !Store.getToken() || !Store.state.user) {
      ViewsMobile.renderLogin();
      return;
    }
    const preserveParams = Object.assign({}, _currentParams || {}, { _preserveTab: true });
    go(_currentRoute, preserveParams);
  }

  async function logout() {
    await Scanner.stop();
    try { await Api.call('auth.logout', {}); } catch (e) {}
    Store.clearSession();
    Toast.show(I18n.l('Anda telah keluar dari sistem.', '您已退出系统。'), 'info');
    go('login');
  }

  function startAdaptivePolling() {
    if (_pollTimer) clearTimeout(_pollTimer);
    const tick = async () => {
      if (document.visibilityState === 'visible' && Store.getToken() && !Store.state.syncing) {
        const idleMs = Date.now() - _lastActivity;
        if (idleMs < 300000) {
          await syncBoot(false);
        }
      }
      const idleMs = Date.now() - _lastActivity;
      const nextInterval = idleMs > 45000 ? 60000 : 25000;
      _pollTimer = setTimeout(tick, nextInterval);
    };
    _pollTimer = setTimeout(tick, 30000);
  }

  async function checkPublicVerifyHash() {
    const hash = window.location.hash || '';
    const m = hash.match(/verify=([A-Za-z0-9]+)/);
    if (!m) return;
    const kode = m[1];
    const res = await Api.verifyPublicDoc(kode);
    if (res.success && res.data) {
      const d = res.data;
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <div class="flex items-center gap-2"><span class="material-symbols-outlined text-inbound-green">verified</span><h3 class="font-bold">${I18n.l('Verifikasi Dokumen Resmi', '官方文件验证')}</h3></div>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <div class="p-4 text-xs flex flex-col gap-2">
          <div class="p-3 rounded-lg bg-inbound-badge-bg text-inbound-badge-text font-bold">${Fmt.esc(res.message)}</div>
          <div><b>${I18n.l('Nomor', '编号')}:</b> ${Fmt.esc(d.nomor)}</div>
          <div><b>${I18n.l('Status', '状态')}:</b> ${Fmt.esc(d.status)}</div>
          <div><b>${I18n.l('Penerbit', '签发人')}:</b> ${Fmt.esc(d.oleh)}</div>
          <div><b>${I18n.l('Terbit', '签发时间')}:</b> ${Fmt.dateTime(d.terbit)}</div>
          <div><b>Hash SHA-256:</b> <span class="font-mono break-all">${Fmt.esc(d.hashPdf)}</span></div>
        </div>
      `);
    } else {
      Toast.show(res.message || I18n.l('Kode verifikasi tidak valid.', '验证码无效。'), 'error');
    }
  }

  function init() {
    ['click', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, trackActivity, { passive: true }));

    if (Store.state.struk) StrukPrinter.pasang(Store.state.struk);

    if (Store.getToken() && Store.state.user) {
      // Instant render dari cache lokal (0ms), lalu sinkron di latar belakang
      const startRoute = (Store.isManagerOrOwner() && window.innerWidth >= 1024) ? 'dashboard' : 'beranda';
      go(startRoute);
      syncBoot(false);
    } else {
      go('login');
    }

    startAdaptivePolling();
    checkPublicVerifyHash();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    go,
    syncBoot,
    onLanguageChanged,
    logout
  };
})();
