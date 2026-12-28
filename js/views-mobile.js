/**
 * ============================================================================
 * VIEWS MOBILE (Pages 1–7 — Industrial Precision Stitch UI)
 * ============================================================================
 */
window.ViewsMobile = (function () {
  const L = (id, zh) => (window.I18n ? I18n.l(id, zh) : id);
  const T = (k) => (window.I18n ? I18n.t(k) : k);

  function logoSvg(cls) {
    return `<img src="assets/logo-dihao.png" alt="DIHAO FGMS" class="${cls || 'w-full h-full'} object-contain select-none" draggable="false" />`;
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
          <div class="flex justify-end">
            ${window.I18n ? I18n.renderSwitcher('desktop-header') : ''}
          </div>
          <div class="flex flex-col items-center text-center gap-3 pt-1">
            <div class="w-20 h-20 rounded-2xl bg-white p-2 shadow-md border border-border-crisp/80 flex items-center justify-center">
              ${logoSvg('w-full h-full')}
            </div>
            <div class="flex flex-col gap-0.5">
              <h1 class="text-2xl font-extrabold text-on-surface tracking-wider">${T('app_name')}</h1>
              <p class="text-xs font-medium text-text-secondary tracking-wide">${T('app_sub')}</p>
            </div>
          </div>

          <div class="w-full rounded-xl bg-primary-fixed/70 px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm border border-primary-fixed-dim/50">
            <span class="material-symbols-outlined text-primary-hover text-[18px] shrink-0">lock</span>
            <p class="text-xs font-semibold text-primary-hover leading-snug">
              ${L('Akses Tertutup — Gunakan Username & Password dari Owner', '内部专用系统 — 请使用管理员分配的账号密码登录')}
            </p>
          </div>

          ${!configured ? `
            <div class="w-full rounded-xl bg-sto-badge-bg px-3.5 py-2.5 text-xs font-semibold text-sto-badge-text border border-sto-amber/40">
              ${L('Catatan Setup: Isi <code class="font-mono">GAS_URL</code> di <code class="font-mono">js/config.js</code> dengan URL Web App <code class="font-mono">/exec</code> GAS Anda sebelum login.', '配置提示：登录前请在 <code class="font-mono">js/config.js</code> 中填写 GAS Web App <code class="font-mono">/exec</code> 地址。')}
            </div>
          ` : ''}

          <div class="w-full bg-surface-white rounded-2xl p-6 shadow-md border border-border-crisp flex flex-col gap-5">
            <form id="wms-login-form" class="flex flex-col gap-4" novalidate>
              <div class="flex flex-col gap-1.5">
                <label for="login-username" class="text-sm font-semibold text-on-surface">${L('Username', '用户名')}</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined absolute left-3.5 text-text-secondary text-[20px] pointer-events-none">person</span>
                  <input id="login-username" type="text" autocomplete="username" required placeholder="${L('Masukkan username', '请输入用户名')}"
                    class="w-full h-12 pl-11 pr-4 rounded-xl bg-bg-canvas border border-border-crisp text-sm text-on-surface placeholder:text-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-white transition-all" />
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label for="login-password" class="text-sm font-semibold text-on-surface">${L('Password', '密码')}</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined absolute left-3.5 text-text-secondary text-[20px] pointer-events-none">key</span>
                  <input id="login-password" type="password" autocomplete="current-password" required placeholder="${L('Masukkan password', '请输入密码')}"
                    class="w-full h-12 pl-11 pr-12 rounded-xl bg-bg-canvas border border-border-crisp text-sm text-on-surface placeholder:text-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-white transition-all" />
                  <button type="button" id="toggle-password" aria-label="${L('Tampilkan password', '显示密码')}"
                    class="absolute right-2 w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-on-surface hover:bg-surface-container transition-colors">
                    <span class="material-symbols-outlined text-[20px]" id="eye-icon">visibility</span>
                  </button>
                </div>
              </div>

              <div id="login-error-box" class="hidden rounded-xl bg-danger-badge-bg text-danger-badge-text text-xs font-semibold px-3 py-2.5"></div>

              <button type="submit" id="login-submit-btn"
                class="touch-btn w-full h-[52px] mt-1 rounded-xl bg-primary-container hover:bg-primary-hover active:scale-[0.99] text-white text-sm font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all">
                <span>${L('MASUK KE SISTEM', '登录系统')}</span>
                <span class="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </form>

            <div class="pt-1 text-center border-t border-border-crisp">
              <p class="text-xs text-text-secondary pt-3">
                ${L('Tidak ada pendaftaran mandiri. Hubungi Owner untuk penerbitan akun atau reset sandi.', '不支持自助注册，请联系老板开通账号或重置密码。')}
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
        errBox.textContent = L('Username dan password wajib diisi.', '用户名和密码不能为空。');
        errBox.classList.remove('hidden');
        return;
      }

      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span><span>${L('Memverifikasi...', '正在验证...')}</span>`;

      try {
        const res = await Api.login(username, password);
        if (!res.success) {
          errBox.textContent = res.message || L('Gagal masuk.', '登录失败。');
          errBox.classList.remove('hidden');
          btn.disabled = false;
          btn.innerHTML = `<span>${L('MASUK KE SISTEM', '登录系统')}</span><span class="material-symbols-outlined text-[20px]">arrow_forward</span>`;
          return;
        }
        Store.setSession(res.data.token, res.data.user);
        Toast.show(res.message || L('Berhasil masuk', '登录成功'), 'success');
        await App.syncBoot(true);
        App.go(Store.isManagerOrOwner() && window.innerWidth >= 1024 ? 'dashboard' : 'beranda');
      } catch (err) {
        errBox.textContent = err.message || L('Koneksi gagal ke server GAS.', '连接 GAS 服务器失败。');
        errBox.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = `<span>${L('MASUK KE SISTEM', '登录系统')}</span><span class="material-symbols-outlined text-[20px]">arrow_forward</span>`;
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
      ? `<span class="w-2 h-2 rounded-full bg-sto-amber animate-ping" title="${T('syncing')}"></span>`
      : `<span class="w-2 h-2 rounded-full bg-inbound-green" title="${T('synced')}"></span>`;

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
              <button type="button" data-go="${opts.backTo || 'beranda'}" aria-label="${T('back')}"
                class="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-low">
                <span class="material-symbols-outlined">arrow_back</span>
              </button>
            ` : `
              <div class="w-10 h-10 rounded-xl bg-white border border-border-crisp/80 shadow-xs p-1 flex items-center justify-center shrink-0">
                ${logoSvg('w-full h-full')}
              </div>
            `}
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold text-base text-on-surface tracking-wide truncate leading-tight">${Fmt.esc(title)}</span>
                ${syncBadge}
              </div>
              ${opts.subtitle ? `<div class="text-[10px] font-medium text-text-secondary truncate leading-tight mt-0.5">${Fmt.esc(opts.subtitle)}</div>` : ''}
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            ${window.I18n ? I18n.renderSwitcher('mobile-header') : ''}
            <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-primary-fixed text-primary-container text-xs font-semibold">
              ${Fmt.esc(u.nama)} • ${Fmt.esc(Store.roleLabel(u.role))}
            </span>
            <span class="sm:hidden px-2 py-1 rounded-full bg-primary-fixed text-primary-container text-[11px] font-semibold max-w-[96px] truncate">
              ${Fmt.esc(u.nama)}
            </span>
            <button type="button" id="btn-manual-sync" title="${T('sync_data')}"
              class="w-9 h-9 rounded-full flex items-center justify-center text-text-secondary hover:text-primary-container hover:bg-surface-container-low">
              <span class="material-symbols-outlined text-[20px]">sync</span>
            </button>
            <button type="button" id="btn-logout" title="${T('logout')}"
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
            ${navItem('beranda', 'home', T('nav_beranda'))}
            ${navItem('scan', 'qr_code_scanner', T('nav_scan'))}
            ${navItem('laporan', 'inventory_2', T('nav_stok'))}
            ${navItem('riwayat', 'history', T('nav_riwayat'))}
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
        <!-- Pilihan Bahasa di Menu Utama -->
        ${window.I18n ? I18n.renderSwitcher('beranda') : ''}

        <!-- Pulse Hari Ini -->
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-surface-white rounded-xl p-4 shadow-sm border border-border-crisp flex flex-col gap-1">
            <div class="flex items-center justify-between">
              <span class="text-xs text-text-secondary font-medium">${L('Masuk Hari Ini', '今日入库')}</span>
              <span class="w-2 h-2 rounded-full bg-inbound-green"></span>
            </div>
            <div class="flex items-baseline gap-1.5">
              <span class="font-mono text-lg font-bold text-inbound-green tabular-nums">+${Fmt.num(stats.todayInPcs)}</span>
              <span class="text-xs text-text-secondary">pcs</span>
            </div>
          </div>
          <div class="bg-surface-white rounded-xl p-4 shadow-sm border border-border-crisp flex flex-col gap-1">
            <div class="flex items-center justify-between">
              <span class="text-xs text-text-secondary font-medium">${L('Keluar Hari Ini', '今日出库')}</span>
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
            <h2 class="text-base font-bold tracking-wide truncate">${L('SCAN BARCODE LOKATOR', '扫描库位条码')}</h2>
            <p class="text-xs text-on-primary-container truncate">${L('Scan rak untuk lihat isi & transaksi cepat', '扫描货架查看库存并快速操作')}</p>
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
              <h2 class="text-sm font-bold text-on-surface">${L('BARANG MASUK', '成品入库')}</h2>
              <p class="text-xs text-text-secondary">${L('Dari Produksi', '来自生产')}</p>
            </div>
          </button>

          <button type="button" data-go="keluar"
            class="touch-btn min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-outbound-orange/50">
            <div class="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center">
              <span class="material-symbols-outlined text-outbound-orange text-[22px]">arrow_upward</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">${L('BARANG KELUAR', '成品出库')}</h2>
              <p class="text-xs text-text-secondary">${L('Kirim ke Buyer', '发往买家')}</p>
            </div>
          </button>

          <button type="button" data-go="pindah"
            class="touch-btn min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-secondary/50">
            <div class="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center">
              <span class="material-symbols-outlined text-secondary text-[22px]">swap_horiz</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">${L('PINDAH LOKASI', '库位转移')}</h2>
              <p class="text-xs text-text-secondary">${L('Lokator A → B', '库位 A → B')}</p>
            </div>
          </button>

          <button type="button" data-go="sto"
            class="touch-btn relative min-h-[114px] bg-surface-white rounded-xl shadow-sm border border-border-crisp p-4 flex flex-col justify-between items-start text-left active:scale-[0.98] transition-transform hover:border-sto-amber/50">
            ${pendingSto > 0 ? `<span class="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-bold">${pendingSto}</span>` : ''}
            <div class="w-10 h-10 rounded-full bg-sto-badge-bg flex items-center justify-center">
              <span class="material-symbols-outlined text-sto-amber text-[22px]">fact_check</span>
            </div>
            <div class="mt-2 w-full">
              <h2 class="text-sm font-bold text-on-surface">${L('STOK OPNAME (STO)', '库存盘点 (STO)')}</h2>
              <p class="text-xs text-text-secondary">${L('Hitung Fisik', '实物盘点')}</p>
            </div>
          </button>
        </div>

        <!-- Secondary Full-Width Buttons -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button type="button" data-go="laporan"
            class="touch-btn w-full h-[54px] bg-surface-white rounded-xl shadow-sm border border-border-crisp px-4 flex items-center justify-center gap-2 text-on-surface text-sm font-bold active:scale-[0.98] transition-transform">
            <span class="material-symbols-outlined text-primary-container text-[20px]">search</span>
            <span>${L('CEK STOK & LAPORAN', '库存查询与报表')} (${Fmt.num(stats.totalPcs)})</span>
          </button>
          <button type="button" data-go="laporan-keluar"
            class="touch-btn w-full h-[54px] bg-surface-white rounded-xl shadow-sm border border-border-crisp px-4 flex items-center justify-center gap-2 text-outbound-orange text-sm font-bold active:scale-[0.98] transition-transform">
            <span class="material-symbols-outlined text-outbound-orange text-[20px]">local_shipping</span>
            <span>${L('LAPORAN BARANG KELUAR', '出库报表')}</span>
          </button>
          <button type="button" data-go="kartu-stok"
            class="touch-btn w-full h-[54px] bg-surface-white rounded-xl shadow-sm border border-primary-container/30 px-4 flex items-center justify-center gap-2 text-primary-container text-sm font-bold active:scale-[0.98] transition-transform">
            <span class="material-symbols-outlined text-primary-container text-[20px]">article</span>
            <span>${L('UNDUH KARTU STOK LOKATOR', '下载库位库存卡')}</span>
          </button>
          <button type="button" data-go="po-internal"
            class="touch-btn w-full h-[54px] bg-surface-white rounded-xl shadow-sm border border-inbound-green/40 px-4 flex items-center justify-center gap-2 text-inbound-green text-sm font-bold active:scale-[0.98] transition-transform">
            <span class="material-symbols-outlined text-inbound-green text-[20px]">receipt_long</span>
            <span>${L('PO INTERNAL & MONITORING', '内部PO订单与监控')}</span>
          </button>
        </div>

        ${isMgr ? `
          <div class="flex flex-col gap-2 pt-1">
            <span class="text-xs font-bold text-text-secondary uppercase tracking-wider px-1">${L('Menu Manajemen & Master Data', '管理与主数据菜单')}</span>
            <div class="grid grid-cols-2 gap-2.5">
              <button type="button" data-go="dashboard" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-primary-container text-[18px]">dashboard</span>
                </div>
                <span class="text-xs font-bold text-on-surface">${T('nav_dashboard')}</span>
              </button>
              <button type="button" data-go="approval-sto" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center justify-between gap-2 text-left transition-colors">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-sto-amber text-[18px]">verified</span>
                  </div>
                  <span class="text-xs font-bold text-on-surface truncate">${T('nav_approval_sto')}</span>
                </div>
                ${pendingSto > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-sto-amber text-white text-[10px] font-bold">${pendingSto}</span>` : ''}
              </button>
              <button type="button" data-go="perbaikan-data" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-danger-red text-[18px]">edit_square</span>
                </div>
                <span class="text-xs font-bold text-on-surface">${T('nav_perbaikan')}</span>
              </button>
              <button type="button" data-go="master-lokator" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-secondary text-[18px]">qr_code_2</span>
                </div>
                <span class="text-xs font-bold text-on-surface">${L('Master Lokator', '库位主数据')}</span>
              </button>
              <button type="button" data-go="master-buyer" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-outbound-orange text-[18px]">storefront</span>
                </div>
                <span class="text-xs font-bold text-on-surface">${T('nav_master_buyer')}</span>
              </button>
              ${isOwn ? `
                <button type="button" data-go="manajemen-user" class="bg-surface-container-low hover:bg-surface-container rounded-xl p-3 flex items-center gap-2.5 text-left transition-colors">
                  <div class="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-on-surface text-[18px]">manage_accounts</span>
                  </div>
                  <span class="text-xs font-bold text-on-surface">${L('Kelola User', '用户管理')}</span>
                </button>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    wrapMobileShell(T('app_name'), 'beranda', html, { showBack: false, subtitle: T('app_sub') });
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
              <span class="text-xs font-semibold">${L('Scan Barcode / QR Lokator', '扫描库位条码 / 二维码')}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" id="btn-switch-cam" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1" title="${L('Ganti Kamera', '切换摄像头')}">
                <span class="material-symbols-outlined text-[15px]">cameraswitch</span>
                <span class="hidden sm:inline">${L('Ganti', '切换')}</span>
              </button>
              <button type="button" id="btn-torch" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">flashlight_on</span>
                ${L('Senter', '手电筒')}
              </button>
              <button type="button" id="btn-toggle-cam" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]" id="cam-toggle-ico">expand_less</span>
                <span id="cam-toggle-txt">${T('close')}</span>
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
                  placeholder="${L('Scan dgn alat / ketik kode (mis: LOC-A4 atau A4)...', '扫码枪扫描或输入代码 (如 LOC-A4 或 A4)...')}"
                  class="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-900/90 border border-white/15 text-white placeholder:text-slate-400 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary-container" />
              </div>
              <button type="submit" class="h-10 px-3.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold shrink-0">${L('Cek', '查询')}</button>
              <label class="h-10 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0" title="${L('Scan dari Foto/Gambar Barcode', '从图片识别条码')}">
                <span class="material-symbols-outlined text-[16px]">image_search</span>
                <span class="hidden sm:inline">${L('Foto', '图片')}</span>
                <input id="scan-file-input" type="file" accept="image/*" capture="environment" class="hidden" />
              </label>
            </form>

            <div>
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <span class="text-[11px] text-slate-300 font-semibold">${L('Pilih Manual', '手动选择')} (${locs.length} ${T('lokator')}):</span>
                <select id="scan-loc-select" class="h-8 px-2 rounded bg-slate-700 text-white font-mono text-xs font-semibold focus:outline-none max-w-[200px]">
                  <option value="">-- ${L('Pilih Lokator', '选择库位')} --</option>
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
            <span class="material-symbols-outlined text-[18px]">add</span><span>${L('Masuk', '入库')}</span>
          </button>
          <button type="button" id="qa-keluar" class="h-12 rounded-xl bg-outbound-orange text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">remove</span><span>${L('Keluar', '出库')}</span>
          </button>
          <button type="button" id="qa-pindah" class="h-12 rounded-xl bg-secondary text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">swap_horiz</span><span>${L('Pindah', '移位')}</span>
          </button>
          <button type="button" id="qa-sto" class="h-12 rounded-xl bg-sto-amber text-white text-xs font-bold flex flex-col items-center justify-center shadow-sm active:scale-95">
            <span class="material-symbols-outlined text-[18px]">fact_check</span><span>${T('trx_sto')}</span>
          </button>
        </div>
      </div>
    `;

    wrapMobileShell(L('Scan Barcode Lokator', '扫描库位条码'), 'scan', html, { showBack: true, backTo: 'beranda' });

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
              <h3 class="font-bold text-base text-on-surface">${L('Siap Memindai Barcode Lokator', '准备扫描库位条码')}</h3>
              <p class="text-xs text-text-secondary mt-1 max-w-md">
                ${L('Arahkan kamera ke Barcode / QR label rak (misal <span class="font-mono font-bold text-on-surface">LOC-A4</span>), scan dengan alat scanner di kolom atas, atau pilih lokator manual untuk melihat <b>Resume Qty</b> lokator tersebut.', '将摄像头对准货架条码/二维码（如 <span class="font-mono font-bold text-on-surface">LOC-A4</span>），使用上方扫码框或手动选择库位以查看<b>数量汇总</b>。')}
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
                <div class="text-[10px] uppercase tracking-wider text-on-primary-container font-semibold">${T('lokator')}</div>
                <div class="font-mono text-xl font-extrabold leading-tight">${Fmt.esc(canonicalCode)}</div>
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-2 py-0.5 rounded-full bg-inbound-green text-white text-[10px] font-bold uppercase tracking-wider">
                    ${Fmt.esc(scanSourceLabel || L('Resume Qty', '数量汇总'))}
                  </span>
                  ${lastRawScan ? `<span class="font-mono text-[11px] text-on-primary-container">${L('Kode', '代码')}: ${Fmt.esc(lastRawScan)}</span>` : ''}
                </div>
                <p class="text-sm font-bold truncate mt-1">${Fmt.esc(loc.Zona_Area || L('Area Gudang', '仓库区域'))}</p>
                <p class="text-[11px] text-on-primary-container font-mono">${L('Barcode', '条码')}: ${Fmt.esc(loc.Kode_Barcode || ('LOC-' + canonicalCode))}</p>
              </div>
            </div>
            <div class="flex flex-col gap-1.5 shrink-0">
              <button type="button" id="btn-print-loc-thermal" class="px-3 py-1.5 rounded-full bg-white text-primary-container text-xs font-bold flex items-center justify-center gap-1 shadow-sm active:scale-95">
                <span class="material-symbols-outlined text-[15px]">print</span>
                ${L('Label', '标签')}
              </button>
              <button type="button" id="btn-scan-kartu-stok" class="px-3 py-1.5 rounded-full bg-white/95 text-on-surface text-xs font-bold flex items-center justify-center gap-1 shadow-sm active:scale-95">
                <span class="material-symbols-outlined text-[15px] text-primary-container">article</span>
                ${T('kartu_stok_btn')}
              </button>
            </div>
          </div>

          <!-- Ringkasan Resume Qty Besar -->
          <div class="grid grid-cols-3 gap-2 mt-3.5">
            <div class="bg-white text-on-surface rounded-xl py-2 px-2.5 text-center shadow-sm">
              <div class="text-[10px] uppercase font-bold text-text-secondary">${L('Total Qty', '总数量')}</div>
              <div class="font-mono text-lg font-extrabold text-inbound-green tabular-nums leading-tight">${Fmt.num(totPcs)}</div>
              <div class="text-[10px] text-text-secondary">pcs</div>
            </div>
            <div class="bg-white text-on-surface rounded-xl py-2 px-2.5 text-center shadow-sm">
              <div class="text-[10px] uppercase font-bold text-text-secondary">${L('Kemasan', '箱数')}</div>
              <div class="font-mono text-lg font-extrabold text-secondary tabular-nums leading-tight">${Fmt.num(totKtn)}</div>
              <div class="text-[10px] text-text-secondary">${L('karton', '箱')}</div>
            </div>
            <div class="bg-white text-on-surface rounded-xl py-2 px-2.5 text-center shadow-sm">
              <div class="text-[10px] uppercase font-bold text-text-secondary">SKU / PO</div>
              <div class="font-mono text-lg font-extrabold text-primary-container tabular-nums leading-tight">${items.length} <span class="text-xs font-semibold text-text-secondary">/ ${poCount} PO</span></div>
              <div class="text-[10px] text-text-secondary">${L('item aktif', '当前品种')}</div>
            </div>
          </div>
        </section>

        ${items.length ? `
          <!-- Tabel Ringkas Resume Qty per Barang di Lokator -->
          <section class="w-full rounded-xl bg-surface-white border border-border-crisp shadow-sm overflow-hidden">
            <div class="px-4 py-2.5 bg-surface-container-low border-b border-border-crisp flex items-center justify-between">
              <span class="text-xs font-bold text-on-surface uppercase tracking-wider">${L('Resume Qty Lokator', '库位数量汇总')} ${Fmt.esc(canonicalCode)}</span>
              <span class="font-mono text-xs font-bold text-primary-container">${Fmt.num(totPcs)} pcs • ${Fmt.num(totKtn)} ${L('ktn', '箱')}</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-bg-canvas text-text-secondary border-b border-border-crisp">
                    <th class="py-2 px-3">${L('Barang / Brand', '货品 / 品牌')}</th>
                    <th class="py-2 px-2">${L('PO / Warna / Size', 'PO / 颜色 / 尺码')}</th>
                    <th class="py-2 px-2 text-right">${L('Qty', '数量')}</th>
                    <th class="py-2 px-3 text-right">${T('karton')}</th>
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
                    <td colspan="2" class="py-2 px-3 text-on-surface">${L('TOTAL DI LOKATOR', '库位总计')} ${Fmt.esc(canonicalCode)}</td>
                    <td class="py-2 px-2 text-right font-mono text-inbound-green tabular-nums">${Fmt.num(totPcs)} pcs</td>
                    <td class="py-2 px-3 text-right font-mono text-secondary tabular-nums">${Fmt.num(totKtn)} ${L('ktn', '箱')}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <div class="relative flex items-center w-full h-11 rounded-lg bg-surface-white border border-border-crisp px-3 gap-2">
            <span class="material-symbols-outlined text-text-secondary text-[20px]">search</span>
            <input id="scan-local-search" type="text" value="${Fmt.esc(filterText || '')}" placeholder="${L('Filter barang, Brand, PO di', '筛选货品、品牌、PO — 库位')} ${Fmt.esc(canonicalCode)}..."
              class="w-full h-full bg-transparent text-sm text-on-surface focus:outline-none" />
          </div>
        ` : ''}

        ${!items.length ? `
          <div class="w-full rounded-xl bg-surface-white border border-border-crisp p-8 flex flex-col items-center text-center gap-3 shadow-sm">
            <div class="w-14 h-14 rounded-full bg-surface-container-low flex items-center justify-center text-text-secondary">
              <span class="material-symbols-outlined text-[32px]">shelves</span>
            </div>
            <div>
              <h3 class="font-bold text-base text-on-surface">${T('lokator')} ${Fmt.esc(canonicalCode)} ${L('saat ini kosong (0 pcs)', '当前为空 (0 件)')}</h3>
              <p class="text-xs text-text-secondary mt-1">${L('Belum ada barang jadi yang tersimpan di lokasi ini.', '该库位暂无存放成品。')}</p>
            </div>
            <button type="button" onclick="App.go('masuk', { lokator: '${Fmt.esc(canonicalCode)}' })"
              class="touch-btn px-5 py-2.5 rounded-xl bg-inbound-green text-white text-sm font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">add</span>
              ${L('Input Barang Masuk ke', '录入入库至')} ${Fmt.esc(canonicalCode)}
            </button>
          </div>
        ` : !filtered.length ? `
          <div class="w-full rounded-xl bg-surface-white p-6 text-center text-sm text-text-secondary border border-border-crisp">
            ${L('Tidak ada barang yang cocok dengan pencarian', '没有匹配该搜索的货品')} "${Fmt.esc(filterText)}".
          </div>
        ` : filtered.map(it => `
          <article class="w-full rounded-xl bg-surface-white border border-border-crisp p-4 shadow-sm flex flex-col gap-2.5">
            <div class="flex items-start justify-between gap-2">
              <h3 class="text-base font-bold text-on-surface leading-snug">${Fmt.esc(it.Nama_Barang)}</h3>
              <span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-xs font-semibold shrink-0">${Fmt.esc(it.Brand)}</span>
            </div>
            <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">${T('po_buyer')}</span>
                <span class="px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono font-semibold">${Fmt.esc(it.PO_Buyer)}</span>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">${T('po_internal')}</span>
                <span class="px-1.5 py-0.5 rounded bg-surface-container font-mono font-semibold">${Fmt.esc(it.PO_Internal)}</span>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">${T('warna')}</span>
                <span class="font-semibold text-on-surface">${Fmt.esc(it.Warna)}</span>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-text-secondary">${T('size')}</span>
                <span class="font-semibold text-on-surface">${Fmt.esc(it.Size)}</span>
              </div>
            </div>
            <div class="w-full rounded-lg bg-bg-canvas p-2.5 flex flex-col gap-0.5">
              <p class="text-sm font-bold text-on-surface tabular-nums">${Fmt.num(it.Qty_Pcs)} ${Fmt.esc(it.Satuan || 'pcs')} • ${Fmt.num(it.Kemasan_Karton)} ${L('karton', '箱')}</p>
              <p class="text-xs text-text-secondary">${L('Ket', '备注')}: ${Fmt.esc(it.Keterangan || '-')}</p>
            </div>
            <div class="flex flex-wrap items-center justify-end gap-2">
              <button type="button" data-card-label="${Fmt.esc(it.ID_Stok)}" class="px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">barcode</span> ${L('Label', '标签')}
              </button>
              ${isMgr ? `
                <button type="button" onclick="App.go('perbaikan-data', { idStok: '${Fmt.esc(it.ID_Stok)}' })"
                  class="px-3 py-1.5 rounded-full bg-primary-fixed text-primary-container text-xs font-semibold flex items-center gap-1">
                  <span class="material-symbols-outlined text-[15px]">edit</span> ${T('fix')}
                </button>
              ` : ''}
              <button type="button" onclick="App.go('keluar', { lokator: '${Fmt.esc(canonicalCode)}', idStok: '${Fmt.esc(it.ID_Stok)}' })"
                class="px-3 py-1.5 rounded-full bg-tertiary-fixed text-outbound-orange text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">output</span> ${L('Keluar', '出库')}
              </button>
              <button type="button" onclick="App.go('pindah', { lokator: '${Fmt.esc(canonicalCode)}', idStok: '${Fmt.esc(it.ID_Stok)}' })"
                class="px-3 py-1.5 rounded-full bg-secondary-fixed text-secondary text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">swap_horiz</span> ${L('Pindah', '移位')}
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

      const ksBtn = document.getElementById('btn-scan-kartu-stok');
      if (ksBtn) {
        ksBtn.addEventListener('click', () => {
          Modal.open(`
            <div class="p-4 border-b border-border-crisp flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-primary-container">article</span>
                <h3 class="font-bold text-base">${T('kartu_stok_btn')} — ${Fmt.esc(canonicalCode)}</h3>
              </div>
              <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center">
                <span class="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div class="p-4 flex flex-col gap-2.5">
              <div class="p-3 rounded-xl bg-bg-canvas border border-border-crisp text-xs flex items-center justify-between">
                <div>
                  <div class="font-bold text-on-surface">${Fmt.esc(loc.Zona_Area || '-')}</div>
                  <div class="font-mono text-text-secondary">${items.length} SKU • ${Fmt.num(totPcs)} pcs • ${Fmt.num(totKtn)} ${L('ktn', '箱')}</div>
                </div>
                <span class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container font-mono font-bold">${Fmt.esc(canonicalCode)}</span>
              </div>
              <button type="button" id="m-ks-pdf" class="h-11 rounded-xl bg-danger-red hover:opacity-95 text-white text-sm font-bold flex items-center justify-center gap-2">
                <span class="material-symbols-outlined text-[19px]">picture_as_pdf</span>
                ${L('Unduh Kartu Stok PDF', '下载库存卡 PDF')}
              </button>
              <button type="button" id="m-ks-xls" class="h-11 rounded-xl bg-inbound-green hover:opacity-95 text-white text-sm font-bold flex items-center justify-center gap-2">
                <span class="material-symbols-outlined text-[19px]">table_view</span>
                ${L('Unduh Kartu Stok Excel (.xlsx)', '下载库存卡 Excel')}
              </button>
              <button type="button" id="m-ks-open" class="h-11 rounded-xl border border-border-crisp bg-white hover:bg-surface-container-low text-on-surface text-sm font-bold flex items-center justify-center gap-2">
                <span class="material-symbols-outlined text-[19px] text-primary-container">open_in_new</span>
                ${L('Lihat Pratinjau Kartu Stok', '查看库存卡详情')}
              </button>
            </div>
          `);
          document.getElementById('m-ks-pdf').addEventListener('click', () => {
            Modal.close();
            DocExport.exportKartuStokPdf(canonicalCode);
          });
          document.getElementById('m-ks-xls').addEventListener('click', () => {
            Modal.close();
            DocExport.exportKartuStokExcel(canonicalCode);
          });
          document.getElementById('m-ks-open').addEventListener('click', () => {
            Modal.close();
            App.go('kartu-stok', { lokator: canonicalCode });
          });
        });
      }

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

      Toast.show(L('Barcode terbaca "', '已读取条码 "') + cleaned + L('" — tidak cocok dengan Master Lokator.', '" — 未匹配到任何库位。'), 'warning');
    };

    _scanRefreshFn = () => {
      if (selectedCode) renderLocatorBody(selectedCode, '');
    };

    renderLocatorBody(selectedCode, '');

    document.querySelectorAll('[data-quick-loc]').forEach(b => {
      b.addEventListener('click', () => renderLocatorBody(b.getAttribute('data-quick-loc'), '', {
        source: L('Pilihan Manual', '手动选择'),
        rawScan: '',
        scrollToResult: true
      }));
    });
    document.getElementById('scan-loc-select').addEventListener('change', (e) => {
      renderLocatorBody(e.target.value, '', {
        source: L('Pilihan Manual', '手动选择'),
        rawScan: '',
        scrollToResult: Boolean(e.target.value)
      });
    });

    document.getElementById('scan-manual-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('scan-manual-input');
      const v = inp.value.trim();
      if (!v) return Toast.show(L('Masukkan atau scan kode barcode lokator terlebih dahulu.', '请先输入或扫描库位条码。'), 'warning');
      handleDecodedCode(v, L('Scan / Input Kode', '扫码 / 输入'));
      inp.select();
    });

    document.getElementById('scan-file-input').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        Toast.show(L('Membaca barcode dari foto...', '正在识别图片中的条码...'), 'info');
        const text = await Scanner.scanImageFile(file);
        handleDecodedCode(text, L('Scan Foto Barcode', '图片识别条码'));
      } catch (err) {
        Toast.show(L('Barcode/QR tidak terbaca di gambar tersebut. Pastikan foto tajam dan terang.', '未能识别图片中的条码/二维码，请确保照片清晰明亮。'), 'error');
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
      document.getElementById('cam-toggle-txt').textContent = camOpen ? T('close') : L('Buka', '打开');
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
    const openPos = Store.getOpenPoOrders();
    const preselectedPoId = params.idPo || '';

    const html = `
      <div class="flex flex-col gap-4 pb-24">
        <div class="flex items-center justify-between bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">
            <span class="w-2 h-2 rounded-full bg-inbound-green"></span>
            ${L('MASUK PRODUKSI', '生产入库')}
          </span>
          <span class="text-xs text-text-secondary">${L('Gudang Barang Jadi', '成品仓库')}</span>
        </div>

        <form id="form-masuk" class="flex flex-col gap-4" novalidate>
          <!-- Hubungkan dengan PO Internal (Order Buyer) -->
          <section class="bg-surface-white rounded-xl p-4 border border-primary-container/30 shadow-sm flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
                <span class="material-symbols-outlined text-primary-container text-[18px]">receipt_long</span>
                ${L('Hubungkan ke PO Internal (Order Buyer)', '关联内部PO订单')}
              </h2>
              <span class="text-[11px] font-semibold text-primary-container">${openPos.length} ${L('Order Aktif', '活跃订单')}</span>
            </div>
            <div id="in-po-combo" class="relative">
              <input type="hidden" id="in-po-select" value="${Fmt.esc(preselectedPoId)}" />
              <div class="relative flex items-center">
                <span class="material-symbols-outlined text-text-secondary text-[18px] absolute left-3 pointer-events-none">search</span>
                <input id="in-po-search" type="text" autocomplete="off" spellcheck="false"
                  placeholder="${L('Ketik PO Internal, PO Buyer, Brand, atau Warna...', '输入内部PO、买家PO、品牌或颜色...')}"
                  class="w-full h-12 pl-9 pr-16 rounded-lg bg-bg-canvas border border-border-crisp text-xs font-mono font-semibold text-on-surface placeholder:font-sans placeholder:font-normal placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-container" />
                <button type="button" id="in-po-clear" title="${L('Hapus pilihan PO', '清除PO选择')}"
                  class="hidden absolute right-9 w-7 h-7 rounded-full hover:bg-border-crisp/60 text-text-secondary hover:text-on-surface flex items-center justify-center">
                  <span class="material-symbols-outlined text-[16px]">close</span>
                </button>
                <button type="button" id="in-po-toggle" title="${L('Buka/tutup daftar PO', '展开/收起PO列表')}"
                  class="absolute right-1.5 w-8 h-8 rounded-lg hover:bg-border-crisp/50 text-text-secondary flex items-center justify-center">
                  <span id="in-po-chevron" class="material-symbols-outlined text-[20px] transition-transform duration-150">expand_more</span>
                </button>
              </div>
              <div id="in-po-dropdown" class="hidden absolute left-0 right-0 top-[52px] z-40 bg-surface-white rounded-xl shadow-xl border border-border-crisp overflow-hidden">
                <div id="in-po-count" class="px-3 py-1.5 bg-bg-canvas border-b border-border-crisp text-[11px] text-text-secondary flex items-center justify-between gap-2"></div>
                <div id="in-po-list" class="max-h-72 overflow-y-auto divide-y divide-border-crisp/60"></div>
              </div>
            </div>
            <div id="in-po-progress" class="hidden rounded-lg bg-primary-fixed/50 border border-primary-fixed-dim p-3 text-xs flex flex-col gap-1"></div>
          </section>

          <!-- Lokasi Tujuan & Tanggal Masuk -->
          <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
            <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-inbound-green text-[18px]">location_on</span>
              ${L('Tanggal Masuk & Lokasi Tujuan', '入库日期与目标库位')}
            </h2>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Tanggal Masuk', '入库日期')} <span class="text-danger-red">*</span></label>
              <input id="in-tgl" type="date" required value="${Fmt.esc(Fmt.todayYmd())}"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-inbound-green" />
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Lokator Penyimpanan', '存放库位')} <span class="text-danger-red">*</span></label>
              <div class="flex gap-2">
                <select id="in-lokator" required class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-inbound-green">
                  ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === defLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
                </select>
                <button type="button" id="in-scan-btn" class="w-12 h-12 rounded-lg bg-primary-container text-white flex items-center justify-center shrink-0 active:scale-95">
                  <span class="material-symbols-outlined">qr_code_scanner</span>
                </button>
              </div>
            </div>
          </section>

          <!-- Identitas Barang -->
          <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3 relative">
            <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-inbound-green text-[18px]">inventory_2</span>
              ${L('Identitas Barang Jadi', '成品信息')}
            </h2>
            <div class="relative">
              <label class="text-xs font-semibold text-on-surface block mb-1">${T('nama_barang')} <span class="text-danger-red">*</span></label>
              <input id="in-nama" type="text" required autocomplete="off" placeholder="${L('Contoh: Kemeja Lengan Panjang', '例如：长袖衬衫')}"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              <div id="in-ac-list" class="hidden absolute left-0 right-0 top-[72px] z-30 bg-surface-white rounded-xl shadow-xl border border-border-crisp max-h-52 overflow-y-auto p-1"></div>
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${T('brand')} <span class="text-danger-red">*</span></label>
              <input id="in-brand" type="text" required placeholder="${L('Contoh: ZARA / Erigo', '例如：ZARA / Erigo')}"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${T('po_buyer')} <span class="text-danger-red">*</span></label>
                <input id="in-pob" type="text" required placeholder="PO-BYR-001"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-xs focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${T('po_internal')} <span class="text-danger-red">*</span></label>
                <input id="in-poi" type="text" required placeholder="INT-2026-01"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-xs focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${T('warna')} <span class="text-danger-red">*</span></label>
                <input id="in-warna" type="text" required placeholder="${L('Contoh: Navy', '例如：藏青色')}"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${T('size')} <span class="text-danger-red">*</span></label>
                <input id="in-size" type="text" required placeholder="S / M / L / XL"
                  class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
            </div>
          </section>

          <!-- Kuantitas & Catatan -->
          <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
            <h2 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-inbound-green text-[18px]">calculate</span>
              ${L('Kuantitas & Kemasan', '数量与包装')}
            </h2>
            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${T('qty_pcs')} <span class="text-danger-red">*</span></label>
                <input id="in-qty" type="number" min="1" inputmode="numeric" required placeholder="0"
                  class="w-full h-12 px-2.5 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${L('Kemasan (ktn)', '箱数 (箱)')} <span class="text-danger-red">*</span></label>
                <input id="in-ktn" type="number" min="0" inputmode="numeric" required value="0"
                  class="w-full h-12 px-2.5 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-inbound-green" />
              </div>
              <div>
                <label class="text-xs font-semibold text-on-surface block mb-1">${T('satuan')} <span class="text-danger-red">*</span></label>
                <select id="in-satuan" class="w-full h-12 px-2 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold focus:outline-none">
                  <option value="Pcs">Pcs</option>
                  <option value="Lusin">Lusin</option>
                  <option value="Set">Set</option>
                  <option value="Karton">Karton</option>
                </select>
              </div>
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${T('keterangan')}</label>
              <textarea id="in-ket" rows="2" placeholder="${L('Contoh: Masuk dari line jahit 2, kondisi baik', '例如：来自缝纫2线，状态良好')}"
                class="w-full p-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-inbound-green"></textarea>
            </div>
          </section>

          <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
            <div class="max-w-3xl mx-auto flex gap-2.5">
              <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">${T('cancel')}</button>
              <button type="submit" id="in-submit-btn" class="touch-btn w-2/3 rounded-xl bg-inbound-green hover:bg-inbound-badge-text text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[20px]">check_circle</span>
                ${L('SIMPAN BARANG MASUK', '保存入库记录')}
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    wrapMobileShell(L('Barang Masuk', '成品入库'), 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    document.getElementById('in-scan-btn').addEventListener('click', () => {
      Scanner.openQuickScanModal((code) => {
        document.getElementById('in-lokator').value = code;
      });
    });

    // Integrasi PO Internal: searchable combobox, auto-fill & pratinjau pengurangan qty PO
    const poCombo = document.getElementById('in-po-combo');
    const poSel = document.getElementById('in-po-select');
    const poSearch = document.getElementById('in-po-search');
    const poClear = document.getElementById('in-po-clear');
    const poToggle = document.getElementById('in-po-toggle');
    const poChevron = document.getElementById('in-po-chevron');
    const poDropdown = document.getElementById('in-po-dropdown');
    const poCountEl = document.getElementById('in-po-count');
    const poListEl = document.getElementById('in-po-list');
    const poProgBox = document.getElementById('in-po-progress');
    let selectedPoObj = null;
    let isPoDropdownOpen = false;
    let isShowingSelectedLabel = false;
    let currentPoHits = [];
    let activePoIdx = -1;

    const poIndex = openPos.map(p => {
      const sisa = Math.max(0, Number(p.Qty_Order || 0) - Number(p.Qty_Masuk || 0));
      const summary = `${p.PO_Internal} • ${p.PO_Buyer} • ${p.Brand}${p.Nama_Barang ? ' (' + p.Nama_Barang + ')' : ''} • ${p.Warna}/${p.Size}`;
      const searchText = [
        p.PO_Internal,
        p.PO_Buyer,
        p.Brand,
        p.Nama_Barang,
        p.Warna,
        p.Size,
        p.ID_PO
      ].filter(Boolean).join(' ').toLowerCase();
      return { po: p, sisa, summary, searchText };
    });

    const getPoSummaryById = (idPo) => {
      const found = poIndex.find(item => item.po.ID_PO === idPo);
      return found ? found.summary : '';
    };

    const syncPoClearBtn = () => {
      const hasVal = Boolean(poSearch.value.trim() || poSel.value);
      poClear.classList.toggle('hidden', !hasVal);
    };

    const updatePoProgressBox = () => {
      if (!selectedPoObj) {
        poProgBox.classList.add('hidden');
        poProgBox.innerHTML = '';
        return;
      }
      const ord = Number(selectedPoObj.Qty_Order || 0);
      const msk = Number(selectedPoObj.Qty_Masuk || 0);
      const sisa = Math.max(0, ord - msk);
      const inpQty = Math.max(0, Number(document.getElementById('in-qty').value || 0));
      const afterSisa = Math.max(0, sisa - inpQty);
      const overQty = inpQty > sisa ? (inpQty - sisa) : 0;

      poProgBox.classList.remove('hidden');
      poProgBox.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-on-primary-fixed">${Fmt.esc(selectedPoObj.PO_Internal)} • ${Fmt.esc(selectedPoObj.Brand)} (${Fmt.esc(selectedPoObj.Warna)}/${Fmt.esc(selectedPoObj.Size)})</span>
          <span class="px-2 py-0.5 rounded-full bg-white text-primary-container font-mono font-bold">${Fmt.esc(selectedPoObj.Status || 'OPEN')}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 pt-1 font-mono tabular-nums">
          <div><span class="text-text-secondary block text-[10px]">${L('Qty Order', '订单数量')}</span><b>${Fmt.num(ord)} pcs</b></div>
          <div><span class="text-text-secondary block text-[10px]">${L('Sudah Masuk', '已入库')}</span><b class="text-inbound-green">${Fmt.num(msk)} pcs</b></div>
          <div><span class="text-text-secondary block text-[10px]">${L('Sisa Belum Selesai', '未完成剩余')}</span><b class="text-outbound-orange">${Fmt.num(sisa)} pcs</b></div>
        </div>
        ${inpQty > 0 ? `
          <div class="pt-1 border-t border-primary-fixed-dim text-[11px] font-semibold ${overQty > 0 ? 'text-sto-amber' : 'text-inbound-badge-text'}">
            ${overQty > 0
              ? L(`Perhatian: Qty masuk melebihi sisa order (+${Fmt.num(overQty)} pcs). Sisa PO akan menjadi 0 pcs.`, `注意：入库数量超出剩余订单 (+${Fmt.num(overQty)} 件)。PO 剩余将变为 0 件。`)
              : L(`Setelah simpan, sisa PO belum selesai: ${Fmt.num(afterSisa)} pcs`, `保存后，PO 剩余未完成：${Fmt.num(afterSisa)} 件`)}
          </div>
        ` : ''}
      `;
    };

    const applySelectedPo = (idPo, fillQtyIfEmpty) => {
      poSel.value = idPo || '';
      selectedPoObj = openPos.find(p => p.ID_PO === idPo) || null;
      if (selectedPoObj) {
        poSearch.value = getPoSummaryById(selectedPoObj.ID_PO);
        isShowingSelectedLabel = true;
        if (selectedPoObj.Nama_Barang) document.getElementById('in-nama').value = selectedPoObj.Nama_Barang;
        document.getElementById('in-brand').value = selectedPoObj.Brand || '';
        document.getElementById('in-pob').value = selectedPoObj.PO_Buyer || '';
        document.getElementById('in-poi').value = selectedPoObj.PO_Internal || '';
        document.getElementById('in-warna').value = selectedPoObj.Warna || '';
        document.getElementById('in-size').value = selectedPoObj.Size || '';
        document.getElementById('in-satuan').value = selectedPoObj.Satuan || 'Pcs';
        const sisa = Math.max(0, Number(selectedPoObj.Qty_Order || 0) - Number(selectedPoObj.Qty_Masuk || 0));
        if (fillQtyIfEmpty && !document.getElementById('in-qty').value && sisa > 0) {
          document.getElementById('in-qty').value = sisa;
        }
      } else {
        isShowingSelectedLabel = false;
      }
      syncPoClearBtn();
      updatePoProgressBox();
    };

    const MAX_PO_RENDER = 60;

    const highlightActivePoRow = () => {
      const rows = poListEl.querySelectorAll('[data-po-idx]');
      rows.forEach((row) => {
        const idx = Number(row.getAttribute('data-po-idx'));
        const isSel = currentPoHits[idx] && selectedPoObj && currentPoHits[idx].po.ID_PO === selectedPoObj.ID_PO;
        const isAct = idx === activePoIdx;
        row.classList.toggle('bg-surface-container-low', isAct && !isSel);
        row.classList.toggle('ring-1', isAct);
        row.classList.toggle('ring-inset', isAct);
        row.classList.toggle('ring-primary-container/40', isAct);
        if (isAct) row.scrollIntoView({ block: 'nearest' });
      });
    };

    const renderPoList = (rawQuery) => {
      const tokens = String(rawQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matched = tokens.length
        ? poIndex.filter(item => tokens.every(tok => item.searchText.includes(tok)))
        : poIndex;

      currentPoHits = matched.slice(0, MAX_PO_RENDER);
      activePoIdx = tokens.length && currentPoHits.length ? 0 : -1;

      const clearTag = selectedPoObj
        ? `<button type="button" id="in-po-detach" class="text-danger-red hover:underline font-semibold shrink-0">${L('Lepas PO', '取消关联')}</button>`
        : `<span class="text-[10px] text-text-secondary/80 shrink-0">${L('Bisa ketik PO + warna', '可输入PO+颜色')}</span>`;

      if (!openPos.length) {
        poCountEl.innerHTML = `<span>${L('Belum ada PO Internal aktif', '暂无活跃内部PO')}</span>`;
        poListEl.innerHTML = `<div class="px-3 py-5 text-center text-xs text-text-secondary">${L('Tambahkan PO Internal terlebih dahulu atau isi form secara manual.', '请先添加内部PO或手动填写表单。')}</div>`;
        return;
      }

      if (!matched.length) {
        poCountEl.innerHTML = `<span>${L('0 hasil ditemukan', '未找到匹配项')}</span>${clearTag}`;
        poListEl.innerHTML = `<div class="px-3 py-5 text-center text-xs text-text-secondary">${L('Tidak ada PO yang cocok. Coba kata kunci lain (PO Internal, PO Buyer, Brand, atau Warna).', '没有匹配的PO。请尝试其他关键词（内部PO、买家PO、品牌或颜色）。')}</div>`;
      } else {
        const countLabel = matched.length > MAX_PO_RENDER
          ? L(`Menampilkan ${MAX_PO_RENDER} dari ${matched.length} PO — ketik lebih spesifik`, `显示 ${MAX_PO_RENDER}/${matched.length} 条PO — 请输入更具体关键词`)
          : L(`Menampilkan ${matched.length} dari ${openPos.length} Order Aktif`, `显示 ${matched.length}/${openPos.length} 个活跃订单`);
        poCountEl.innerHTML = `<span class="truncate">${countLabel}</span>${clearTag}`;

        poListEl.innerHTML = currentPoHits.map((item, idx) => {
          const p = item.po;
          const isSel = selectedPoObj && selectedPoObj.ID_PO === p.ID_PO;
          const isAct = idx === activePoIdx;
          return `
            <button type="button" data-po-idx="${idx}"
              class="w-full text-left px-3 py-2.5 transition-colors flex flex-col gap-1 ${isSel ? 'bg-primary-fixed/60' : isAct ? 'bg-surface-container-low ring-1 ring-inset ring-primary-container/40' : 'hover:bg-surface-container-low'}">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  ${isSel ? '<span class="material-symbols-outlined text-primary-container text-[15px] shrink-0">check_circle</span>' : ''}
                  <span class="font-mono text-xs font-bold text-on-surface truncate">${Fmt.esc(p.PO_Internal)}</span>
                  <span class="text-text-secondary text-[11px]">•</span>
                  <span class="font-mono text-[11px] font-semibold text-primary-container truncate">${Fmt.esc(p.PO_Buyer)}</span>
                </div>
                <span class="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${item.sisa > 0 ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-inbound-badge-bg text-inbound-badge-text'}">
                  ${L('Sisa', '剩余')}: ${Fmt.num(item.sisa)} pcs
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-text-secondary">
                <span class="font-semibold text-on-surface/85 truncate">${Fmt.esc(p.Brand)}${p.Nama_Barang ? ' (' + Fmt.esc(p.Nama_Barang) + ')' : ''}</span>
                <span class="inline-flex items-center px-1.5 py-0.5 rounded bg-bg-canvas border border-border-crisp font-semibold text-on-surface text-[11px]">
                  ${Fmt.esc([p.Warna, p.Size].filter(Boolean).join(' / ') || '-')}
                </span>
              </div>
            </button>
          `;
        }).join('');
      }

      const detachBtn = document.getElementById('in-po-detach');
      if (detachBtn) {
        detachBtn.addEventListener('click', () => {
          poSearch.value = '';
          applySelectedPo('', false);
          closePoDropdown(false);
        });
      }

      poListEl.querySelectorAll('[data-po-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = currentPoHits[Number(btn.getAttribute('data-po-idx'))];
          if (!picked) return;
          applySelectedPo(picked.po.ID_PO, false);
          closePoDropdown(false);
        });
      });
    };

    const openPoDropdown = (showAll) => {
      isPoDropdownOpen = true;
      poDropdown.classList.remove('hidden');
      poChevron.classList.add('rotate-180');
      renderPoList(showAll ? '' : poSearch.value);
    };

    const closePoDropdown = (restoreLabel) => {
      isPoDropdownOpen = false;
      poDropdown.classList.add('hidden');
      poChevron.classList.remove('rotate-180');
      if (restoreLabel) {
        if (selectedPoObj) {
          poSearch.value = getPoSummaryById(selectedPoObj.ID_PO);
          isShowingSelectedLabel = true;
        } else {
          poSearch.value = '';
          isShowingSelectedLabel = false;
        }
        syncPoClearBtn();
      }
    };

    poSearch.addEventListener('focus', () => {
      if (isShowingSelectedLabel) {
        poSearch.select();
        openPoDropdown(true);
      } else {
        openPoDropdown(false);
      }
    });

    poSearch.addEventListener('click', () => {
      if (!isPoDropdownOpen) {
        openPoDropdown(isShowingSelectedLabel);
      }
    });

    poSearch.addEventListener('input', () => {
      isShowingSelectedLabel = false;
      if (!poSearch.value.trim()) {
        applySelectedPo('', false);
      } else {
        syncPoClearBtn();
      }
      openPoDropdown(false);
    });

    poSearch.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        if (!isPoDropdownOpen) {
          openPoDropdown(isShowingSelectedLabel);
        } else if (currentPoHits.length) {
          activePoIdx = (activePoIdx + 1) % currentPoHits.length;
          highlightActivePoRow();
        }
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (isPoDropdownOpen && currentPoHits.length) {
          activePoIdx = activePoIdx <= 0 ? currentPoHits.length - 1 : activePoIdx - 1;
          highlightActivePoRow();
        }
      } else if (ev.key === 'Enter') {
        if (isPoDropdownOpen) {
          ev.preventDefault();
          const targetIdx = activePoIdx >= 0 ? activePoIdx : 0;
          if (currentPoHits[targetIdx]) {
            applySelectedPo(currentPoHits[targetIdx].po.ID_PO, false);
            closePoDropdown(false);
          }
        }
      } else if (ev.key === 'Escape') {
        if (isPoDropdownOpen) {
          ev.preventDefault();
          closePoDropdown(true);
        }
      }
    });

    poToggle.addEventListener('click', () => {
      if (isPoDropdownOpen) {
        closePoDropdown(true);
      } else {
        poSearch.focus();
        openPoDropdown(isShowingSelectedLabel);
      }
    });

    poClear.addEventListener('click', () => {
      poSearch.value = '';
      applySelectedPo('', false);
      openPoDropdown(true);
      poSearch.focus();
    });

    const onOutsidePoClick = (ev) => {
      if (!document.body.contains(poCombo)) {
        document.removeEventListener('click', onOutsidePoClick);
        return;
      }
      if (isPoDropdownOpen && !poCombo.contains(ev.target)) {
        closePoDropdown(true);
      }
    };
    document.addEventListener('click', onOutsidePoClick);

    document.getElementById('in-qty').addEventListener('input', updatePoProgressBox);
    if (preselectedPoId) applySelectedPo(preselectedPoId, true);
    else syncPoClearBtn();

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
        ID_PO: poSel ? poSel.value : '',
        Tanggal_Masuk: document.getElementById('in-tgl').value || Fmt.todayYmd(),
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
    let buyers = Store.getActiveBuyers();
    const isMgr = Store.isManagerOrOwner();
    let selLoc = params.lokator || (locs[0] && locs[0].Kode_Lokator) || 'A1';
    let selIdStok = params.idStok || '';

    const renderBuyerOptions = (selectedName) => {
      buyers = Store.getActiveBuyers();
      const manualOpt = `<option value="__MANUAL__">${L('+ Ketik Nama Buyer Manual...', '+ 手动输入买家名称...')}</option>`;
      if (!buyers.length) {
        return `<option value="">-- ${L('Belum ada Master Buyer', '暂无买家主数据')} --</option>` + manualOpt;
      }
      return `<option value="">-- ${L('Pilih Buyer dari Master Data', '从主数据选择买家')} --</option>` +
        buyers.map(b => `<option value="${Fmt.esc(b.Nama_Buyer)}" ${b.Nama_Buyer === selectedName ? 'selected' : ''}>${Fmt.esc(b.Nama_Buyer)}</option>`).join('') +
        manualOpt;
    };

    const html = `
      <div class="flex flex-col gap-4 pb-24">
        <div class="flex items-center justify-between bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-danger-badge-bg text-outbound-orange text-xs font-bold">
            <span class="w-2 h-2 rounded-full bg-outbound-orange"></span>
            ${L('KELUAR KE BUYER', '出库给买家')}
          </span>
          <span class="text-xs text-text-secondary">${L('Validasi Anti-Minus', '防负库存校验')}</span>
        </div>

        <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-2">
          <label class="text-xs font-bold text-on-surface">${L('1. Pilih Lokator Asal *', '1. 选择源库位 *')}</label>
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
          <label class="text-xs font-bold text-on-surface">${L('2. Pilih Barang di Lokator', '2. 选择库位内货品')}</label>
          <div id="out-items-list" class="flex flex-col gap-2"></div>
        </section>

        <form id="form-keluar" class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <label class="text-xs font-bold text-on-surface">${L('3. Tanggal Keluar, Buyer & Jumlah', '3. 出库日期、买家与数量')}</label>
          <div id="out-selected-summary" class="rounded-lg bg-bg-canvas p-3 text-xs text-text-secondary">${L('Pilih barang di atas terlebih dahulu.', '请先在上方选择货品。')}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Tanggal Keluar', '出库日期')} <span class="text-danger-red">*</span></label>
              <input id="out-tgl" type="date" required value="${Fmt.esc(Fmt.todayYmd())}"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Buyer Tujuan', '目标买家')} <span class="text-danger-red">*</span></label>
              <div class="flex gap-1.5">
                <select id="out-buyer" class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-outbound-orange">
                  ${renderBuyerOptions('')}
                </select>
                ${isMgr ? `
                  <button type="button" id="out-add-buyer-btn" title="${L('Tambah Master Buyer', '新增买家主数据')}"
                    class="h-12 px-3 rounded-lg bg-primary-fixed text-primary-container text-xs font-bold shrink-0 flex items-center gap-1">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    ${T('buyer')}
                  </button>
                ` : ''}
              </div>
              <input id="out-buyer-manual" type="text" placeholder="${L('Ketik nama buyer (jika belum ada di Master)...', '输入买家名称（若主数据中尚未添加）...')}"
                class="${buyers.length ? 'hidden' : ''} mt-2 w-full h-11 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Qty Keluar (pcs)', '出库数量 (件)')} <span class="text-danger-red">*</span></label>
              <input id="out-qty" type="number" min="1" inputmode="numeric" required placeholder="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
              <p id="out-max-pcs" class="text-[11px] text-text-secondary mt-1">${L('Maks', '最大')}: -</p>
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Kemasan (karton)', '包装 (箱)')} <span class="text-danger-red">*</span></label>
              <input id="out-ktn" type="number" min="0" inputmode="numeric" required value="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
              <p id="out-max-ktn" class="text-[11px] text-text-secondary mt-1">${L('Maks', '最大')}: -</p>
            </div>
          </div>
          <div id="out-err" class="hidden rounded-lg bg-danger-badge-bg text-danger-badge-text text-xs font-semibold px-3 py-2"></div>
          <div>
            <label class="text-xs font-semibold text-on-surface block mb-1">${L('Keterangan / Surat Jalan', '备注 / 送货单号')} <span class="text-danger-red">*</span></label>
            <textarea id="out-ket" rows="2" required placeholder="${L('Contoh: Surat Jalan #SJ-104, Kontainer 1', '例如：送货单 #SJ-104，1号柜')}"
              class="w-full p-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-outbound-orange"></textarea>
          </div>

          <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
            <div class="max-w-3xl mx-auto flex gap-2.5">
              <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">${T('cancel')}</button>
              <button type="submit" id="out-submit-btn" class="touch-btn w-2/3 rounded-xl bg-outbound-orange hover:bg-danger-red text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[20px]">output</span>
                ${L('KONFIRMASI KELUAR', '确认出库')}
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    wrapMobileShell(L('Barang Keluar', '成品出库'), 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    let activeItem = null;
    const renderItems = (lok) => {
      selLoc = lok;
      const items = Store.getStockByLocator(lok);
      const listEl = document.getElementById('out-items-list');
      if (!items.length) {
        activeItem = null;
        listEl.innerHTML = `<div class="p-4 rounded-xl bg-bg-canvas text-center text-xs text-text-secondary">${L('Tidak ada stok tersedia di lokator', '库位暂无可用库存')} ${Fmt.esc(lok)}.</div>`;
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
              ${Fmt.num(it.Qty_Pcs)} pcs / ${Fmt.num(it.Kemasan_Karton)} ${L('ktn', '箱')}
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
        sumEl.innerHTML = L('Pilih lokator yang memiliki stok.', '请选择有库存的库位。');
        maxPcs.textContent = L('Maks', '最大') + ': 0 pcs';
        maxKtn.textContent = L('Maks', '最大') + ': 0 ' + L('ktn', '箱');
        return;
      }
      sumEl.innerHTML = `
        <div class="font-bold text-on-surface">${Fmt.esc(activeItem.Nama_Barang)} — ${Fmt.esc(activeItem.Brand)}</div>
        <div class="font-mono mt-0.5">${T('po_buyer')}: ${Fmt.esc(activeItem.PO_Buyer)} | ${T('po_internal')}: ${Fmt.esc(activeItem.PO_Internal)}</div>
        <div class="mt-0.5">${T('warna')}: ${Fmt.esc(activeItem.Warna)} | ${T('size')}: ${Fmt.esc(activeItem.Size)} | ${T('satuan')}: ${Fmt.esc(activeItem.Satuan)}</div>
      `;
      maxPcs.textContent = L('Maks', '最大') + ': ' + Fmt.num(activeItem.Qty_Pcs) + ' pcs';
      maxKtn.textContent = L('Maks', '最大') + ': ' + Fmt.num(activeItem.Kemasan_Karton) + ' ' + L('ktn', '箱');
    };

    renderItems(selLoc);

    document.getElementById('out-buyer').addEventListener('change', (e) => {
      const man = document.getElementById('out-buyer-manual');
      if (!man) return;
      if (e.target.value === '__MANUAL__') {
        man.classList.remove('hidden');
        man.focus();
      } else if (buyers.length) {
        man.classList.add('hidden');
        man.value = '';
      }
    });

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

    const addBuyerBtn = document.getElementById('out-add-buyer-btn');
    if (addBuyerBtn) {
      addBuyerBtn.addEventListener('click', () => {
        Modal.open(`
          <div class="p-4 border-b border-border-crisp flex items-center justify-between">
            <h3 class="font-bold text-base">${L('Tambah Master Buyer', '新增买家主数据')}</h3>
            <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <form id="quick-buyer-form" class="p-4 flex flex-col gap-3">
            <div><label class="text-xs font-semibold block mb-1">${L('Nama Buyer *', '买家名称 *')}</label><input id="qb-nama" required placeholder="${L('Contoh: PT Saudigo / Buyer Japan', '例如：PT Saudigo / Buyer Japan')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">${L('Kontak / PIC', '联系方式 / 联系人')}</label><input id="qb-kontak" placeholder="${L('Opsional', '选填')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">${L('Alamat / Catatan', '地址 / 备注')}</label><input id="qb-alamat" placeholder="${L('Opsional', '选填')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <button type="submit" id="qb-submit" class="h-11 rounded-xl bg-primary-container text-white font-bold text-sm">${L('Simpan Buyer', '保存买家')}</button>
          </form>
        `);
        document.getElementById('quick-buyer-form').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const btn = document.getElementById('qb-submit');
          btn.disabled = true;
          const nama = document.getElementById('qb-nama').value.trim();
          const res = await Api.call('buyer.save', {
            Nama_Buyer: nama,
            Kontak: document.getElementById('qb-kontak').value.trim(),
            Alamat_Keterangan: document.getElementById('qb-alamat').value.trim()
          });
          if (res.success) {
            Store.patchAfterWrite({ buyers: res.data });
            const sel = document.getElementById('out-buyer');
            const man = document.getElementById('out-buyer-manual');
            if (sel) sel.innerHTML = renderBuyerOptions(nama);
            if (man) { man.classList.add('hidden'); man.value = ''; }
            Toast.show(res.message, 'success');
            Modal.close();
          } else {
            Toast.show(res.message || L('Gagal menyimpan buyer.', '保存买家失败。'), 'error');
            btn.disabled = false;
          }
        });
      });
    }

    document.getElementById('form-keluar').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('out-err');
      errEl.classList.add('hidden');
      if (!activeItem) {
        errEl.textContent = L('Pilih barang yang akan dikeluarkan.', '请选择要出库的货品。');
        errEl.classList.remove('hidden');
        return;
      }
      const tglKeluar = document.getElementById('out-tgl').value || Fmt.todayYmd();
      const buyerSel = document.getElementById('out-buyer').value.trim();
      const buyerMan = document.getElementById('out-buyer-manual').value.trim();
      const buyer = (buyerSel && buyerSel !== '__MANUAL__') ? buyerSel : buyerMan;
      const qty = Number(document.getElementById('out-qty').value);
      const ktn = Number(document.getElementById('out-ktn').value || 0);
      const ket = document.getElementById('out-ket').value.trim();

      if (!buyer) {
        errEl.textContent = L('Buyer tujuan wajib dipilih atau diisi.', '必须选择或填写目标买家。');
        errEl.classList.remove('hidden');
        return;
      }
      if (!(qty > 0) || qty > Number(activeItem.Qty_Pcs)) {
        errEl.textContent = L(`Qty keluar tidak valid atau melebihi stok tersedia (${activeItem.Qty_Pcs} pcs).`, `出库数量无效或超过可用库存 (${activeItem.Qty_Pcs} pcs)。`);
        errEl.classList.remove('hidden');
        return;
      }
      if (ktn > Number(activeItem.Kemasan_Karton)) {
        errEl.textContent = L(`Kemasan keluar melebihi stok tersedia (${activeItem.Kemasan_Karton} karton).`, `出库箱数超过可用库存 (${activeItem.Kemasan_Karton} 箱)。`);
        errEl.classList.remove('hidden');
        return;
      }
      if (!ket) {
        errEl.textContent = L('Keterangan / Surat Jalan wajib diisi.', '备注 / 送货单号必填。');
        errEl.classList.remove('hidden');
        return;
      }

      const btn = document.getElementById('out-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span> ${L('Memproses...', '处理中...')}`;

      const res = await Api.call('trx.keluar', {
        ID_Stok: activeItem.ID_Stok,
        Tanggal_Keluar: tglKeluar,
        Buyer: buyer,
        Qty_Pcs: qty,
        Kemasan_Karton: ktn,
        Keterangan: ket
      });
      if (res.success) {
        Store.patchAfterWrite(res.data);
        Toast.show(res.message, 'success');
        App.go('scan', { lokator: selLoc });
      } else {
        errEl.textContent = res.message || L('Gagal mencatat pengeluaran.', '记录出库失败。');
        errEl.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">output</span> ${L('KONFIRMASI KELUAR', '确认出库')}`;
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
          <span class="text-xs font-bold text-secondary">${L('PINDAH LOKASI', '库位转移')}</span>
        </div>

        <section class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div>
            <label class="text-xs font-bold text-on-surface block mb-1">${L('1. Lokator Asal *', '1. 源库位 *')}</label>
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
            <label class="text-xs font-bold text-on-surface block mb-1.5">${L('2. Pilih Barang yang Dipindah', '2. 选择要转移的货品')}</label>
            <div id="mv-items-list" class="flex flex-col gap-2"></div>
          </div>
        </section>

        <form id="form-pindah" class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <label class="text-xs font-bold text-on-surface">${L('3. Jumlah & Lokator Tujuan', '3. 数量与目标库位')}</label>
            <button type="button" id="mv-fill-all" class="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold">
              ${L('Pindah Semua', '全部转移')}
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Qty Pindah (pcs) *', '转移数量 (件) *')}</label>
              <input id="mv-qty" type="number" min="1" inputmode="numeric" required placeholder="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
            <div>
              <label class="text-xs font-semibold text-on-surface block mb-1">${L('Kemasan (karton) *', '包装 (箱) *')}</label>
              <input id="mv-ktn" type="number" min="0" inputmode="numeric" required value="0"
                class="w-full h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
          </div>

          <div>
            <label class="text-xs font-bold text-on-surface block mb-1">${L('Lokator Tujuan *', '目标库位 *')}</label>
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
            <label class="text-xs font-semibold text-on-surface block mb-1">${L('Keterangan Mutasi', '移位备注')}</label>
            <input id="mv-ket" type="text" placeholder="${L('Contoh: Konsolidasi rak ekspor', '例如：合并出口货架')}"
              class="w-full h-11 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm" />
          </div>

          <div id="mv-preview" class="rounded-lg bg-bg-canvas border border-secondary-fixed-dim p-3 text-xs font-semibold text-on-surface"></div>

          <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
            <div class="max-w-3xl mx-auto flex gap-2.5">
              <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">${T('cancel')}</button>
              <button type="submit" id="mv-submit-btn" class="touch-btn w-2/3 rounded-xl bg-secondary hover:bg-primary-container text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[20px]">swap_horiz</span>
                ${L('PROSES PINDAH LOKASI', '确认库位转移')}
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    wrapMobileShell(L('Pindah Lokasi', '库位转移'), 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

    let activeItem = null;
    const updatePreview = () => {
      document.getElementById('mv-badge-asal').textContent = asalLoc;
      document.getElementById('mv-badge-tujuan').textContent = tujuanLoc;
      const prevEl = document.getElementById('mv-preview');
      if (!activeItem) {
        prevEl.textContent = L('Pilih barang asal untuk melihat pratinjau saldo.', '请选择要转移的货品以预览库存变化。');
        return;
      }
      const q = Number(document.getElementById('mv-qty').value || 0);
      const k = Number(document.getElementById('mv-ktn').value || 0);
      const sisaPcs = Math.max(0, Number(activeItem.Qty_Pcs) - q);
      const sisaKtn = Math.max(0, Number(activeItem.Kemasan_Karton) - k);
      prevEl.innerHTML = `${Fmt.esc(asalLoc)} ${L('tersisa', '剩余')}: <span class="font-mono">${Fmt.num(sisaPcs)} pcs (${Fmt.num(sisaKtn)} ${L('ktn', '箱')})</span> &nbsp;•&nbsp; ${Fmt.esc(tujuanLoc)} ${L('bertambah', '增加')}: <span class="font-mono text-secondary">+${Fmt.num(q)} pcs (+${Fmt.num(k)} ${L('ktn', '箱')})</span>`;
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
              ${L('STOK OPNAME (STO)', '库存盘点 (STO)')}
            </span>
            <span id="sto-progress-pill" class="px-2.5 py-1 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-bold">0 ${L('Item', '项')}</span>
          </div>
          <div class="flex gap-2">
            <select id="sto-lokator" class="flex-1 h-12 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm font-bold">
              ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === selLoc ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
            </select>
            <button type="button" id="sto-scan-btn" class="h-12 px-4 rounded-lg bg-primary-container text-white text-sm font-bold flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[20px]">qr_code_scanner</span>
              ${T('nav_scan')}
            </button>
          </div>
        </section>

        <div id="sto-cards" class="flex flex-col gap-3"></div>

        <button type="button" id="sto-add-found"
          class="touch-btn w-full rounded-xl border-2 border-dashed border-sto-amber bg-sto-badge-bg/40 text-sto-badge-text text-sm font-bold flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]">add_circle</span>
          ${L('+ TAMBAH ITEM TEMUAN DI LOKATOR INI', '+ 添加此库位盘盈货品')}
        </button>
      </div>

      <div class="fixed bottom-0 left-0 right-0 z-30 bg-surface-white/95 backdrop-blur-md border-t border-border-crisp px-4 py-3 pb-safe">
        <div class="max-w-3xl mx-auto flex gap-2.5">
          <button type="button" data-go="beranda" class="touch-btn w-1/3 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary bg-white">${T('cancel')}</button>
          <button type="button" id="sto-submit-btn" class="touch-btn w-2/3 rounded-xl bg-sto-amber hover:bg-amber-700 text-white text-sm font-bold shadow-sm flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[20px]">send</span>
            ${L('KIRIM UNTUK APPROVAL MANAGER', '提交经理审批')}
          </button>
        </div>
      </div>
    `;

    wrapMobileShell(L('Stok Opname (STO)', '库存盘点 (STO)'), 'beranda', html, { showBack: true, backTo: 'beranda', hideBottomNav: true });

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
      pill.textContent = `${rowsState.length} ${L('Item', '项')} • ${selisihCount} ${L('Selisih', '项差异')}`;

      if (!rowsState.length) {
        box.innerHTML = `<div class="bg-surface-white rounded-xl p-6 text-center text-xs text-text-secondary border border-border-crisp">${T('lokator')} ${Fmt.esc(selLoc)} ${L('kosong di sistem. Tekan tombol di bawah jika menemukan barang fisik.', '系统内无库存，如发现实物请点击下方按钮添加。')}</div>`;
        return;
      }

      box.innerHTML = rowsState.map((r, idx) => {
        const diff = Number(r.Qty_Fisik_Pcs) - Number(r.Qty_Sistem_Pcs);
        const badge = diff === 0
          ? `<span class="px-2.5 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">${L('Cocok (0)', '一致 (0)')}</span>`
          : `<span class="px-2.5 py-0.5 rounded-full bg-danger-badge-bg text-danger-badge-text text-xs font-bold">${L('Selisih', '差异')}: ${diff > 0 ? '+' : ''}${diff} pcs</span>`;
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
                <span class="text-[11px] font-semibold text-text-secondary">${L('Sistem', '系统库存')}</span>
                <span class="font-mono text-sm font-bold tabular-nums">${Fmt.num(r.Qty_Sistem_Pcs)} pcs</span>
                <span class="text-xs text-text-secondary tabular-nums">${Fmt.num(r.Karton_Sistem)} ${L('ktn', '箱')}</span>
              </div>
              <div class="col-span-7 grid grid-cols-2 gap-2">
                <div>
                  <label class="text-[11px] font-semibold text-text-secondary block mb-1">${L('Fisik (pcs)', '实盘 (件)')}</label>
                  <input data-sto-pcs="${idx}" type="number" min="0" inputmode="numeric" value="${r.Qty_Fisik_Pcs}"
                    class="w-full h-12 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-base font-bold text-center tabular-nums" />
                </div>
                <div>
                  <label class="text-[11px] font-semibold text-text-secondary block mb-1">${L('Fisik (ktn)', '实盘 (箱)')}</label>
                  <input data-sto-ktn="${idx}" type="number" min="0" inputmode="numeric" value="${r.Karton_Fisik}"
                    class="w-full h-12 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-base font-bold text-center tabular-nums" />
                </div>
              </div>
            </div>
            <input data-sto-ket="${idx}" type="text" value="${Fmt.esc(r.Keterangan)}" placeholder="${L('Keterangan selisih (opsional)...', '差异说明（选填）...')}"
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
            ? `<span class="px-2.5 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">${L('Cocok (0)', '一致 (0)')}</span>`
            : `<span class="px-2.5 py-0.5 rounded-full bg-danger-badge-bg text-danger-badge-text text-xs font-bold">${L('Selisih', '差异')}: ${diff > 0 ? '+' : ''}${diff} pcs</span>`;
          const sCount = rowsState.filter(r => r.Qty_Fisik_Pcs !== r.Qty_Sistem_Pcs || r.Karton_Fisik !== r.Karton_Sistem).length;
          pill.textContent = `${rowsState.length} ${L('Item', '项')} • ${sCount} ${L('Selisih', '项差异')}`;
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
      if (!rowsState.length) return Toast.show(L('Belum ada item untuk dikirim.', '暂无可提交的盘点项目。'), 'warning');
      const btn = document.getElementById('sto-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span> ${L('Mengirim...', '提交中...')}`;

      const res = await Api.call('sto.submit', { Lokator: selLoc, items: rowsState });
      if (res.success) {
        Store.patchAfterWrite(res.data);
        Toast.show(res.message, 'success');
        App.go('beranda');
      } else {
        Toast.show(res.message || L('Gagal mengirim STO.', '提交盘点失败。'), 'error');
        btn.disabled = false;
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">send</span> ${L('KIRIM UNTUK APPROVAL MANAGER', '提交经理审批')}`;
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
