/**
 * ============================================================================
 * VIEWS MOBILE (Pages 1–7 — Industrial Precision Stitch UI)
 * ============================================================================
 */
window.ViewsMobile = (function () {
  function logoSvg(cls) {
    return `<svg class="${cls || 'w-7 h-7 text-white'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
      <path d="m3.3 7 8.7 5 8.7-5"/>
      <path d="M12 22V12"/>
    </svg>`;
  }

  // --------------------------------------------------------------------------
  // 1. PRIVATE LOGIN LANDING PAGE (Akses Tertutup)
  // --------------------------------------------------------------------------
  function renderLogin() {
    const app = document.getElementById('app');
    const configured = Api.isConfigured();
    app.innerHTML = `
      <main class="relative min-h-screen w-full bg-bg-canvas flex flex-col justify-center px-4 py-8 overflow-hidden view-enter">
        <div aria-hidden="true" class="pointer-events-none absolute inset-0 opacity-40">
          <svg class="w-full h-full text-outline-variant" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="wms-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="0.6"></path>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#wms-grid)"></rect>
          </svg>
        </div>

        <div class="relative z-10 flex flex-col w-full max-w-sm mx-auto gap-5">
          <div class="flex flex-col items-center text-center gap-3 pt-2">
            <div class="w-14 h-14 rounded-xl bg-primary-container shadow-md flex items-center justify-center">
              ${logoSvg('w-8 h-8 text-white')}
            </div>
            <div class="flex flex-col gap-1">
              <h1 class="text-2xl font-bold text-on-surface tracking-tight">WMS GUDANG</h1>
              <p class="text-xs text-text-secondary">Sistem Manajemen Gudang Barang Jadi</p>
            </div>
          </div>

          <div class="w-full rounded-xl bg-primary-fixed/70 px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm border border-primary-fixed-dim/50">
            <span class="material-symbols-outlined text-primary-hover text-[18px] shrink-0">lock</span>
            <p class="text-xs font-semibold text-primary-hover leading-snug">
              Akses Tertutup — Gunakan Username &amp; Password dari Owner
            </p>
          </div>

          ${!configured ? `
            <div class="w-full rounded-xl bg-sto-badge-bg px-3.5 py-2.5 text-xs font-semibold text-sto-badge-text border border-sto-amber/40">
              Catatan Setup: Isi <code class="font-mono">GAS_URL</code> di <code class="font-mono">js/config.js</code> dengan URL Web App <code class="font-mono">/exec</code> GAS Anda sebelum login.
            </div>
          ` : ''}

          <div class="w-full bg-surface-white rounded-2xl p-6 shadow-md border border-border-crisp flex flex-col gap-5">
            <form id="wms-login-form" class="flex flex-col gap-4" novalidate>
              <div class="flex flex-col gap-1.5">
                <label for="login-username" class="text-sm font-semibold text-on-surface">Username</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined absolute left-3.5 text-text-secondary text-[20px] pointer-events-none">person</span>
                  <input id="login-username" type="text" autocomplete="username" required placeholder="Masukkan username"
                    class="w-full h-12 pl-11 pr-4 rounded-xl bg-bg-canvas border border-border-crisp text-sm text-on-surface placeholder:text-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-white transition-all" />
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label for="login-password" class="text-sm font-semibold text-on-surface">Password</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined absolute left-3.5 text-text-secondary text-[20px] pointer-events-none">key</span>
                  <input id="login-password" type="password" autocomplete="current-password" required placeholder="Masukkan password"
                    class="w-full h-12 pl-11 pr-12 rounded-xl bg-bg-canvas border border-border-crisp text-sm text-on-surface placeholder:text-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-white transition-all" />
                  <button type="button" id="toggle-password" aria-label="Tampilkan password"
                    class="absolute right-2 w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-on-surface hover:bg-surface-container transition-colors">
                    <span class="material-symbols-outlined text-[20px]" id="eye-icon">visibility</span>
                  </button>
                </div>
              </div>

              <div id="login-error-box" class="hidden rounded-xl bg-danger-badge-bg text-danger-badge-text text-xs font-semibold px-3 py-2.5"></div>

              <button type="submit" id="login-submit-btn"
                class="touch-btn w-full h-[52px] mt-1 rounded-xl bg-primary-container hover:bg-primary-hover active:scale-[0.99] text-white text-sm font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all">
                <span>MASUK KE SISTEM</span>
                <span class="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </form>

            <div class="pt-1 text-center border-t border-border-crisp">
              <p class="text-xs text-text-secondary pt-3">
                Tidak ada pendaftaran mandiri. Hubungi Owner untuk penerbitan akun atau reset sandi.
              </p>
            </div>
          </div>
        </div>
      </main>
    `;

    const toggleBtn = document.getElementById('toggle-password');
    const passInput = document.getElementById('login-password');
    const eyeIcon = document.getElementById('eye-icon');
    toggleBtn.addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      eyeIcon.textContent = isPass ? 'visibility_off' : 'visibility';
    });

    document.getElementById('wms-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('login-error-box');
      const btn = document.getElementById('login-submit-btn');
      const username = document.getElementById('login-username').value.trim();
      const password = passInput.value;

      errBox.classList.add('hidden');
      if (!username || !password) {
        errBox.textContent = 'Username dan password wajib diisi.';
        errBox.classList.remove('hidden');
        return;
      }

      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span><span>Memverifikasi...</span>`;

      try {
        const res = await Api.login(username, password);
        if (!res.success) {
          errBox.textContent = res.message || 'Gagal masuk.';
          errBox.classList.remove('hidden');
          btn.disabled = false;
          btn.innerHTML = `<span>MASUK KE SISTEM</span><span class="material-symbols-outlined text-[20px]">arrow_forward</span>`;
          return;
        }
        Store.setSession(res.data.token, res.data.user);
        Toast.show(res.message || 'Berhasil masuk', 'success');
        await App.syncBoot(true);
        App.go(Store.isManagerOrOwner() && window.innerWidth >= 1024 ? 'dashboard' : 'beranda');
      } catch (err) {
        errBox.textContent = err.message || 'Koneksi gagal ke server GAS.';
        errBox.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = `<span>MASUK KE SISTEM</span><span class="material-symbols-outlined text-[20px]">arrow_forward</span>`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // SHELL MOBILE-FIRST (Header + Bottom Nav)
  // --------------------------------------------------------------------------
  function wrapMobileShell(title, activeNav, contentHtml, opts) {
    opts = opts || {};
    const u = Store.state.user || { nama: 'User', role: 'ADMIN_GUDANG' };
    const syncBadge = Store.state.syncing
      ? `<span class="w-2 h-2 rounded-full bg-sto-amber animate-ping" title="Menyinkronkan..."></span>`
      : `<span class="w-2 h-2 rounded-full bg-inbound-green" title="Tersinkronisasi"></span>`;

    const navItem = (route, icon, label) => {
      const active = activeNav === route;
      return `<button type="button" data-go="${route}"
        class="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] px-2 transition-colors ${active ? 'text-primary-container font-bold' : 'text-text-secondary hover:text-on-surface'}">
        <span class="material-symbols-outlined text-[22px]">${icon}</span>
        <span class="text-[11px] font-semibold">${label}</span>
      </button>`;
    };

    const app = document.getElementById('app');
    app.innerHTML = `
      <header class="fixed top-0 left-0 right-0 z-40 bg-surface-white/95 backdrop-blur-md border-b border-border-crisp pt-safe">
        <div class="h-16 max-w-3xl mx-auto px-4 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            ${opts.showBack ? `
              <button type="button" data-go="${opts.backTo || 'beranda'}" aria-label="Kembali"
                class="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-low">
                <span class="material-symbols-outlined">arrow_back</span>
              </button>
            ` : `
              <div class="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
                ${logoSvg('w-5 h-5 text-white')}
              </div>
            `}
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-base text-on-surface truncate">${Fmt.esc(title)}</span>
                ${syncBadge}
              </div>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-primary-fixed text-primary-container text-xs font-semibold">
              ${Fmt.esc(u.nama)} • ${Fmt.esc(Store.roleLabel(u.role))}
            </span>
            <span class="sm:hidden px-2 py-1 rounded-full bg-primary-fixed text-primary-container text-[11px] font-semibold max-w-[140px] truncate">
              ${Fmt.esc(u.nama)}
            </span>
            <button type="button" id="btn-manual-sync" title="Sinkronkan Data"
              class="w-9 h-9 rounded-full flex items-center justify-center text-text-secondary hover:text-primary-container hover:bg-surface-container-low">
              <span class="material-symbols-outlined text-[20px]">sync</span>
            </button>
            <button type="button" id="btn-logout" title="Keluar"
              class="w-9 h-9 rounded-full flex items-center justify-center text-text-secondary hover:text-danger-red hover:bg-danger-badge-bg">
              <span class="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </div>
      </header>

      <main class="pt-20 ${opts.hideBottomNav ? 'pb-24' : 'pb-24'} px-4 max-w-3xl mx-auto min-h-screen view-enter">
        ${contentHtml}
      </main>

      ${!opts.hideBottomNav ? `
        <nav class="fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-white/95 backdrop-blur-md border-t border-border-crisp">
          <div class="flex justify-around items-center h-16 max-w-3xl mx-auto px-2">
            ${navItem('beranda', 'home', 'Beranda')}
            ${navItem('scan', 'qr_code_scanner', 'Scan')}
            ${navItem('laporan', 'inventory_2', 'Stok')}
            ${navItem('riwayat', 'history', 'Riwayat')}
          </div>
        </nav>
      ` : ''}
    `;

    app.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => App.go(el.getAttribute('data-go')));
    });
    const syncBtn = document.getElementById('btn-manual-sync');
    if (syncBtn) syncBtn.addEventListener('click', () => App.syncBoot(true));
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) logoutBtn.addEventListener('click', () => App.logout());
  }

  // --------------------------------------------------------------------------
  // 2. BERANDA / QUICK ACTION HUB
  // --------------------------------------------------------------------------
  function renderBeranda() {
    const stats = Store.getDashboardStats(7);
    const pendingSto = Store.getPendingStoCount();
    const isMgr = Store.isManagerOrOwner();
    const isOwn = Store.isOwner();

    const html = `
      <div class="flex flex-col gap-4">
        <!-- Pulse Hari Ini -->
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-surface-white rounded-xl p-4 shadow-sm border border-border-crisp flex flex-col gap-1">
            <div class="flex items-center justify-between">
              <span class="text-xs text-text-secondary font-medium">Masuk Hari Ini</span>
              <span class="w-2 h-2 rounded-full bg-inbound-green"></span>
            </div>
            <div class="flex items-baseline gap-1.5">
              <span class="font-mono text-lg font-bold text-inbound-green tabular-nums">+${Fmt.num(stats.todayInPcs)}</span>
              <span class="text-xs text-text-secondary">pcs</span>
            </div>
          </div>
          <div class="bg-surface-white rounded-xl p-4 shadow-sm border border-border-crisp flex flex-col gap-1">
            <div class="flex items-center justify-between">
              <span class="text-xs text-text-secondary font-medium">Keluar Hari Ini</span>
              <span class="w-2 h-2 rounded-full bg-outbound-orange"></span>
            </div>
            <div class="flex items-baseline gap-1.5">
              <span class="font-mono text-lg font-bold text-outbound-orange tabular-nums">-${Fmt.num(stats.todayOutPcs)}</span>
              <span class="text-xs text-text-secondary">pcs</span>
            </div>
          </div>
        </div>

        <!-- Primary Hero: Scan Lokator -->
        <button type="button" data-go="scan"
          class="touch-btn w-full h-[78px] bg-gradient-to-r from-primary-container to-primary-hover text-white rounded-xl shadow-md px-4 flex items-center gap-4 active:scale-[0.98] transition-transform text-left">
          <div class="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[28px]">qr_code_scanner</span>
          </div>
          <div class="flex-1 min-w-0">
            <h2 class="text-base font-bold tracking-wide truncate">SCAN BARCODE LOKATOR</h2>
            <p class="text-xs text-on-primary-container truncate">Scan rak untuk lihat isi &amp; transaksi cepat</p>
          </div>
          <span class="material-symbols-outlined text-on-primary-container shrink-0">chevron_right</span>
        </button>

        <!-- 2x2 Quick Action Grid -->
        <div class="grid grid-cols-2 gap-3">
          <button type="button" data-go="masuk"
            class="touch-btn min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-inbound-green/50">
            <div class="w-10 h-10 rounded-full bg-inbound-badge-bg flex items-center justify-center">
              <span class="material-symbols-outlined text-inbound-green text-[22px]">arrow_downward</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">BARANG MASUK</h2>
              <p class="text-xs text-text-secondary">Dari Produksi</p>
            </div>
          </button>

          <button type="button" data-go="keluar"
            class="touch-btn min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-outbound-orange/50">
            <div class="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center">
              <span class="material-symbols-outlined text-outbound-orange text-[22px]">arrow_upward</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">BARANG KELUAR</h2>
              <p class="text-xs text-text-secondary">Kirim ke Buyer</p>
            </div>
          </button>

          <button type="button" data-go="pindah"
            class="touch-btn min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-secondary/50">
            <div class="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center">
              <span class="material-symbols-outlined text-secondary text-[22px]">swap_horiz</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">PINDAH LOKASI</h2>
              <p class="text-xs text-text-secondary">Lokator A → B</p>
            </div>
          </button>

          <button type="button" data-go="sto"
            class="touch-btn relative min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-sto-amber/50">
            ${pendingSto > 0 ? `<span class="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-bold">${pendingSto}</span>` : ''}
            <div class="w-10 h-10 rounded-full bg-sto-badge-bg flex items-center justify-center">
              <span class="material-symbols-outlined text-sto-amber text-[22px]">fact_check</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">STOK OPNAME (STO)</h2>
              <p class="text-xs text-text-secondary">Hitung Fisik</p>
            </div>
          </button>
        </div>

        <!-- Secondary Full-Width Button -->
        <button type="button" data-go="laporan"
          class="touch-btn w-full h-[54px] bg-surface-white rounded-xl shadow-sm border border-border-crisp px-4 flex items-center justify-center gap-2 text-on-surface text-sm font-bold active:scale-[0.98] transition-transform">
          <span class="material-symbols-outlined text-primary-container text-[20px]">search</span>
          <span>CEK STOK &amp; LAPORAN (${Fmt.num(stats.totalPcs)} pcs)</span>
        </button>

        ${isMgr ? `
          <div class="flex flex-col gap-2 pt-1">
            <span class="text-xs font-bold text-text-secondary uppercase tracking-wider px-1">Menu Manajemen</span>
            <div class="grid grid-cols-2 gap-2.5">
              <button type="button" data-go="dashboard" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-primary-container text-[18px]">dashboard</span>
                </div>
                <span class="text-xs font-bold text-on-surface">Dashboard</span>
              </button>
              <button type="button" data-go="approval-sto" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center justify-between gap-2 text-left transition-colors">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-sto-amber text-[18px]">verified</span>
                  </div>
                  <span class="text-xs font-bold text-on-surface truncate">Approval STO</span>
                </div>
                ${pendingSto > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-sto-amber text-white text-[10px] font-bold">${pendingSto}</span>` : ''}
              </button>
              <button type="button" data-go="perbaikan-data" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-danger-red text-[18px]">edit_square</span>
                </div>
                <span class="text-xs font-bold text-on-surface">Perbaikan Data</span>
              </button>
              <button type="button" data-go="master-lokator" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-secondary text-[18px]">qr_code_2</span>
                </div>
                <span class="text-xs font-bold text-on-surface">Label Barcode</span>
              </button>
              ${isOwn ? `
                <button type="button" data-go="manajemen-user" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                  <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-on-surface text-[18px]">manage_accounts</span>
                  </div>
                  <span class="text-xs font-bold text-on-surface">Kelola User</span>
                </button>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    wrapMobileShell('Beranda', 'beranda', html, { showBack: false });
  }

  // --------------------------------------------------------------------------
  // 3. SCAN BARCODE LOKATOR & RESUME QTY LOKASI
  // --------------------------------------------------------------------------
  let _scanRefreshFn = null;

  function refreshScanResult() {
    if (typeof _scanRefreshFn === 'function') _scanRefreshFn();
  }

  function renderScan(params) {
    params = params || {};
    const locs = Store.getActiveLocators();
    let selectedCode = params.lokator || '';
    let scanSourceLabel = params.lokator ? 'Terpilih' : '';
    let lastRawScan = '';
    let lastScanText = '';
    let lastScanTime = 0;

    const html = `
      <div class="flex flex-col gap-4 pb-24">
        <!-- Kamera Scanner Card -->
        <section class="w-full rounded-xl bg-sidebar-dark text-white overflow-hidden shadow-md">
          <div class="px-4 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-inbound-green animate-pulse"></span>
              <span class="text-xs font-semibold">Scan Barcode / QR Lokator</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" id="btn-switch-cam" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1" title="Ganti Kamera">
                <span class="material-symbols-outlined text-[15px]">cameraswitch</span>
                <span class="hidden sm:inline">Ganti</span>
              </button>
              <button type="button" id="btn-torch" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">flashlight_on</span>
                Senter
              </button>
              <button type="button" id="btn-toggle-cam" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]" id="cam-toggle-ico">expand_less</span>
                <span id="cam-toggle-txt">Tutup</span>
              </button>
            </div>
          </div>

          <div id="cam-body" class="relative bg-black/80 px-3 pb-3">
            <div id="scan-qr-reader" class="w-full rounded-xl overflow-hidden min-h-[180px]"></div>
            <div id="scan-cam-err" class="hidden py-5 px-4 text-center text-xs text-slate-300"></div>
          </div>

          <!-- Input Scanner USB/Bluetooth, Foto Barcode & Pilih Cepat -->
          <div class="bg-slate-800/90 px-3 py-3 border-t border-white/10 flex flex-col gap-2.5">
            <form id="scan-manual-form" class="flex gap-1.5">
              <div class="relative flex-1">
                <span class="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px] pointer-events-none">barcode_reader</span>
                <input id="scan-manual-input" type="text" autocomplete="off"
                  placeholder="Scan dgn alat / ketik kode (mis: LOC-A4 atau A4)..."
                  class="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-900/90 border border-white/15 text-white placeholder:text-slate-400 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary-container" />
              </div>
              <button type="submit" class="h-10 px-3.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold shrink-0">Cek</button>
              <label class="h-10 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0" title="Scan dari Foto/Gambar Barcode">
                <span class="material-symbols-outlined text-[16px]">image_search</span>
                <span class="hidden sm:inline">Foto</span>
                <input id="scan-file-input" type="file" accept="image/*" capture="environment" class="hidden" />
              </label>
            </form>

            <div>
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <span class="text-[11px] text-slate-300 font-semibold">Pilih Manual (${locs.length} Lokator):</span>
                <select id="scan-loc-select" class="h-8 px-2 rounded bg-slate-700 text-white font-mono text-xs font-semibold focus:outline-none max-w-[200px]">
                  <option value="">-- Pilih Lokator --</option>
                  ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === selectedCode ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
                </select>
              </div>
              <div class="flex gap-1.5 overflow-x-auto pb-1">
                ${locs.map(l => `
                  <button type="button" data-quick-loc="${Fmt.esc(l.Kode_Lokator)}"
                    class="shrink-0 px-2.5 py-1 rounded-md font-mono text-xs font-semibold transition-colors ${l.Kode_Lokator === selectedCode ? 'bg-primary-container text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'}">
                    ${Fmt.esc(l.Kode_Lokator)}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- Container Hasil Lokator & Resume Qty -->
        <div id="scan-result-area" class="flex flex-col gap-3"></div>
      </div>

      <!-- Sticky Bottom Quick Action Bar -->
      <div class="fixed bottom-16 left-0 right-0 z-30 px-4 py-2.5 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp shadow-lg">
        <div class="grid grid-cols-4 gap-2 max-w-3xl mx-auto">
          <button type="button" id="qa-masuk" class="h-12 rounded-xl bg-inbound-green text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">add</span><span>Masuk</span>
          </button>
          <button type="button" id="qa-keluar" class="h-12 rounded-xl bg-outbound-orange text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">remove</span><span>Keluar</span>
          </button>
          <button type="button" id="qa-pindah" class="h-12 rounded-xl bg-secondary text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">swap_horiz</span><span>Pindah</span>
          </button>
          <button type="button" id="qa-sto" class="h-12 rounded-xl bg-sto-amber text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">fact_check</span><span>STO</span>
          </button>
        </div>
      </div>
    `;

    wrapMobileShell('Scan Barcode Lokator', 'scan', html, { showBack: true, backTo: 'beranda' });

    const isMgr = Store.isManagerOrOwner();

    const renderLocatorBody = (kode, filterText, opts) => {
      opts = opts || {};
      selectedCode = kode || '';
      if (opts.source) scanSourceLabel = opts.source;
      if (opts.rawScan !== undefined) lastRawScan = opts.rawScan;

      // Update active pills & dropdown
      document.querySelectorAll('[data-quick-loc]').forEach(b => {
        const isAct = selectedCode && b.getAttribute('data-quick-loc').toUpperCase() === selectedCode.toUpperCase();
        b.className = `shrink-0 px-2.5 py-1 rounded-md font-mono text-xs font-semibold transition-colors ${isAct ? 'bg-primary-container text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'}`;
      });
      const selEl = document.getElementById('scan-loc-select');
      if (selEl) selEl.value = selectedCode;

      const area = document.getElementById('scan-result-area');
      if (!area) return;

      if (!selectedCode) {
        area.innerHTML = `
          <div class="w-full rounded-xl bg-surface-white border-2 border-dashed border-primary-fixed-dim p-7 flex flex-col items-center text-center gap-3 shadow-sm">
            <div class="w-14 h-14 rounded-full bg-primary-fixed text-primary-container flex items-center justify-center">
              <span class="material-symbols-outlined text-[32px]">qr_code_scanner</span>
            </div>
            <div>
              <h3 class="font-bold text-base text-on-surface">Siap Memindai Barcode Lokator</h3>
              <p class="text-xs text-text-secondary mt-1 max-w-md">
                Arahkan kamera ke Barcode / QR label rak (misal <span class="font-mono font-bold text-on-surface">LOC-A4</span>), scan dengan alat scanner di kolom atas, atau pilih lokator manual untuk melihat <b>Resume Qty</b> lokator tersebut.
              </p>
            </div>
          </div>
        `;
        return;
      }

      const loc = Store.findLocatorByScan(selectedCode) || {
        Kode_Lokator: selectedCode,
        Zona_Area: 'Area Gudang',
        Kode_Barcode: 'LOC-' + selectedCode
      };
      const canonicalCode = loc.Kode_Lokator;
      selectedCode = canonicalCode;

      const items = Store.getStockByLocator(canonicalCode);
      const q = String(filterText || '').trim().toLowerCase();
      const filtered = q ? items.filter(it =>
        [it.Nama_Barang, it.Brand, it.PO_Buyer, it.PO_Internal, it.Warna, it.Size, it.Keterangan]
          .join(' ').toLowerCase().includes(q)
      ) : items;

      const totPcs = items.reduce((a, b) => a + Number(b.Qty_Pcs || 0), 0);
      const totKtn = items.reduce((a, b) => a + Number(b.Kemasan_Karton || 0), 0);
      const poCount = new Set(items.map(i => String(i.PO_Buyer || '').trim()).filter(Boolean)).size;

      area.innerHTML = `
        <!-- Kartu Resume Qty Lokator Hasil Scan -->
        <section class="w-full rounded-xl bg-gradient-to-br from-primary-container to-primary-hover text-white p-4 shadow-md relative overflow-hidden">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-3 min-w-0">
              <div class="px-3.5 py-2 rounded-xl bg-white/20 backdrop-blur-sm shrink-0 text-center">
                <div class="text-[10px] uppercase tracking-wider text-on-primary-container font-semibold">Lokator</div>
                <div class="font-mono text-xl font-extrabold leading-tight">${Fmt.esc(canonicalCode)}</div>
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-2 py-0.5 rounded-full bg-inbound-green text-white text-[10px] font-bold uppercase tracking-wider">
                    ${Fmt.esc(scanSourceLabel || 'Resume Qty')}
                  </span>
                  ${lastRawScan ? `<span class="font-mono text-[11px] text-on-primary-container">Kode: ${Fmt.esc(lastRawScan)}</span>` : ''}
                </div>
                <p class="text-sm font-bold truncate mt-1">${Fmt.esc(loc.Zona_Area || 'Area Gudang')}</p>
                <p class="text-[11px] text-on-primary-container font-mono">Barcode: ${Fmt.esc(loc.Kode_Barcode || ('LOC-' + canonicalCode))}</p>
              </div>
            </div>
            <button type="button" id="btn-print-loc-thermal" class="px-3 py-1.5 rounded-full bg-white text-primary-container text-xs font-bold flex items-center gap-1 shadow-sm shrink-0 active:scale-95">
              <span class="material-symbols-outlined text-[15px]">print</span>
              Label
            </button>
          </div>

          <!-- Ringkasan Resume Qty Besar -->
          <div class="grid grid-cols-3 gap-2 mt-3.5">
            <div class="bg-white text-on-surface rounded-xl py-2 px-2.5 text-center shadow-sm">
              <div class="text-[10px] uppercase font-bold text-text-secondary">Total Qty</div>
              <div class="font-mono text-lg font-extrabold text-inbound-green tabular-nums leading-tight">${Fmt.num(totPcs)}</div>
              <div class="text-[10px] text-text-secondary">pcs</div>
            </div>
            <div class="bg-white text-on-surface rounded-xl py-2 px-2.5 text-center shadow-sm">
              <div class="text-[10px] uppercase font-bold text-text-secondary">Kemasan</div>
              <div class="font-mono text-lg font-extrabold text-secondary tabular-nums leading-tight">${Fmt.num(totKtn)}</div>
              <div class="text-[10px] text-text-secondary">karton</div>
            </div>
            <div class="bg-white text-on-surface rounded-xl py-2 px-2.5 text-center shadow-sm">
              <div class="text-[10px] uppercase font-bold text-text-secondary">SKU / PO</div>
              <div class="font-mono text-lg font-extrabold text-primary-container tabular-nums leading-tight">${items.length} <span class="text-xs font-semibold text-text-secondary">/ ${poCount} PO</span></div>
              <div class="text-[10px] text-text-secondary">item aktif</div>
            </div>
          </div>
        </section>

        ${items.length ? `
          <!-- Tabel Ringkas Resume Qty per Barang di Lokator -->
          <section class="w-full rounded-xl bg-surface-white border border-border-crisp shadow-sm overflow-hidden">
            <div class="px-4 py-2.5 bg-surface-container-low border-b border-border-crisp flex items-center justify-between">
              <span class="text-xs font-bold text-on-surface uppercase tracking-wider">Resume Qty Lokator ${Fmt.esc(canonicalCode)}</span>
              <span class="font-mono text-xs font-bold text-primary-container">${Fmt.num(totPcs)} pcs • ${Fmt.num(totKtn)} ktn</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-bg-canvas text-text-secondary border-b border-border-crisp">
                    <th class="py-2 px-3">Barang / Brand</th>
                    <th class="py-2 px-2">PO / Warna / Size</th>
                    <th class="py-2 px-2 text-right">Qty</th>
                    <th class="py-2 px-3 text-right">Karton</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-crisp">
                  ${items.map(it => `
                    <tr>
                      <td class="py-2 px-3 font-semibold text-on-surface">${Fmt.esc(it.Nama_Barang)} <span class="text-text-secondary font-normal">(${Fmt.esc(it.Brand)})</span></td>
                      <td class="py-2 px-2 font-mono text-[11px] text-text-secondary">${Fmt.esc(it.PO_Buyer)} • ${Fmt.esc(it.Warna)}/${Fmt.esc(it.Size)}</td>
                      <td class="py-2 px-2 text-right font-mono font-bold text-on-surface tabular-nums">${Fmt.num(it.Qty_Pcs)} ${Fmt.esc(it.Satuan || 'pcs')}</td>
                      <td class="py-2 px-3 text-right font-mono tabular-nums text-text-secondary">${Fmt.num(it.Kemasan_Karton)}</td>
                    </tr>
                  `).join('')}
                </tbody>
                <tfoot>
                  <tr class="bg-bg-canvas font-bold border-t border-border-crisp">
                    <td colspan="2" class="py-2 px-3 text-on-surface">TOTAL DI LOKATOR ${Fmt.esc(canonicalCode)}</td>
                    <td class="py-2 px-2 text-right font-mono text-inbound-green tabular-nums">${Fmt.num(totPcs)} pcs</td>
                    <td class="py-2 px-3 text-right font-mono text-secondary tabular-nums">${Fmt.num(totKtn)} ktn</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <div class="relative flex items-center w-full h-11 rounded-lg bg-surface-white border border-border-crisp px-3 gap-2">
            <span class="material-symbols-outlined text-text-secondary text-[20px]">search</span>
            <input id="scan-local-search" type="text" value="${Fmt.esc(filterText || '')}" placeholder="Filter barang, Brand, PO di ${Fmt.esc(canonicalCode)}..."
              class="w-full h-full bg-transparent text-sm text-on-surface focus:outline-none" />
          </div>
        ` : ''}

        ${!items.length ? `
          <div class="w-full rounded-xl bg-surface-white border border-border-crisp p-8 flex flex-col items-center text-center gap-3 shadow-sm">
            <div class="w-14 h-14 rounded-full bg-surface-container-low flex items-center justify-center text-text-secondary">
              <span class="material-symbols-outlined text-[32px]">shelves</span>
            </div>
            <div>
              <h3 class="font-bold text-base text-on-surface">Lokator ${Fmt.esc(canonicalCode)} saat ini kosong (0 pcs)</h3>
              <p class="text-xs text-text-secondary mt-1">Belum ada barang jadi yang tersimpan di lokasi ini.</p>
            </div>
            <button type="button" onclick="App.go('masuk', { lokator: '${Fmt.esc(canonicalCode)}' })"
              class="touch-btn px-5 py-2.5 rounded-xl bg-inbound-green text-white text-sm font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">add</span>
              Input Barang Masuk ke ${Fmt.esc(canonicalCode)}
            </button>
          </div>
        ` : !filtered.length ? `
          <div class="w-full rounded-xl bg-surface-white p-6 text-center text-sm text-text-secondary border border-border-crisp">
            Tidak ada barang yang cocok dengan pencarian "${Fmt.esc(filterText)}".
          </div>
        ` : filtered.map(it => `
          <article class="w-full rounded-xl bg-surface-white border border-border-crisp p-4 shadow-sm flex flex-col gap-2.5">
            <div class="flex items-start justify-between gap-2">
              <h3 class="text-base font-bold text-on-surface leading-snug">${Fmt.esc(it.Nama_Barang)}</h3>
              <span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-xs font-semibold shrink-0">${Fmt.esc(it.Brand)}</span>
            </div>
            <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">PO Buyer</span>
                <span class="px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono font-semibold">${Fmt.esc(it.PO_Buyer)}</span>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">PO Internal</span>
                <span class="px-1.5 py-0.5 rounded bg-surface-container font-mono font-semibold">${Fmt.esc(it.PO_Internal)}</span>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">Warna</span>
                <span class="font-semibold text-on-surface">${Fmt.esc(it.Warna)}</span>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">Size</span>
                <span class="font-semibold text-on-surface">${Fmt.esc(it.Size)}</span>
              </div>
            </div>
            <div class="w-full rounded-lg bg-bg-canvas p-2.5 flex flex-col gap-0.5">
              <p class="text-sm font-bold text-on-surface tabular-nums">${Fmt.num(it.Qty_Pcs)} ${Fmt.esc(it.Satuan || 'pcs')} • ${Fmt.num(it.Kemasan_Karton)} karton</p>
              <p class="text-xs text-text-secondary">Ket: ${Fmt.esc(it.Keterangan || '-')}</p>
            </div>
            <div class="flex flex-wrap items-center justify-end gap-2">
              <button type="button" data-card-label="${Fmt.esc(it.ID_Stok)}" class="px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">barcode</span> Label
              </button>
              ${isMgr ? `
                <button type="button" onclick="App.go('perbaikan-data', { idStok: '${Fmt.esc(it.ID_Stok)}' })"
                  class="px-3 py-1.5 rounded-full bg-primary-fixed text-primary-container text-xs font-semibold flex items-center gap-1">
                  <span class="material-symbols-outlined text-[15px]">edit</span> Perbaiki
                </button>
              ` : ''}
              <button type="button" onclick="App.go('keluar', { lokator: '${Fmt.esc(canonicalCode)}', idStok: '${Fmt.esc(it.ID_Stok)}' })"
                class="px-3 py-1.5 rounded-full bg-tertiary-fixed text-outbound-orange text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">output</span> Keluar
              </button>
              <button type="button" onclick="App.go('pindah', { lokator: '${Fmt.esc(canonicalCode)}', idStok: '${Fmt.esc(it.ID_Stok)}' })"
                class="px-3 py-1.5 rounded-full bg-secondary-fixed text-secondary text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">swap_horiz</span> Pindah
              </button>
            </div>
          </article>
        `).join('')}
      `;

      document.getElementById('btn-print-loc-thermal').addEventListener('click', () => {
        StrukUI.pratinjau({
          kode: 'LABEL_LOKATOR',
          data: {
            KODE_LOKATOR: canonicalCode,
            ZONA_AREA: loc.Zona_Area || 'Gudang Barang Jadi',
            KODE_BARCODE: loc.Kode_Barcode || ('LOC-' + canonicalCode)
          }
        });
      });

      area.querySelectorAll('[data-card-label]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = items.find(x => x.ID_Stok === btn.getAttribute('data-card-label'));
          if (!item) return;
          StrukUI.pratinjau({
            kode: 'LABEL_BARANG',
            data: Object.assign({}, item, { KODE_BARCODE: item.PO_Buyer + '-' + item.Size })
          });
        });
      });

      const localSearch = document.getElementById('scan-local-search');
      if (localSearch) {
        localSearch.addEventListener('input', (e) => {
          renderLocatorBody(canonicalCode, e.target.value);
          const inp = document.getElementById('scan-local-search');
          if (inp) {
            inp.focus();
            inp.setSelectionRange(inp.value.length, inp.value.length);
          }
        });
      }

      if (opts.scrollToResult) {
        setTimeout(() => {
          area.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    };

    const handleDecodedCode = (rawText, sourceLabel) => {
      const cleaned = String(rawText || '').trim();
      if (!cleaned) return;
      const match = Store.findLocatorByScan(cleaned);
      if (match) {
        Scanner.playBeep();
        Toast.show('Lokator ' + match.Kode_Lokator + ' ditemukan', 'success');
        renderLocatorBody(match.Kode_Lokator, '', {
          source: sourceLabel || 'Hasil Scan Barcode',
          rawScan: cleaned,
          scrollToResult: true
        });
        return;
      }

      // Fallback: cek apakah barcode adalah label barang / PO Buyer
      const stockMatches = Store.findStockByScan(cleaned);
      if (stockMatches.length) {
        Scanner.playBeep();
        const firstLoc = stockMatches[0].Lokator;
        Toast.show('Barang "' + stockMatches[0].Nama_Barang + '" ditemukan di lokator ' + firstLoc, 'success');
        renderLocatorBody(firstLoc, stockMatches[0].PO_Buyer || '', {
          source: 'Scan Label Barang',
          rawScan: cleaned,
          scrollToResult: true
        });
        return;
      }

      Toast.show('Barcode terbaca "' + cleaned + '" — tidak cocok dengan Master Lokator.', 'warning');
    };

    _scanRefreshFn = () => {
      if (selectedCode) renderLocatorBody(selectedCode, '');
    };

    renderLocatorBody(selectedCode, '');

    document.querySelectorAll('[data-quick-loc]').forEach(b => {
      b.addEventListener('click', () => renderLocatorBody(b.getAttribute('data-quick-loc'), '', {
        source: 'Pilihan Manual',
        rawScan: '',
        scrollToResult: true
      }));
    });
    document.getElementById('scan-loc-select').addEventListener('change', (e) => {
      renderLocatorBody(e.target.value, '', {
        source: 'Pilihan Manual',
        rawScan: '',
        scrollToResult: Boolean(e.target.value)
      });
    });

    document.getElementById('scan-manual-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('scan-manual-input');
      const v = inp.value.trim();
      if (!v) return Toast.show('Masukkan atau scan kode barcode lokator terlebih dahulu.', 'warning');
      handleDecodedCode(v, 'Scan / Input Kode');
      inp.select();
    });

    document.getElementById('scan-file-input').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        Toast.show('Membaca barcode dari foto...', 'info');
        const text = await Scanner.scanImageFile(file);
        handleDecodedCode(text, 'Scan Foto Barcode');
      } catch (err) {
        Toast.show('Barcode/QR tidak terbaca di gambar tersebut. Pastikan foto tajam dan terang.', 'error');
      }
    });

    const requireLoc = () => {
      if (selectedCode) return selectedCode;
      return (locs[0] && locs[0].Kode_Lokator) || 'A1';
    };
    document.getElementById('qa-masuk').addEventListener('click', () => App.go('masuk', { lokator: requireLoc() }));
    document.getElementById('qa-keluar').addEventListener('click', () => App.go('keluar', { lokator: requireLoc() }));
    document.getElementById('qa-pindah').addEventListener('click', () => App.go('pindah', { lokator: requireLoc() }));
    document.getElementById('qa-sto').addEventListener('click', () => App.go('sto', { lokator: requireLoc() }));

    // Toggle, Switch Camera & Torch
    let camOpen = true;
    const startCam = () => {
      const errEl = document.getElementById('scan-cam-err');
      if (errEl) errEl.classList.add('hidden');
      Scanner.start('scan-qr-reader', (decodedText) => {
        const now = Date.now();
        if (decodedText === lastScanText && (now - lastScanTime) < 2500) return;
        lastScanText = decodedText;
        lastScanTime = now;
        handleDecodedCode(decodedText, 'Kamera Scan');
      }, (errMsg) => {
        if (errEl) {
          errEl.textContent = errMsg;
          errEl.classList.remove('hidden');
        }
      });
    };

    document.getElementById('btn-toggle-cam').addEventListener('click', async () => {
      camOpen = !camOpen;
      const body = document.getElementById('cam-body');
      document.getElementById('cam-toggle-ico').textContent = camOpen ? 'expand_less' : 'expand_more';
      document.getElementById('cam-toggle-txt').textContent = camOpen ? 'Tutup' : 'Buka';
      if (camOpen) {
        body.classList.remove('hidden');
        startCam();
      } else {
        body.classList.add('hidden');
        await Scanner.stop();
      }
    });
    document.getElementById('btn-switch-cam').addEventListener('click', () => Scanner.switchCamera());
    document.getElementById('btn-torch').addEventListener('click', () => Scanner.toggleTorch());

    startCam();
  }

  // --------------------------------------------------------------------------
  // 4. FORM BARANG MASUK (PRODUKSI -> GUDANG)
  // --------------------------------------------------------------------------
  function renderMasuk(params) {
    params = params || {};
    const locs = Store.getActiveLocators();
    const defLoc = params.lokator || (locs[0] && locs[0].Kode_Lokator) || 'A1';
    const suggestions = Store.getAutocompleteItems();

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">
            <span class="w-2 h-2 rounded-full bg-inbound-green"></span>
            MASUK PRODUKSI
          </span>
          <span class="text-xs text-text-secondary">Gudang Barang Jadi</span>
        </div>

        <form id="form-masuk" class="flex flex-col gap-4" novalidate>
          <!-- Lokasi Tujuan -->
          <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-2">
            <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-inbound-green text-[18px]">location_on</span>
              Lokasi Tujuan Penyimpanan
            </h2>
            <div class="flex gap-2">
              <select id="in-lokator" required class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-inbound-green">
                ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === defLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
              </select>
              <button type="button" id="in-scan-btn" class="w-12 h-12 rounded-lg bg-primary-container text-white flex items-center justify-center shrink-0 active:scale-95">
                <span class="material-symbols-outlined">qr_code_scanner</span>
              </button>
            </div>
          </section>

          <!-- Identitas Barang -->
          <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3 relative">
            <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-inbound-green text-[18px]">inventory_2</span>
              Identitas Barang Jadi
            </h2>
            <div class="relative">
              <label class="text-xs font-semibold text-on-surface block mb-1">Nama Barang <span class="text-danger-red">*</span></label>
              <input id="in-nama" type="text" required autocomplete="off" placeholder="Contoh: Kemeja Lengan Panjang"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              <div id="in-ac-list" class="hidden absolute left-0 right-0 top-[72px] z-30 bg-surface-white rounded-xl shadow-xl border border-border-crisp max-h-52 overflow-y-auto p-1"></div>
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">Brand <span class="text-danger-red">*</span></label>
              <input id="in-brand" type="text" required placeholder="Contoh: ZARA / Erigo"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">PO Buyer <span class="text-danger-red">*</span></label>
                <input id="in-pob" type="text" required placeholder="PO-BYR-001"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-xs focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">PO Internal <span class="text-danger-red">*</span></label>
                <input id="in-poi" type="text" required placeholder="INT-2026-01"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-xs focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">Warna <span class="text-danger-red">*</span></label>
                <input id="in-warna" type="text" required placeholder="Contoh: Navy"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">Size <span class="text-danger-red">*</span></label>
                <input id="in-size" type="text" required placeholder="S / M / L / XL"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
            </div>
          </section>

          <!-- Kuantitas & Catatan -->
          <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
            <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-inbound-green text-[18px]">calculate</span>
              Kuantitas &amp; Kemasan
            </h2>
            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">Qty (pcs) <span class="text-danger-red">*</span></label>
                <input id="in-qty" type="number" min="1" inputmode="numeric" required placeholder="0"
                  class="w-full h-12 px-2.5 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">Kemasan (ktn) <span class="text-danger-red">*</span></label>
                <input id="in-ktn" type="number" min="0" inputmode="numeric" required value="0"
                  class="w-full h-12 px-2.5 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">Satuan <span class="text-danger-red">*</span></label>
                <select id="in-satuan" class="w-full h-12 px-2 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold focus:outline-none">
                  <option value="Pcs">Pcs</option>
                  <option value="Lusin">Lusin</option>
                  <option value="Set">Set</option>
                  <option value="Karton">Karton</option>
                </select>
              </div>
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">Keterangan</label>
              <textarea id="in-ket" rows="2" placeholder="Contoh: Masuk dari line jahit 2, kondisi baik"
                class="w-full p-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green"></textarea>
            </div>
          </section>

          <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
            <div class="max-w-3xl mx-auto flex gap-2.5">
              <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">Batal</button>
              <button type="submit" id="in-submit-btn" class="touch-btn w-2/3 rounded-xl bg-inbound-green hover:bg-inbound-badge-text text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[20px]">check_circle</span>
                SIMPAN BARANG MASUK
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    wrapMobileShell('Barang Masuk', 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    document.getElementById('in-scan-btn').addEventListener('click', () => {
      Scanner.openQuickScanModal((code) => {
        document.getElementById('in-lokator').value = code;
      });
    });

    // Autocomplete Nama Barang
    const namaInp = document.getElementById('in-nama');
    const acBox = document.getElementById('in-ac-list');
    namaInp.addEventListener('input', () => {
      const q = namaInp.value.trim().toLowerCase();
      if (!q || !suggestions.length) {
        acBox.classList.add('hidden');
        return;
      }
      const hits = suggestions.filter(s =>
        (s.Nama_Barang + ' ' + s.Brand + ' ' + s.PO_Buyer).toLowerCase().includes(q)
      ).slice(0, 6);
      if (!hits.length) {
        acBox.classList.add('hidden');
        return;
      }
      acBox.innerHTML = hits.map((h, i) => `
        <button type="button" data-ac="${i}" class="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-xs font-bold text-on-surface truncate">${Fmt.esc(h.Nama_Barang)}</p>
            <p class="text-[11px] text-text-secondary truncate">${Fmt.esc(h.Brand)} • ${Fmt.esc(h.Warna)} (${Fmt.esc(h.Size)})</p>
          </div>
          <span class="font-mono text-[11px] text-primary-container shrink-0">${Fmt.esc(h.PO_Buyer)}</span>
        </button>
      `).join('');
      acBox.classList.remove('hidden');
      acBox.querySelectorAll('[data-ac]').forEach(b => {
        b.addEventListener('click', () => {
          const item = hits[Number(b.getAttribute('data-ac'))];
          document.getElementById('in-nama').value = item.Nama_Barang;
          document.getElementById('in-brand').value = item.Brand;
          document.getElementById('in-pob').value = item.PO_Buyer;
          document.getElementById('in-poi').value = item.PO_Internal;
          document.getElementById('in-warna').value = item.Warna;
          document.getElementById('in-size').value = item.Size;
          document.getElementById('in-satuan').value = item.Satuan || 'Pcs';
          acBox.classList.add('hidden');
        });
      });
    });
    document.addEventListener('click', (ev) => {
      if (!namaInp.contains(ev.target) && !acBox.contains(ev.target)) acBox.classList.add('hidden');
    });

    document.getElementById('form-masuk').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        Lokator: document.getElementById('in-lokator').value,
        Nama_Barang: document.getElementById('in-nama').value.trim(),
        Brand: document.getElementById('in-brand').value.trim(),
        PO_Buyer: document.getElementById('in-pob').value.trim(),
        PO_Internal: document.getElementById('in-poi').value.trim(),
        Warna: document.getElementById('in-warna').value.trim(),
        Size: document.getElementById('in-size').value.trim(),
        Qty_Pcs: Number(document.getElementById('in-qty').value),
        Kemasan_Karton: Number(document.getElementById('in-ktn').value || 0),
        Satuan: document.getElementById('in-satuan').value,
        Keterangan: document.getElementById('in-ket').value.trim()
      };

      const btn = document.getElementById('in-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span> Menyimpan...`;

      const res = await Api.call('trx.masuk', payload);
      if (res.success) {
        Store.patchAfterWrite(res.data);
        Toast.show(res.message, 'success');
        App.go('scan', { lokator: payload.Lokator });
      } else {
        Toast.show(res.message || 'Gagal menyimpan barang masuk.', 'error');
        btn.disabled = false;
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">check_circle</span> SIMPAN BARANG MASUK`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. FORM BARANG KELUAR (GUDANG -> BUYER)
  // --------------------------------------------------------------------------
  function renderKeluar(params) {
    params = params || {};
    const locs = Store.getActiveLocators();
    let selLoc = params.lokator || (locs[0] && locs[0].Kode_Lokator) || 'A1';
    let selIdStok = params.idStok || '';

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-danger-badge-bg text-outbound-orange text-xs font-bold">
            <span class="w-2 h-2 rounded-full bg-outbound-orange"></span>
            KELUAR KE BUYER
          </span>
          <span class="text-xs text-text-secondary">Validasi Anti-Minus</span>
        </div>

        <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-2">
          <label class="text-xs font-bold text-on-surface">1. Pilih Lokator Asal *</label>
          <div class="flex gap-2">
            <select id="out-lokator" class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold">
              ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === selLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
            </select>
            <button type="button" id="out-scan-btn" class="w-12 h-12 rounded-lg bg-primary-container text-white flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined">qr_code_scanner</span>
            </button>
          </div>
        </section>

        <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-2.5">
          <label class="text-xs font-bold text-on-surface">2. Pilih Barang di Lokator</label>
          <div id="out-items-list" class="flex flex-col gap-2"></div>
        </section>

        <form id="form-keluar" class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <label class="text-xs font-bold text-on-surface">3. Jumlah Keluar &amp; Tujuan Buyer</label>
          <div id="out-selected-summary" class="rounded-lg bg-bg-canvas p-3 text-xs text-text-secondary">Pilih barang di atas terlebih dahulu.</div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">Qty Keluar (pcs) <span class="text-danger-red">*</span></label>
              <input id="out-qty" type="number" min="1" inputmode="numeric" required placeholder="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
              <p id="out-max-pcs" class="text-[11px] text-text-secondary mt-1">Maks: -</p>
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">Kemasan (karton) <span class="text-danger-red">*</span></label>
              <input id="out-ktn" type="number" min="0" inputmode="numeric" required value="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
              <p id="out-max-ktn" class="text-[11px] text-text-secondary mt-1">Maks: -</p>
            </div>
          </div>
          <div id="out-err" class="hidden rounded-lg bg-danger-badge-bg text-danger-badge-text text-xs font-semibold px-3 py-2"></div>
          <div>
            <label class="text-xs font-semibold text-on-surface block mb-1">Keterangan / Info Buyer / Surat Jalan <span class="text-danger-red">*</span></label>
            <textarea id="out-ket" rows="2" required placeholder="Contoh: Kirim Buyer ABC, Surat Jalan #SJ-104"
              class="w-full p-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-outbound-orange"></textarea>
          </div>

          <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
            <div class="max-w-3xl mx-auto flex gap-2.5">
              <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">Batal</button>
              <button type="submit" id="out-submit-btn" class="touch-btn w-2/3 rounded-xl bg-outbound-orange hover:bg-danger-red text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[20px]">output</span>
                KONFIRMASI KELUAR
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    wrapMobileShell('Barang Keluar', 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    let activeItem = null;
    const renderItems = (lok) => {
      selLoc = lok;
      const items = Store.getStockByLocator(lok);
      const listEl = document.getElementById('out-items-list');
      if (!items.length) {
        activeItem = null;
        listEl.innerHTML = `<div class="p-4 rounded-xl bg-bg-canvas text-center text-xs text-text-secondary">Tidak ada stok tersedia di lokator ${Fmt.esc(lok)}.</div>`;
        updateSummary();
        return;
      }
      if (!selIdStok || !items.some(i => i.ID_Stok === selIdStok)) {
        selIdStok = items[0].ID_Stok;
      }
      listEl.innerHTML = items.map(it => {
        const picked = it.ID_Stok === selIdStok;
        return `
          <button type="button" data-pick-stok="${Fmt.esc(it.ID_Stok)}"
            class="w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${picked ? 'border-2 border-outbound-orange bg-tertiary-fixed/25' : 'border-border-crisp bg-bg-canvas'}">
            <div class="min-w-0">
              <p class="text-sm font-bold text-on-surface truncate">${Fmt.esc(it.Nama_Barang)} (${Fmt.esc(it.Brand)})</p>
              <p class="text-xs text-text-secondary font-mono">${Fmt.esc(it.PO_Buyer)} • ${Fmt.esc(it.Warna)} / ${Fmt.esc(it.Size)}</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-white text-on-surface font-mono text-xs font-bold shrink-0 border border-border-crisp tabular-nums">
              ${Fmt.num(it.Qty_Pcs)} pcs / ${Fmt.num(it.Kemasan_Karton)} ktn
            </span>
          </button>
        `;
      }).join('');

      activeItem = items.find(i => i.ID_Stok === selIdStok) || items[0];
      updateSummary();

      listEl.querySelectorAll('[data-pick-stok]').forEach(b => {
        b.addEventListener('click', () => {
          selIdStok = b.getAttribute('data-pick-stok');
          renderItems(selLoc);
        });
      });
    };

    const updateSummary = () => {
      const sumEl = document.getElementById('out-selected-summary');
      const maxPcs = document.getElementById('out-max-pcs');
      const maxKtn = document.getElementById('out-max-ktn');
      if (!activeItem) {
        sumEl.innerHTML = 'Pilih lokator yang memiliki stok.';
        maxPcs.textContent = 'Maks: 0 pcs';
        maxKtn.textContent = 'Maks: 0 ktn';
        return;
      }
      sumEl.innerHTML = `
        <div class="font-bold text-on-surface">${Fmt.esc(activeItem.Nama_Barang)} — ${Fmt.esc(activeItem.Brand)}</div>
        <div class="font-mono mt-0.5">PO Buyer: ${Fmt.esc(activeItem.PO_Buyer)} | PO Internal: ${Fmt.esc(activeItem.PO_Internal)}</div>
        <div class="mt-0.5">Warna: ${Fmt.esc(activeItem.Warna)} | Size: ${Fmt.esc(activeItem.Size)} | Satuan: ${Fmt.esc(activeItem.Satuan)}</div>
      `;
      maxPcs.textContent = 'Maks: ' + Fmt.num(activeItem.Qty_Pcs) + ' pcs';
      maxKtn.textContent = 'Maks: ' + Fmt.num(activeItem.Kemasan_Karton) + ' ktn';
    };

    renderItems(selLoc);

    document.getElementById('out-lokator').addEventListener('change', (e) => {
      selIdStok = '';
      renderItems(e.target.value);
    });
    document.getElementById('out-scan-btn').addEventListener('click', () => {
      Scanner.openQuickScanModal((code) => {
        document.getElementById('out-lokator').value = code;
        selIdStok = '';
        renderItems(code);
      });
    });

    document.getElementById('form-keluar').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('out-err');
      errEl.classList.add('hidden');
      if (!activeItem) {
        errEl.textContent = 'Pilih barang yang akan dikeluarkan.';
        errEl.classList.remove('hidden');
        return;
      }
      const qty = Number(document.getElementById('out-qty').value);
      const ktn = Number(document.getElementById('out-ktn').value || 0);
      const ket = document.getElementById('out-ket').value.trim();

      if (!(qty > 0) || qty > Number(activeItem.Qty_Pcs)) {
        errEl.textContent = `Qty keluar tidak valid atau melebihi stok tersedia (${activeItem.Qty_Pcs} pcs).`;
        errEl.classList.remove('hidden');
        return;
      }
      if (ktn > Number(activeItem.Kemasan_Karton)) {
        errEl.textContent = `Kemasan keluar melebihi stok tersedia (${activeItem.Kemasan_Karton} karton).`;
        errEl.classList.remove('hidden');
        return;
      }
      if (!ket) {
        errEl.textContent = 'Keterangan / Info Buyer wajib diisi.';
        errEl.classList.remove('hidden');
        return;
      }

      const btn = document.getElementById('out-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span> Memproses...`;

      const res = await Api.call('trx.keluar', {
        ID_Stok: activeItem.ID_Stok,
        Qty_Pcs: qty,
        Kemasan_Karton: ktn,
        Keterangan: ket
      });
      if (res.success) {
        Store.patchAfterWrite(res.data);
        Toast.show(res.message, 'success');
        App.go('scan', { lokator: selLoc });
      } else {
        errEl.textContent = res.message || 'Gagal mencatat pengeluaran.';
        errEl.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">output</span> KONFIRMASI KELUAR`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. FORM PINDAH LOKASI (LOKATOR A -> LOKATOR B)
  // --------------------------------------------------------------------------
  function renderPindah(params) {
    params = params || {};
    const locs = Store.getActiveLocators();
    let asalLoc = params.lokator || (locs[0] && locs[0].Kode_Lokator) || 'A1';
    let selIdStok = params.idStok || '';
    let tujuanLoc = (locs.find(l => l.Kode_Lokator !== asalLoc) || locs[0] || {}).Kode_Lokator || 'B1';

    const html = `
      <div class="flex flex-col gap-4">
        <div class="rounded-xl bg-secondary-fixed/60 border border-secondary-fixed-dim p-3.5 flex items-center justify-between">
          <div class="flex items-center gap-2 font-mono text-sm font-bold text-on-secondary-fixed">
            <span class="px-2.5 py-1 rounded-lg bg-white shadow-sm" id="mv-badge-asal">${Fmt.esc(asalLoc)}</span>
            <span class="material-symbols-outlined text-secondary">arrow_forward</span>
            <span class="px-2.5 py-1 rounded-lg bg-secondary text-white shadow-sm" id="mv-badge-tujuan">${Fmt.esc(tujuanLoc)}</span>
          </div>
          <span class="text-xs font-bold text-secondary">PINDAH LOKASI</span>
        </div>

        <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div>
            <label class="text-xs font-bold text-on-surface block mb-1">1. Lokator Asal *</label>
            <div class="flex gap-2">
              <select id="mv-asal" class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold">
                ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === asalLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
              </select>
              <button type="button" id="mv-scan-asal" class="w-12 h-12 rounded-lg bg-primary-container text-white flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined">qr_code_scanner</span>
              </button>
            </div>
          </div>
          <div>
            <label class="text-xs font-bold text-on-surface block mb-1.5">2. Pilih Barang yang Dipindah</label>
            <div id="mv-items-list" class="flex flex-col gap-2"></div>
          </div>
        </section>

        <form id="form-pindah" class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <label class="text-xs font-bold text-on-surface">3. Jumlah &amp; Lokator Tujuan</label>
            <button type="button" id="mv-fill-all" class="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold">
              Pindah Semua
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">Qty Pindah (pcs) *</label>
              <input id="mv-qty" type="number" min="1" inputmode="numeric" required placeholder="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">Kemasan (karton) *</label>
              <input id="mv-ktn" type="number" min="0" inputmode="numeric" required value="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
          </div>

          <div>
            <label class="text-xs font-bold text-on-surface block mb-1">Lokator Tujuan *</label>
            <div class="flex gap-2">
              <select id="mv-tujuan" class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold">
                ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === tujuanLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
              </select>
              <button type="button" id="mv-scan-tujuan" class="w-12 h-12 rounded-lg bg-secondary text-white flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined">qr_code_scanner</span>
              </button>
            </div>
          </div>

          <div>
            <label class="text-xs font-semibold text-on-surface block mb-1">Keterangan Mutasi</label>
            <input id="mv-ket" type="text" placeholder="Contoh: Konsolidasi rak ekspor"
              class="w-full h-11 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm" />
          </div>

          <div id="mv-preview" class="rounded-lg bg-bg-canvas border border-secondary-fixed-dim p-3 text-xs font-semibold text-on-surface"></div>

          <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
            <div class="max-w-3xl mx-auto flex gap-2.5">
              <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">Batal</button>
              <button type="submit" id="mv-submit-btn" class="touch-btn w-2/3 rounded-xl bg-secondary hover:bg-primary-container text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[20px]">swap_horiz</span>
                PROSES PINDAH LOKASI
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    wrapMobileShell('Pindah Lokasi', 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    let activeItem = null;
    const updatePreview = () => {
      document.getElementById('mv-badge-asal').textContent = asalLoc;
      document.getElementById('mv-badge-tujuan').textContent = tujuanLoc;
      const prevEl = document.getElementById('mv-preview');
      if (!activeItem) {
        prevEl.textContent = 'Pilih barang asal untuk melihat pratinjau saldo.';
        return;
      }
      const q = Number(document.getElementById('mv-qty').value || 0);
      const k = Number(document.getElementById('mv-ktn').value || 0);
      const sisaPcs = Math.max(0, Number(activeItem.Qty_Pcs) - q);
      const sisaKtn = Math.max(0, Number(activeItem.Kemasan_Karton) - k);
      prevEl.innerHTML = `${Fmt.esc(asalLoc)} tersisa: <span class="font-mono">${Fmt.num(sisaPcs)} pcs (${Fmt.num(sisaKtn)} ktn)</span> &nbsp;•&nbsp; ${Fmt.esc(tujuanLoc)} bertambah: <span class="font-mono text-secondary">+${Fmt.num(q)} pcs (+${Fmt.num(k)} ktn)</span>`;
    };

    const renderItems = (lok) => {
      asalLoc = lok;
      const items = Store.getStockByLocator(lok);
      const el = document.getElementById('mv-items-list');
      if (!items.length) {
        activeItem = null;
        el.innerHTML = `<div class="p-3 rounded-lg bg-bg-canvas text-xs text-text-secondary">Tidak ada stok di ${Fmt.esc(lok)}.</div>`;
        updatePreview();
        return;
      }
      if (!selIdStok || !items.some(i => i.ID_Stok === selIdStok)) selIdStok = items[0].ID_Stok;
      el.innerHTML = items.map(it => {
        const picked = it.ID_Stok === selIdStok;
        return `
          <button type="button" data-mv-pick="${Fmt.esc(it.ID_Stok)}"
            class="w-full text-left p-3 rounded-xl border flex items-center justify-between gap-2 ${picked ? 'border-2 border-secondary bg-secondary-fixed/25' : 'border-border-crisp bg-bg-canvas'}">
            <div class="min-w-0">
              <p class="text-sm font-bold text-on-surface truncate">${Fmt.esc(it.Nama_Barang)}</p>
              <p class="text-xs text-text-secondary font-mono">${Fmt.esc(it.Brand)} • ${Fmt.esc(it.PO_Buyer)} • ${Fmt.esc(it.Warna)}/${Fmt.esc(it.Size)}</p>
            </div>
            <span class="px-2 py-1 rounded-full bg-white text-xs font-mono font-bold border border-border-crisp shrink-0">${Fmt.num(it.Qty_Pcs)} pcs</span>
          </button>
        `;
      }).join('');
      activeItem = items.find(i => i.ID_Stok === selIdStok) || items[0];
      updatePreview();

      el.querySelectorAll('[data-mv-pick]').forEach(b => {
        b.addEventListener('click', () => {
          selIdStok = b.getAttribute('data-mv-pick');
          renderItems(asalLoc);
        });
      });
    };

    renderItems(asalLoc);

    document.getElementById('mv-asal').addEventListener('change', (e) => {
      selIdStok = '';
      renderItems(e.target.value);
    });
    document.getElementById('mv-tujuan').addEventListener('change', (e) => {
      tujuanLoc = e.target.value;
      updatePreview();
    });
    document.getElementById('mv-qty').addEventListener('input', updatePreview);
    document.getElementById('mv-ktn').addEventListener('input', updatePreview);

    document.getElementById('mv-fill-all').addEventListener('click', () => {
      if (!activeItem) return;
      document.getElementById('mv-qty').value = activeItem.Qty_Pcs;
      document.getElementById('mv-ktn').value = activeItem.Kemasan_Karton;
      updatePreview();
    });

    document.getElementById('mv-scan-asal').addEventListener('click', () => {
      Scanner.openQuickScanModal((code) => {
        document.getElementById('mv-asal').value = code;
        selIdStok = '';
        renderItems(code);
      });
    });
    document.getElementById('mv-scan-tujuan').addEventListener('click', () => {
      Scanner.openQuickScanModal((code) => {
        document.getElementById('mv-tujuan').value = code;
        tujuanLoc = code;
        updatePreview();
      });
    });

    document.getElementById('form-pindah').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activeItem) return Toast.show('Pilih barang asal.', 'error');
      if (asalLoc === tujuanLoc) return Toast.show('Lokator tujuan tidak boleh sama dengan lokator asal.', 'error');
      const qty = Number(document.getElementById('mv-qty').value);
      const ktn = Number(document.getElementById('mv-ktn').value || 0);
      if (!(qty > 0) || qty > Number(activeItem.Qty_Pcs) || ktn > Number(activeItem.Kemasan_Karton)) {
        return Toast.show('Jumlah pindah melebihi saldo stok asal.', 'error');
      }

      const btn = document.getElementById('mv-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span> Memindahkan...`;

      const res = await Api.call('trx.pindah', {
        ID_Stok: activeItem.ID_Stok,
        Lokator_Tujuan: tujuanLoc,
        Qty_Pcs: qty,
        Kemasan_Karton: ktn,
        Keterangan: document.getElementById('mv-ket').value.trim()
      });
      if (res.success) {
        Store.patchAfterWrite(res.data);
        Toast.show(res.message, 'success');
        App.go('scan', { lokator: tujuanLoc });
      } else {
        Toast.show(res.message || 'Gagal pindah lokasi.', 'error');
        btn.disabled = false;
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">swap_horiz</span> PROSES PINDAH LOKASI`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // 7. STOK OPNAME (STO) COUNTING PAGE
  // --------------------------------------------------------------------------
  function renderSto(params) {
    params = params || {};
    const locs = Store.getActiveLocators();
    let selLoc = params.lokator || (locs[0] && locs[0].Kode_Lokator) || 'A1';
    let extraItems = [];

    const html = `
      <div class="flex flex-col gap-4 pb-24">
        <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sto-amber text-white text-xs font-bold">
              <span class="material-symbols-outlined text-[15px]">fact_check</span>
              STOK OPNAME (STO)
            </span>
            <span id="sto-progress-pill" class="px-2.5 py-1 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-bold">0 Item</span>
          </div>
          <div class="flex gap-2">
            <select id="sto-lokator" class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-bold">
              ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === selLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
            </select>
            <button type="button" id="sto-scan-btn" class="h-12 px-4 rounded-lg bg-primary-container text-white text-sm font-bold flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[20px]">qr_code_scanner</span>
              Scan
            </button>
          </div>
        </section>

        <div id="sto-cards" class="flex flex-col gap-3"></div>

        <button type="button" id="sto-add-found"
          class="touch-btn w-full rounded-xl border-2 border-dashed border-sto-amber bg-sto-badge-bg/40 text-sto-badge-text text-sm font-bold flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]">add_circle</span>
          + TAMBAH ITEM TEMUAN DI LOKATOR INI
        </button>
      </div>

      <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
        <div class="max-w-3xl mx-auto flex gap-2.5">
          <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">Batal</button>
          <button type="button" id="sto-submit-btn" class="touch-btn w-2/3 rounded-xl bg-sto-amber hover:bg-amber-700 text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[20px]">send</span>
            KIRIM UNTUK APPROVAL MANAGER
          </button>
        </div>
      </div>
    `;

    wrapMobileShell('Stok Opname (STO)', 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    let rowsState = [];

    const loadLoc = (kode) => {
      selLoc = kode;
      const sysItems = Store.getStockByLocator(kode);
      rowsState = sysItems.map(it => ({
        ID_Stok: it.ID_Stok,
        Nama_Barang: it.Nama_Barang,
        Brand: it.Brand,
        PO_Buyer: it.PO_Buyer,
        PO_Internal: it.PO_Internal,
        Warna: it.Warna,
        Size: it.Size,
        Satuan: it.Satuan || 'Pcs',
        Qty_Sistem_Pcs: Number(it.Qty_Pcs || 0),
        Karton_Sistem: Number(it.Kemasan_Karton || 0),
        Qty_Fisik_Pcs: Number(it.Qty_Pcs || 0),
        Karton_Fisik: Number(it.Kemasan_Karton || 0),
        Keterangan: ''
      })).concat(extraItems.filter(x => x.Lokator === kode));

      renderCards();
    };

    const renderCards = () => {
      const box = document.getElementById('sto-cards');
      const pill = document.getElementById('sto-progress-pill');
      const selisihCount = rowsState.filter(r => r.Qty_Fisik_Pcs !== r.Qty_Sistem_Pcs || r.Karton_Fisik !== r.Karton_Sistem).length;
      pill.textContent = `${rowsState.length} Item • ${selisihCount} Selisih`;

      if (!rowsState.length) {
        box.innerHTML = `<div class="bg-surface-white rounded-xl p-6 text-center text-xs text-text-secondary border border-border-crisp">Lokator ${Fmt.esc(selLoc)} kosong di sistem. Tekan tombol di bawah jika menemukan barang fisik.</div>`;
        return;
      }

      box.innerHTML = rowsState.map((r, idx) => {
        const diff = Number(r.Qty_Fisik_Pcs) - Number(r.Qty_Sistem_Pcs);
        const badge = diff === 0
          ? `<span class="px-2.5 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">Cocok (0)</span>`
          : `<span class="px-2.5 py-0.5 rounded-full bg-danger-badge-bg text-danger-badge-text text-xs font-bold">Selisih: ${diff > 0 ? '+' : ''}${diff} pcs</span>`;
        return `
          <article class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-on-surface">${Fmt.esc(r.Nama_Barang)}</h3>
                <p class="text-xs text-text-secondary font-mono">${Fmt.esc(r.Brand)} • ${Fmt.esc(r.PO_Buyer)} • ${Fmt.esc(r.Warna)}/${Fmt.esc(r.Size)}</p>
              </div>
              <div data-sto-badge="${idx}">${badge}</div>
            </div>
            <div class="grid grid-cols-12 gap-2 items-stretch">
              <div class="col-span-5 bg-surface-container-low rounded-lg p-2.5 flex flex-col justify-center">
                <span class="text-[11px] font-semibold text-text-secondary">Sistem</span>
                <span class="font-mono text-sm font-bold tabular-nums">${Fmt.num(r.Qty_Sistem_Pcs)} pcs</span>
                <span class="text-xs text-text-secondary tabular-nums">${Fmt.num(r.Karton_Sistem)} ktn</span>
              </div>
              <div class="col-span-7 grid grid-cols-2 gap-2">
                <div>
                  <label class="text-[11px] font-semibold text-text-secondary block mb-1">Fisik (pcs)</label>
                  <input data-sto-pcs="${idx}" type="number" min="0" inputmode="numeric" value="${r.Qty_Fisik_Pcs}"
                    class="w-full h-12 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-base font-bold text-center tabular-nums" />
                </div>
                <div>
                  <label class="text-[11px] font-semibold text-text-secondary block mb-1">Fisik (ktn)</label>
                  <input data-sto-ktn="${idx}" type="number" min="0" inputmode="numeric" value="${r.Karton_Fisik}"
                    class="w-full h-12 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-base font-bold text-center tabular-nums" />
                </div>
              </div>
            </div>
            <input data-sto-ket="${idx}" type="text" value="${Fmt.esc(r.Keterangan)}" placeholder="Keterangan selisih (opsional)..."
              class="w-full h-10 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-xs" />
          </article>
        `;
      }).join('');

      box.querySelectorAll('[data-sto-pcs]').forEach(inp => {
        inp.addEventListener('input', () => {
          const i = Number(inp.getAttribute('data-sto-pcs'));
          rowsState[i].Qty_Fisik_Pcs = Number(inp.value || 0);
          const diff = rowsState[i].Qty_Fisik_Pcs - rowsState[i].Qty_Sistem_Pcs;
          const b = box.querySelector(`[data-sto-badge="${i}"]`);
          b.innerHTML = diff === 0
            ? `<span class="px-2.5 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">Cocok (0)</span>`
            : `<span class="px-2.5 py-0.5 rounded-full bg-danger-badge-bg text-danger-badge-text text-xs font-bold">Selisih: ${diff > 0 ? '+' : ''}${diff} pcs</span>`;
          const sCount = rowsState.filter(r => r.Qty_Fisik_Pcs !== r.Qty_Sistem_Pcs || r.Karton_Fisik !== r.Karton_Sistem).length;
          pill.textContent = `${rowsState.length} Item • ${sCount} Selisih`;
        });
      });
      box.querySelectorAll('[data-sto-ktn]').forEach(inp => {
        inp.addEventListener('input', () => {
          rowsState[Number(inp.getAttribute('data-sto-ktn'))].Karton_Fisik = Number(inp.value || 0);
        });
      });
      box.querySelectorAll('[data-sto-ket]').forEach(inp => {
        inp.addEventListener('input', () => {
          rowsState[Number(inp.getAttribute('data-sto-ket'))].Keterangan = inp.value;
        });
      });
    };

    loadLoc(selLoc);

    document.getElementById('sto-lokator').addEventListener('change', (e) => loadLoc(e.target.value));
    document.getElementById('sto-scan-btn').addEventListener('click', () => {
      Scanner.openQuickScanModal((code) => {
        document.getElementById('sto-lokator').value = code;
        loadLoc(code);
      });
    });

    document.getElementById('sto-add-found').addEventListener('click', () => {
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <h3 class="font-bold text-base">Tambah Item Temuan STO (${Fmt.esc(selLoc)})</h3>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="sto-found-form" class="p-4 flex flex-col gap-3 overflow-y-auto">
          <input id="f-nama" required placeholder="Nama Barang *" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
          <input id="f-brand" required placeholder="Brand *" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
          <div class="grid grid-cols-2 gap-2">
            <input id="f-pob" required placeholder="PO Buyer *" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" />
            <input id="f-poi" required placeholder="PO Internal *" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input id="f-warna" required placeholder="Warna *" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
            <input id="f-size" required placeholder="Size *" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
          </div>
          <div class="grid grid-cols-3 gap-2">
            <input id="f-qty" type="number" min="1" required placeholder="Qty (pcs) *" class="h-11 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm text-center" />
            <input id="f-ktn" type="number" min="0" value="0" placeholder="Karton" class="h-11 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm text-center" />
            <select id="f-sat" class="h-11 px-2 rounded-lg border border-border-crisp bg-bg-canvas text-sm"><option>Pcs</option><option>Lusin</option><option>Set</option></select>
          </div>
          <input id="f-ket" placeholder="Keterangan temuan" class="h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
          <button type="submit" class="h-11 rounded-xl bg-sto-amber text-white font-bold text-sm">Tambahkan ke Daftar STO</button>
        </form>
      `);
      document.getElementById('sto-found-form').addEventListener('submit', (e) => {
        e.preventDefault();
        extraItems.push({
          Lokator: selLoc,
          ID_Stok: '',
          Nama_Barang: document.getElementById('f-nama').value.trim(),
          Brand: document.getElementById('f-brand').value.trim(),
          PO_Buyer: document.getElementById('f-pob').value.trim(),
          PO_Internal: document.getElementById('f-poi').value.trim(),
          Warna: document.getElementById('f-warna').value.trim(),
          Size: document.getElementById('f-size').value.trim(),
          Satuan: document.getElementById('f-sat').value,
          Qty_Sistem_Pcs: 0,
          Karton_Sistem: 0,
          Qty_Fisik_Pcs: Number(document.getElementById('f-qty').value),
          Karton_Fisik: Number(document.getElementById('f-ktn').value || 0),
          Keterangan: document.getElementById('f-ket').value.trim() || 'Item temuan fisik STO'
        });
        Modal.close();
        loadLoc(selLoc);
      });
    });

    document.getElementById('sto-submit-btn').addEventListener('click', async () => {
      if (!rowsState.length) return Toast.show('Belum ada item untuk dikirim.', 'warning');
      const btn = document.getElementById('sto-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span> Mengirim...`;

      const res = await Api.call('sto.submit', { Lokator: selLoc, items: rowsState });
      if (res.success) {
        Store.patchAfterWrite(res.data);
        Toast.show(res.message, 'success');
        App.go('beranda');
      } else {
        Toast.show(res.message || 'Gagal mengirim STO.', 'error');
        btn.disabled = false;
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">send</span> KIRIM UNTUK APPROVAL MANAGER`;
      }
    });
  }

  return {
    logoSvg,
    renderLogin,
    wrapMobileShell,
    renderBeranda,
    renderScan,
    refreshScanResult,
    renderMasuk,
    renderKeluar,
    renderPindah,
    renderSto
  };
})();
