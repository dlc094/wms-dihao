/**
 * ============================================================================
 * VIEWS DESKTOP & ANALYTICS (Pages 8–12 — Industrial Precision Stitch UI)
 * ============================================================================
 */
window.ViewsDesktop = (function () {
  const L = (id, zh) => (window.I18n ? I18n.l(id, zh) : id);
  const T = (k) => (window.I18n ? I18n.t(k) : k);

  let _activeRefreshFn = null;
  function refreshActiveView() {
    if (typeof _activeRefreshFn === 'function') _activeRefreshFn();
  }

  const _laporanState = { tab: 'stok', page: 1 };
  const _laporanFilters = { q: '', lokator: '', brand: '', poBuyer: '', poInternal: '', warna: '', size: '', jenis: '', from: '', to: '' };
  const _keluarState = { page: 1 };
  const _keluarFilters = { q: '', buyer: '', lokator: '', brand: '', poBuyer: '', poInternal: '', from: '', to: '' };
  const _kartuState = { lokator: '', locSearch: '', onlyActiveLocs: false, q: '', from: '', to: '', newestFirst: false, fullLogs: null };
  const _perbaikanState = { tab: 'stok', search: '', filterLok: '' };
  const _poState = { q: '', brand: '', poInternal: '', status: '' };

  function wrapDesktopShell(activeRoute, pageTitle, contentHtml) {
    _activeRefreshFn = null;
    // Jika di layar HP (< 1024px) atau Admin Gudang mengakses Laporan/Riwayat, pakai Mobile Shell responsif
    if (window.innerWidth < 1024 || !Store.isManagerOrOwner()) {
      const mobileActive = activeRoute === 'riwayat' ? 'riwayat' : activeRoute === 'laporan' ? 'laporan' : 'beranda';
      ViewsMobile.wrapMobileShell(pageTitle, mobileActive, contentHtml, {
        showBack: activeRoute !== 'laporan' && activeRoute !== 'riwayat',
        backTo: 'beranda'
      });
      return;
    }

    const u = Store.state.user || { nama: 'Owner', role: 'OWNER' };
    const pendingSto = Store.getPendingStoCount();
    const isOwn = Store.isOwner();
    const isMgr = Store.isManagerOrOwner();

    const navBtn = (route, icon, label, badge) => {
      const act = activeRoute === route;
      return `<button type="button" data-go="${route}"
        class="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${act ? 'bg-primary-container text-white shadow-sm' : 'text-slate-300 hover:bg-white/10 hover:text-white'}">
        <span class="flex items-center gap-2.5 min-w-0">
          <span class="material-symbols-outlined text-[20px]">${icon}</span>
          <span class="truncate">${label}</span>
        </span>
        ${badge ? `<span class="px-2 py-0.5 rounded-full bg-sto-amber text-white text-[11px] font-bold">${badge}</span>` : ''}
      </button>`;
    };

    const app = document.getElementById('app');
    app.innerHTML = `
      <aside class="fixed left-0 top-0 h-full w-[248px] bg-sidebar-dark text-white z-40 flex flex-col justify-between py-5 px-3.5 overflow-y-auto">
        <div class="flex flex-col gap-4">
          <div class="flex items-center gap-3 px-1 pb-4 border-b border-white/10">
            <div class="w-[52px] h-[52px] rounded-xl bg-white p-1 shadow-md ring-1 ring-white/20 flex items-center justify-center shrink-0">
              ${ViewsMobile.logoSvg('w-full h-full')}
            </div>
            <div class="min-w-0 flex flex-col justify-center">
              <div class="font-extrabold text-[17px] tracking-wider text-white uppercase leading-none">${T('app_name')}</div>
              <div class="text-[10.5px] font-medium text-slate-300/90 leading-[1.3] mt-1 text-balance">${T('app_sub')}</div>
            </div>
          </div>

          <nav class="flex flex-col gap-1">
            ${navBtn('dashboard', 'dashboard', T('nav_dashboard'))}
            ${navBtn('scan', 'qr_code_scanner', T('nav_scan_full'))}
            ${navBtn('beranda', 'smartphone', T('nav_mobile_mode'))}
            ${navBtn('approval-sto', 'fact_check', T('nav_approval_sto'), pendingSto > 0 ? pendingSto : '')}
            ${navBtn('perbaikan-data', 'edit_square', T('nav_perbaikan'))}
            ${navBtn('laporan', 'assignment', T('nav_laporan_short'))}
            ${navBtn('laporan-keluar', 'local_shipping', T('nav_laporan_keluar'))}
            ${navBtn('kartu-stok', 'article', T('nav_kartu_stok'))}
            ${navBtn('po-internal', 'receipt_long', T('nav_po_internal'))}
            ${isMgr ? `<div class="pt-2 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">${L('Master Data', '主数据管理')}</div>` : ''}
            ${isMgr ? navBtn('master-lokator', 'qr_code_2', T('nav_master_lokator')) : ''}
            ${isMgr ? navBtn('master-buyer', 'storefront', T('nav_master_buyer')) : ''}
            ${isOwn ? navBtn('manajemen-user', 'manage_accounts', T('nav_manajemen_user')) : ''}
          </nav>
        </div>

        <div class="pt-4 border-t border-white/10 flex flex-col gap-1">
          ${window.I18n ? I18n.renderSwitcher('sidebar') : ''}
          <button type="button" id="desk-sync" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white">
            <span class="material-symbols-outlined text-[18px]">sync</span>
            <span>${T('sync_data')}</span>
          </button>
          <button type="button" id="desk-logout" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-red-400 hover:bg-red-500/15">
            <span class="material-symbols-outlined text-[20px]">logout</span>
            <span>${T('logout')}</span>
          </button>
        </div>
      </aside>

      <div class="pl-[248px] min-h-screen bg-bg-canvas">
        <header class="fixed top-0 left-[248px] right-0 h-16 bg-surface-white/95 backdrop-blur-md border-b border-border-crisp z-30 px-6 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <h1 class="font-bold text-lg text-on-surface truncate">${Fmt.esc(pageTitle)}</h1>
            ${Store.state.syncing ? `<span class="px-2.5 py-0.5 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-semibold shrink-0">${T('syncing')}</span>` : ''}
          </div>
          <div class="flex items-center gap-2.5 shrink-0">
            ${window.I18n ? I18n.renderSwitcher('desktop-header') : ''}
            <span class="px-3 py-1 rounded-full bg-primary-fixed text-primary-container text-xs font-bold">${Fmt.esc(u.nama)} • ${Fmt.esc(Store.roleLabel(u.role))}</span>
          </div>
        </header>
        <main class="pt-20 pb-10 px-6 max-w-[1440px] mx-auto view-enter">
          ${contentHtml}
        </main>
      </div>
    `;

    app.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => App.go(el.getAttribute('data-go')));
    });
    document.getElementById('desk-sync').addEventListener('click', () => App.syncBoot(true));
    document.getElementById('desk-logout').addEventListener('click', () => App.logout());
  }

  // --------------------------------------------------------------------------
  // 9. EXECUTIVE DASHBOARD & ANALYTICS
  // --------------------------------------------------------------------------
  function renderDashboard(params) {
    params = params || {};
    let days = Number(params.days || 7);
    const stats = Store.getDashboardStats(days);
    const locs = Store.getActiveLocators();
    const recentLogs = Store.state.logs.slice(0, 5);

    // Bangun SVG Bar Chart harian
    const maxVal = Math.max(10, ...stats.daily.map(d => Math.max(d.inPcs, d.outPcs)));
    const barSlot = 560 / Math.max(1, stats.daily.length);
    const barW = Math.min(18, Math.max(6, Math.floor(barSlot * 0.3)));
    const barsSvg = stats.daily.map((d, i) => {
      const xBase = 52 + i * barSlot + barSlot * 0.2;
      const hIn = Math.round((d.inPcs / maxVal) * 160);
      const hOut = Math.round((d.outPcs / maxVal) * 160);
      return `
        <rect x="${xBase}" y="${190 - hIn}" width="${barW}" height="${hIn}" rx="3" fill="#16A34A" opacity="0.88">
          <title>${d.label} ${L('Masuk', '入库')}: ${Fmt.num(d.inPcs)} pcs</title>
        </rect>
        <rect x="${xBase + barW + 3}" y="${190 - hOut}" width="${barW}" height="${hOut}" rx="3" fill="#EA580C" opacity="0.88">
          <title>${d.label} ${L('Keluar', '出库')}: ${Fmt.num(d.outPcs)} pcs</title>
        </rect>
        ${(days <= 10 || i % 3 === 0) ? `<text x="${xBase + barW}" y="212" text-anchor="middle" fill="#64748B" font-size="10">${Fmt.esc(d.label)}</text>` : ''}
      `;
    }).join('');

    // Donut chart brand
    const brandColors = ['#1d4ed8', '#0284c7', '#16A34A', '#D97706', '#64748B'];
    const circ = 2 * Math.PI * 44; // ~276.46
    let offset = 0;
    const topBrands = stats.brands.slice(0, 5);
    const donutSegs = topBrands.length ? topBrands.map((b, i) => {
      const dash = (b.pct / 100) * circ;
      const seg = `<circle cx="60" cy="60" r="44" fill="none" stroke="${brandColors[i % brandColors.length]}" stroke-width="15" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset}"></circle>`;
      offset += dash;
      return seg;
    }).join('') : `<circle cx="60" cy="60" r="44" fill="none" stroke="#E2E8F0" stroke-width="15"></circle>`;

    const html = `
      <div class="flex flex-col gap-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-xs font-mono text-primary-container uppercase tracking-wider">${L('Ringkasan Eksekutif • Real-time', '高管概览 • 实时数据')}</div>
            <h2 class="text-xl font-bold text-on-surface">${L('Dashboard Gudang Barang Jadi', '成品仓库仪表盘')}</h2>
          </div>
          <div class="flex items-center gap-2">
            <select id="dash-days" class="h-10 px-3 rounded-lg bg-surface-white border border-border-crisp text-sm font-semibold">
              <option value="1" ${days === 1 ? 'selected' : ''}>${L('Hari Ini', '今天')}</option>
              <option value="7" ${days === 7 ? 'selected' : ''}>${L('7 Hari Terakhir', '最近 7 天')}</option>
              <option value="30" ${days === 30 ? 'selected' : ''}>${L('30 Hari Terakhir', '最近 30 天')}</option>
            </select>
            <button type="button" id="dash-pdf-btn" class="h-10 px-4 rounded-lg bg-surface-white border border-border-crisp text-primary-container text-sm font-bold hover:bg-primary-fixed/30 flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              ${L('Unduh Ringkasan PDF', '下载 PDF 摘要')}
            </button>
          </div>
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">${L('Total Stok Aktif', '当前有效总库存')}</span>
                <div class="text-2xl font-bold text-on-surface tabular-nums mt-1">${Fmt.num(stats.totalPcs)} <span class="text-sm font-normal text-text-secondary">pcs</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-primary-container">
                <span class="material-symbols-outlined">inventory_2</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono text-text-secondary tabular-nums">${Fmt.num(stats.totalKtn)} ${L('karton', '箱')}</span>
              <span class="px-2 py-0.5 rounded-full bg-primary-fixed text-primary-container font-semibold">${Store.state.stock.length} SKU</span>
            </div>
          </div>

          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">${L('PO Buyer Aktif', '活跃买家 PO')}</span>
                <div class="text-2xl font-bold text-on-surface tabular-nums mt-1">${Fmt.num(stats.activePoCount)} <span class="text-sm font-normal text-text-secondary">PO</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-secondary-fixed flex items-center justify-center text-secondary">
                <span class="material-symbols-outlined">assignment_turned_in</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-text-secondary">${topBrands.length} ${L('Brand Aktif', '个活跃品牌')}</span>
              <span class="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">${locs.length} ${T('lokator')}</span>
            </div>
          </div>

          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">${L('Masuk Hari Ini', '今日入库')}</span>
                <div class="text-2xl font-bold text-inbound-green tabular-nums mt-1">+${Fmt.num(stats.todayInPcs)} <span class="text-sm font-normal text-text-secondary">pcs</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-inbound-badge-bg flex items-center justify-center text-inbound-green">
                <span class="material-symbols-outlined">south_west</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono text-text-secondary tabular-nums">${Fmt.num(stats.todayInKtn)} ${L('ktn', '箱')}</span>
              <span class="px-2 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text font-semibold">${L('Dari Produksi', '来自生产')}</span>
            </div>
          </div>

          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">${L('Keluar Hari Ini', '今日出库')}</span>
                <div class="text-2xl font-bold text-outbound-orange tabular-nums mt-1">-${Fmt.num(stats.todayOutPcs)} <span class="text-sm font-normal text-text-secondary">pcs</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-danger-badge-bg flex items-center justify-center text-outbound-orange">
                <span class="material-symbols-outlined">north_east</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono text-text-secondary tabular-nums">${Fmt.num(stats.todayOutKtn)} ${L('ktn', '箱')}</span>
              <span class="px-2 py-0.5 rounded-full bg-danger-badge-bg text-outbound-orange font-semibold">${L('Ke Buyer', '发往买家')}</span>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-bold text-base text-on-surface">${L('Arus Barang Masuk vs Keluar', '入库与出库流量')}</h3>
                <p class="text-xs text-text-secondary">${L('Volume harian (pcs) selama', '每日数量 (件) — 最近')} ${days} ${L('hari terakhir', '天')}</p>
              </div>
              <div class="flex items-center gap-3 text-xs font-semibold">
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-inbound-green"></span>${L('Masuk', '入库')}</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-outbound-orange"></span>${L('Keluar', '出库')}</span>
              </div>
            </div>
            <svg viewBox="0 0 640 225" class="w-full h-auto">
              <g stroke="#E2E8F0" stroke-dasharray="4 4" stroke-width="1">
                <line x1="45" x2="620" y1="30" y2="30"></line>
                <line x1="45" x2="620" y1="110" y2="110"></line>
                <line x1="45" x2="620" y1="190" y2="190" stroke-dasharray="0"></line>
              </g>
              <text x="38" y="34" text-anchor="end" fill="#64748B" font-size="10">${Fmt.num(maxVal)}</text>
              <text x="38" y="114" text-anchor="end" fill="#64748B" font-size="10">${Fmt.num(Math.round(maxVal / 2))}</text>
              <text x="38" y="194" text-anchor="end" fill="#64748B" font-size="10">0</text>
              ${barsSvg}
            </svg>
          </div>

          <div class="lg:col-span-5 bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col justify-between gap-4">
            <div>
              <h3 class="font-bold text-base text-on-surface">${L('Komposisi Stok per Brand', '各品牌库存占比')}</h3>
              <p class="text-xs text-text-secondary">${L('Distribusi total', '总分布')} ${Fmt.num(stats.totalPcs)} pcs</p>
            </div>
            <div class="flex flex-col sm:flex-row items-center gap-5 my-auto">
              <div class="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 120 120" class="w-full h-full -rotate-90">${donutSegs}</svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span class="font-bold text-lg text-on-surface tabular-nums">${Fmt.num(stats.totalPcs)}</span>
                  <span class="text-[11px] text-text-secondary">${L('Total Pcs', '总件数')}</span>
                </div>
              </div>
              <div class="flex flex-col gap-2 w-full min-w-0">
                ${!topBrands.length ? `<p class="text-xs text-text-secondary">${L('Belum ada data stok.', '暂无库存数据。')}</p>` : topBrands.map((b, i) => `
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${brandColors[i % brandColors.length]}"></span>
                      <span class="font-semibold text-on-surface truncate">${Fmt.esc(b.brand)}</span>
                    </div>
                    <span class="font-mono text-text-secondary tabular-nums">${b.pct}% (${Fmt.num(b.pcs)})</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Widgets -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-6 bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-bold text-base text-on-surface">${L('Utilisasi', '库位使用率')} ${locs.length} ${L('Lokator Gudang', '个仓库库位')}</h3>
                <p id="dash-loc-info" class="text-xs text-text-secondary">${L('Klik lokator untuk langsung melihat isi stoknya', '点击库位即可查看其当前库存明细')}</p>
              </div>
              <div class="flex items-center gap-2 text-[11px] text-text-secondary">
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-surface-container-low border border-border-crisp"></span>${L('Kosong', '空置')}</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-secondary-fixed"></span>${L('Terisi', '有货')}</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-primary-container"></span>${L('Padat', '满载')}</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${locs.map(l => {
                const q = stats.locQty[String(l.Kode_Lokator).toUpperCase()] || 0;
                const cls = q >= 500 ? 'bg-primary-container text-white' : q > 0 ? 'bg-secondary-fixed text-on-secondary-fixed' : 'bg-surface-container-low text-text-secondary border border-border-crisp';
                return `<button type="button" data-dash-loc="${Fmt.esc(l.Kode_Lokator)}" data-qty="${q}"
                  class="px-2.5 py-1 rounded-lg font-mono text-xs font-semibold transition-transform hover:scale-105 ${cls}">
                  ${Fmt.esc(l.Kode_Lokator)}
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="lg:col-span-6 bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-bold text-base text-on-surface">${L('Aktivitas Terbaru', '最新动态')}</h3>
                <p class="text-xs text-text-secondary">${L('5 transaksi pergerakan stok terakhir', '最近 5 笔库存变动记录')}</p>
              </div>
              <button type="button" data-go="riwayat" class="text-xs font-bold text-primary-container hover:underline">${L('Lihat Semua →', '查看全部 →')}</button>
            </div>
            <div class="flex flex-col gap-2">
              ${!recentLogs.length ? `<p class="text-xs text-text-secondary py-6 text-center">${L('Belum ada transaksi tercatat.', '暂无交易记录。')}</p>` : recentLogs.map(l => `
                <div class="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-bg-canvas">
                  <div class="flex items-center gap-2.5 min-w-0">
                    ${Fmt.trxBadge(l.Jenis_Transaksi)}
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-on-surface truncate">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</p>
                      <p class="font-mono text-[11px] text-text-secondary truncate">${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)} • ${Fmt.esc(l.PO_Buyer)}</p>
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    <div class="font-mono text-xs font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} pcs</div>
                    <div class="text-[11px] text-text-secondary">${Fmt.dateShort(l.Timestamp)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    wrapDesktopShell('dashboard', L('Dashboard Eksekutif', '高管仪表盘'), html);

    document.getElementById('dash-days').addEventListener('change', (e) => renderDashboard({ days: e.target.value }));
    document.getElementById('dash-pdf-btn').addEventListener('click', () => {
      DocExport.exportPdfTable(
        L('Ringkasan Stok Gudang Barang Jadi', '成品仓库库存摘要'),
        `Total: ${Fmt.num(stats.totalPcs)} pcs (${Fmt.num(stats.totalKtn)} ktn) • ${stats.activePoCount} PO`,
        [T('lokator'), T('nama_barang'), T('brand'), T('po_buyer'), `${T('warna')}/${T('size')}`, T('qty_pcs'), T('karton')],
        Store.state.stock.map(s => [s.Lokator, s.Nama_Barang, s.Brand, s.PO_Buyer, `${s.Warna}/${s.Size}`, s.Qty_Pcs, s.Kemasan_Karton]),
        'Ringkasan_Dashboard_WMS.pdf',
        false
      );
    });
    document.querySelectorAll('[data-dash-loc]').forEach(b => {
      b.addEventListener('mouseenter', () => {
        document.getElementById('dash-loc-info').textContent = `${T('lokator')} ${b.getAttribute('data-dash-loc')}: ${Fmt.num(b.getAttribute('data-qty'))} pcs`;
      });
      b.addEventListener('click', () => App.go('scan', { lokator: b.getAttribute('data-dash-loc') }));
    });
  }

  // --------------------------------------------------------------------------
  // 8. APPROVAL STOK OPNAME (STO) — SPLIT LAYOUT + DOC ENGINE PDF
  // --------------------------------------------------------------------------
  function renderApprovalSto(params) {
    params = params || {};
    let tab = params.tab || 'MENUNGGU_APPROVAL';
    const docs = Store.state.stoDocs;
    const filtered = docs.filter(d => d.Status === tab);
    let selectedId = params.idSto || (filtered[0] && filtered[0].ID_STO) || '';
    const activeDoc = filtered.find(d => d.ID_STO === selectedId) || filtered[0] || null;

    const cPend = docs.filter(d => d.Status === 'MENUNGGU_APPROVAL').length;
    const cAppr = docs.filter(d => d.Status === 'DISETUJUI').length;
    const cRej = docs.filter(d => d.Status === 'DITOLAK').length;

    const html = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left Queue -->
        <div class="lg:col-span-5 flex flex-col gap-3">
          <div class="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl text-xs font-bold">
            <button type="button" data-sto-tab="MENUNGGU_APPROVAL" class="flex-1 py-2 px-2 rounded-lg ${tab === 'MENUNGGU_APPROVAL' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">${L('Menunggu', '待审批')} (${cPend})</button>
            <button type="button" data-sto-tab="DISETUJUI" class="flex-1 py-2 px-2 rounded-lg ${tab === 'DISETUJUI' ? 'bg-white text-inbound-green shadow-sm' : 'text-text-secondary'}">${L('Disetujui', '已批准')} (${cAppr})</button>
            <button type="button" data-sto-tab="DITOLAK" class="flex-1 py-2 px-2 rounded-lg ${tab === 'DITOLAK' ? 'bg-white text-danger-red shadow-sm' : 'text-text-secondary'}">${L('Ditolak', '已驳回')} (${cRej})</button>
          </div>

          <div class="flex flex-col gap-2.5">
            ${!filtered.length ? `
              <div class="bg-surface-white rounded-xl p-8 border border-border-crisp text-center text-xs text-text-secondary">
                ${L('Tidak ada dokumen STO pada status ini.', '此状态下暂无盘点单。')}
              </div>
            ` : filtered.map(d => {
              const sel = activeDoc && activeDoc.ID_STO === d.ID_STO;
              const netDiff = d.items.reduce((a, b) => a + Number(b.Selisih_Pcs || 0), 0);
              return `
                <button type="button" data-sto-select="${Fmt.esc(d.ID_STO)}"
                  class="w-full text-left rounded-xl p-4 border transition-all flex flex-col gap-2 ${sel ? 'bg-primary-fixed/40 border-2 border-primary-container shadow-sm' : 'bg-surface-white border-border-crisp hover:border-primary-fixed-dim'}">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-sm font-bold text-primary-container">${Fmt.esc(d.ID_STO)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${d.Status === 'MENUNGGU_APPROVAL' ? 'bg-sto-badge-bg text-sto-badge-text' : d.Status === 'DISETUJUI' ? 'bg-inbound-badge-bg text-inbound-badge-text' : 'bg-danger-badge-bg text-danger-badge-text'}">${Fmt.esc(d.Status)}</span>
                  </div>
                  <div class="text-xs text-on-surface font-medium">${T('lokator')} <b>${Fmt.esc(d.Lokator)}</b> • ${T('petugas')}: ${Fmt.esc(d.Petugas_STO)} • ${Fmt.dateTime(d.Tanggal_STO)}</div>
                  <div class="flex items-center gap-2 text-xs font-mono">
                    <span class="px-2 py-0.5 rounded bg-bg-canvas">${d.items.length} ${L('Item', '项')}</span>
                    <span class="px-2 py-0.5 rounded ${netDiff === 0 ? 'bg-inbound-badge-bg text-inbound-badge-text' : 'bg-danger-badge-bg text-danger-badge-text'}">${L('Net Selisih', '净差异')}: ${netDiff > 0 ? '+' : ''}${netDiff} pcs</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Right Detail & Audit Panel -->
        <div class="lg:col-span-7 bg-surface-white rounded-xl border border-border-crisp shadow-sm p-5 flex flex-col gap-4">
          ${!activeDoc ? `
            <div class="py-12 text-center text-sm text-text-secondary flex flex-col items-center gap-2">
              <span class="material-symbols-outlined text-[40px] text-inbound-green">task_alt</span>
              <p class="font-semibold text-on-surface">${L('Semua antrean STO telah ditinjau', '所有盘点队列已审核完成')}</p>
              <p class="text-xs">${L('Pilih tab Disetujui / Ditolak atau terbitkan PDF Berita Acara STO.', '选择已批准/已驳回标签页或生成盘点报告 PDF。')}</p>
            </div>
          ` : `
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-border-crisp pb-3">
              <div>
                <h3 class="font-bold text-lg text-on-surface">${L('Detail', '详情')} ${Fmt.esc(activeDoc.ID_STO)} — ${T('lokator')} ${Fmt.esc(activeDoc.Lokator)}</h3>
                <p class="text-xs text-text-secondary">${T('petugas')}: ${Fmt.esc(activeDoc.Petugas_STO)} • ${Fmt.dateTime(activeDoc.Tanggal_STO)}</p>
              </div>
              <button type="button" id="btn-doc-sto-pdf" class="px-3.5 py-2 rounded-lg bg-primary-fixed text-primary-container hover:bg-primary-fixed-dim text-xs font-bold flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[16px]">qr_code_2</span>
                ${L('Terbitkan Berita Acara PDF Ber-QR', '签发带二维码的盘点报告 PDF')}
              </button>
            </div>

            <div class="overflow-x-auto rounded-xl border border-border-crisp">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider">
                    <th class="py-2.5 px-3">${L('Barang / Brand', '货品 / 品牌')}</th>
                    <th class="py-2.5 px-2">${L('PO / Warna / Size', 'PO / 颜色 / 尺码')}</th>
                    <th class="py-2.5 px-2 text-right">${L('Sistem', '系统')}</th>
                    <th class="py-2.5 px-2 text-right">${L('Fisik', '实盘')}</th>
                    <th class="py-2.5 px-2 text-right">${L('Selisih', '差异')}</th>
                    <th class="py-2.5 px-3">${T('keterangan')}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-crisp">
                  ${activeDoc.items.map(it => {
                    const diff = Number(it.Selisih_Pcs || 0);
                    return `
                      <tr class="${diff !== 0 ? 'bg-danger-badge-bg/40' : 'bg-white'}">
                        <td class="py-2.5 px-3 font-semibold text-on-surface">${Fmt.esc(it.Nama_Barang)} <span class="text-text-secondary font-normal">(${Fmt.esc(it.Brand)})</span></td>
                        <td class="py-2.5 px-2 font-mono">${Fmt.esc(it.PO_Buyer)} • ${Fmt.esc(it.Warna)}/${Fmt.esc(it.Size)}</td>
                        <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(it.Qty_Sistem_Pcs)} pcs</td>
                        <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(it.Qty_Fisik_Pcs)} pcs</td>
                        <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums ${diff === 0 ? 'text-inbound-green' : 'text-danger-red'}">${diff > 0 ? '+' : ''}${diff} pcs</td>
                        <td class="py-2.5 px-3 text-text-secondary">${Fmt.esc(it.Keterangan || '-')}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            ${activeDoc.Status === 'MENUNGGU_APPROVAL' ? `
              <div>
                <label class="text-xs font-bold text-on-surface block mb-1">${L('Catatan Validator (wajib jika tolak)', '审核人备注（驳回时必填）')}</label>
                <textarea id="sto-val-note" rows="2" placeholder="${L('Tambahkan catatan audit atau alasan hitung ulang...', '添加审核备注或复盘原因...')}"
                  class="w-full p-3 rounded-xl bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"></textarea>
              </div>
              <div class="flex flex-wrap justify-end gap-2.5 pt-1">
                <button type="button" id="btn-sto-reject" class="px-4 py-2.5 rounded-lg bg-danger-badge-bg text-danger-red hover:bg-danger-red hover:text-white text-sm font-bold flex items-center gap-1.5 transition-colors">
                  <span class="material-symbols-outlined text-[18px]">replay</span>
                  ${L('TOLAK & HITUNG ULANG', '驳回并重盘')}
                </button>
                <button type="button" id="btn-sto-approve" class="px-5 py-2.5 rounded-lg bg-inbound-green hover:bg-inbound-badge-text text-white text-sm font-bold flex items-center gap-1.5 shadow-sm transition-colors">
                  <span class="material-symbols-outlined text-[18px]">check_circle</span>
                  ${L('SETUJUI & SESUAIKAN STOK', '批准并调整库存')}
                </button>
              </div>
            ` : `
              <div class="rounded-xl bg-bg-canvas p-3 text-xs text-text-secondary">
                ${L('Divalidasi oleh', '审核人：')} <b>${Fmt.esc(activeDoc.Validator || '-')}</b> ${L('pada', '时间：')} ${Fmt.dateTime(activeDoc.Waktu_Validasi)}.
              </div>
            `}
          `}
        </div>
      </div>
    `;

    wrapDesktopShell('approval-sto', L('Approval Stock Opname (STO)', '库存盘点审批 (STO)'), html);

    document.querySelectorAll('[data-sto-tab]').forEach(b => {
      b.addEventListener('click', () => renderApprovalSto({ tab: b.getAttribute('data-sto-tab') }));
    });
    document.querySelectorAll('[data-sto-select]').forEach(b => {
      b.addEventListener('click', () => renderApprovalSto({ tab, idSto: b.getAttribute('data-sto-select') }));
    });

    if (activeDoc) {
      document.getElementById('btn-doc-sto-pdf').addEventListener('click', () => DocExport.terbitkanDokumenStoResmi(activeDoc.ID_STO));
      const btnApp = document.getElementById('btn-sto-approve');
      const btnRej = document.getElementById('btn-sto-reject');
      if (btnApp) {
        btnApp.addEventListener('click', async () => {
          btnApp.disabled = true;
          btnApp.textContent = L('Memproses...', '处理中...');
          const res = await Api.call('sto.approve', { ID_STO: activeDoc.ID_STO, catatan: document.getElementById('sto-val-note').value.trim() });
          if (res.success) {
            Store.patchAfterWrite(res.data);
            Toast.show(res.message, 'success');
            renderApprovalSto({ tab: 'DISETUJUI', idSto: activeDoc.ID_STO });
          } else {
            Toast.show(res.message, 'error');
            btnApp.disabled = false;
            btnApp.textContent = L('SETUJUI & SESUAIKAN STOK', '批准并调整库存');
          }
        });
      }
      if (btnRej) {
        btnRej.addEventListener('click', async () => {
          const cat = document.getElementById('sto-val-note').value.trim();
          if (!cat) return Toast.show(L('Catatan alasan penolakan wajib diisi.', '必须填写驳回原因备注。'), 'warning');
          btnRej.disabled = true;
          const res = await Api.call('sto.reject', { ID_STO: activeDoc.ID_STO, catatan: cat });
          if (res.success) {
            Store.patchAfterWrite(res.data);
            Toast.show(res.message, 'info');
            renderApprovalSto({ tab: 'DITOLAK', idSto: activeDoc.ID_STO });
          } else {
            Toast.show(res.message, 'error');
            btnRej.disabled = false;
          }
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 10. LAPORAN STOK & RIWAYAT TRANSAKSI (FILTER + EXCEL / PDF EXPORT)
  // --------------------------------------------------------------------------
  function renderLaporan(defaultTab, preserveTab) {
    if (!preserveTab) {
      _laporanState.tab = defaultTab === 'riwayat' ? 'riwayat' : 'stok';
      _laporanState.page = 1;
    }
    let activeTab = _laporanState.tab;
    const filters = _laporanFilters;
    const pageSize = 25;

    const getDropdownLists = () => {
      const allSrc = Store.state.stock.concat(Store.state.logs);
      return {
        locs: Store.getDistinctField(Store.state.locators, 'Kode_Lokator'),
        brands: Store.getDistinctField(allSrc, 'Brand'),
        poBuyers: Store.getDistinctField(allSrc, 'PO_Buyer'),
        poInternals: Store.getDistinctField(allSrc, 'PO_Internal'),
        warnas: Store.getDistinctField(allSrc, 'Warna'),
        sizes: Store.getDistinctField(allSrc, 'Size')
      };
    };

    const lists = getDropdownLists();
    const optHtml = (prefix, arr, cur) =>
      `<option value="">${prefix}: ${T('all')}</option>` +
      arr.map(x => `<option value="${Fmt.esc(x)}" ${cur === x ? 'selected' : ''}>${Fmt.esc(x)}</option>`).join('');

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="inline-flex p-1 rounded-xl bg-surface-container-low">
            <button type="button" id="rep-tab-stok" class="px-4 py-2 rounded-lg text-sm font-bold transition-all">${L('Stok Saat Ini', '当前库存')}</button>
            <button type="button" id="rep-tab-log" class="px-4 py-2 rounded-lg text-sm font-bold transition-all">${L('Riwayat Transaksi', '交易记录')}</button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="rep-btn-kartu-stok" class="px-3.5 py-2 rounded-lg bg-white border border-primary-container/40 text-primary-container hover:bg-primary-fixed/40 text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">article</span>
              <span id="rep-ks-label">${T('nav_kartu_stok')}</span>
            </button>
            <button type="button" id="rep-btn-excel" class="px-3.5 py-2 rounded-lg bg-white border border-inbound-green/40 text-inbound-green hover:bg-inbound-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">table_view</span>
              ${T('export_excel')}
            </button>
            <button type="button" id="rep-btn-pdf" class="px-3.5 py-2 rounded-lg bg-white border border-danger-red/40 text-danger-red hover:bg-danger-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              ${T('export_pdf')}
            </button>
          </div>
        </div>

        <!-- Multi-Filter Bar -->
        <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[20px]">search</span>
            <input id="rep-search" type="text" value="${Fmt.esc(filters.q)}" placeholder="${L('Cari Nama Barang, PO Buyer, PO Internal, Buyer, atau Keterangan...', '搜索货品名称、买家PO、内部PO、买家或备注...')}"
              class="w-full h-10 pl-10 pr-4 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container" />
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
            <select id="f-lok" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('lokator'), lists.locs, filters.lokator)}
            </select>
            <select id="f-brand" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('brand'), lists.brands, filters.brand)}
            </select>
            <select id="f-pob" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold font-mono">
              ${optHtml(T('po_buyer'), lists.poBuyers, filters.poBuyer)}
            </select>
            <select id="f-poi" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold font-mono">
              ${optHtml(T('po_internal'), lists.poInternals, filters.poInternal)}
            </select>
            <select id="f-warna" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('warna'), lists.warnas, filters.warna)}
            </select>
            <select id="f-size" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('size'), lists.sizes, filters.size)}
            </select>
            <select id="f-jenis" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              <option value="">${L('Jenis', '类型')}: ${T('all')}</option>
              <option value="MASUK_PRODUKSI" ${filters.jenis === 'MASUK_PRODUKSI' ? 'selected' : ''}>${L('MASUK PRODUKSI', '生产入库')}</option>
              <option value="KELUAR_BUYER" ${filters.jenis === 'KELUAR_BUYER' ? 'selected' : ''}>${L('KELUAR BUYER', '买家出库')}</option>
              <option value="PINDAH_LOKASI" ${filters.jenis === 'PINDAH_LOKASI' ? 'selected' : ''}>${L('PINDAH LOKASI', '库位转移')}</option>
              <option value="PENYESUAIAN_STO" ${filters.jenis === 'PENYESUAIAN_STO' ? 'selected' : ''}>${L('PENYESUAIAN STO', '盘点调整')}</option>
              <option value="KOREKSI_DATA" ${filters.jenis === 'KOREKSI_DATA' ? 'selected' : ''}>${L('KOREKSI DATA', '数据修正')}</option>
              <option value="BATAL_TRANSAKSI" ${filters.jenis === 'BATAL_TRANSAKSI' ? 'selected' : ''}>${L('BATAL TRANSAKSI', '交易作废')}</option>
            </select>
            <button type="button" id="rep-reset" class="h-9 px-2 rounded-lg text-primary-container font-bold hover:bg-primary-fixed/40">${T('reset_filter')}</button>
          </div>
          <div id="rep-date-row" class="hidden grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div><label class="text-[11px] text-text-secondary">${L('Dari Tanggal', '开始日期')}</label><input id="f-from" type="date" value="${Fmt.esc(filters.from)}" class="w-full h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" /></div>
            <div><label class="text-[11px] text-text-secondary">${L('Sampai Tanggal', '结束日期')}</label><input id="f-to" type="date" value="${Fmt.esc(filters.to)}" class="w-full h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" /></div>
          </div>
        </div>

        <div id="rep-table-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>
      </div>
    `;

    wrapDesktopShell(activeTab === 'riwayat' ? 'riwayat' : 'laporan', T('nav_laporan'), html);

    const norm = (v) => String(v === undefined || v === null ? '' : v).trim();
    const getTglMasuk = (s) => Fmt.ymd(s.Tanggal_Masuk) || Fmt.ymd(s.Last_Updated);
    const getLogDate = (l) => Fmt.ymd(l.Tanggal_Masuk) || Fmt.ymd(l.Tanggal_Keluar) || Fmt.ymd(l.Timestamp);

    const syncDropdownOptions = () => {
      const fresh = getDropdownLists();
      const map = [
        ['f-lok', T('lokator'), fresh.locs, filters.lokator],
        ['f-brand', T('brand'), fresh.brands, filters.brand],
        ['f-pob', T('po_buyer'), fresh.poBuyers, filters.poBuyer],
        ['f-poi', T('po_internal'), fresh.poInternals, filters.poInternal],
        ['f-warna', T('warna'), fresh.warnas, filters.warna],
        ['f-size', T('size'), fresh.sizes, filters.size]
      ];
      map.forEach(([id, prefix, arr, cur]) => {
        const el = document.getElementById(id);
        if (!el || document.activeElement === el) return;
        const nextHtml = optHtml(prefix, arr, cur);
        if (el.innerHTML !== nextHtml) {
          el.innerHTML = nextHtml;
          el.value = cur;
        }
      });
    };

    const getFiltered = () => {
      const q = filters.q.trim().toLowerCase();
      if (activeTab === 'stok') {
        return Store.state.stock.filter(s => {
          if (filters.lokator && norm(s.Lokator) !== filters.lokator) return false;
          if (filters.brand && norm(s.Brand) !== filters.brand) return false;
          if (filters.poBuyer && norm(s.PO_Buyer) !== filters.poBuyer) return false;
          if (filters.poInternal && norm(s.PO_Internal) !== filters.poInternal) return false;
          if (filters.warna && norm(s.Warna) !== filters.warna) return false;
          if (filters.size && norm(s.Size) !== filters.size) return false;
          if (q && ![s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Lokator, s.Warna, s.Size, s.Keterangan, getTglMasuk(s)].join(' ').toLowerCase().includes(q)) return false;
          return true;
        });
      }
      return Store.state.logs.filter(l => {
        if (filters.lokator && norm(l.Lokator_Asal) !== filters.lokator && norm(l.Lokator_Tujuan) !== filters.lokator) return false;
        if (filters.brand && norm(l.Brand) !== filters.brand) return false;
        if (filters.poBuyer && norm(l.PO_Buyer) !== filters.poBuyer) return false;
        if (filters.poInternal && norm(l.PO_Internal) !== filters.poInternal) return false;
        if (filters.warna && norm(l.Warna) !== filters.warna) return false;
        if (filters.size && norm(l.Size) !== filters.size) return false;
        if (filters.jenis && norm(l.Jenis_Transaksi) !== filters.jenis) return false;
        const dStr = getLogDate(l);
        if (filters.from && dStr < filters.from) return false;
        if (filters.to && dStr > filters.to) return false;
        if (q && ![l.ID_Transaksi, l.Nama_Barang, l.Brand, l.PO_Buyer, l.PO_Internal, l.Buyer, l.Lokator_Asal, l.Lokator_Tujuan, l.Petugas_Nama, l.Keterangan].join(' ').toLowerCase().includes(q)) return false;
        return true;
      });
    };

    const renderTable = (fromSync) => {
      const btnStok = document.getElementById('rep-tab-stok');
      const btnLog = document.getElementById('rep-tab-log');
      const dateRow = document.getElementById('rep-date-row');
      const jenisEl = document.getElementById('f-jenis');
      const ksLabel = document.getElementById('rep-ks-label');
      const wrap = document.getElementById('rep-table-wrap');
      if (!btnStok || !btnLog || !wrap) return;
      if (ksLabel) {
        ksLabel.textContent = filters.lokator
          ? `${T('kartu_stok_btn')} (${filters.lokator})`
          : T('nav_kartu_stok');
      }

      if (fromSync) syncDropdownOptions();

      if (activeTab === 'stok') {
        btnStok.className = 'px-4 py-2 rounded-lg text-sm font-bold bg-white text-primary-container shadow-sm';
        btnLog.className = 'px-4 py-2 rounded-lg text-sm font-bold text-text-secondary';
        dateRow.classList.add('hidden');
        jenisEl.classList.add('hidden');
      } else {
        btnLog.className = 'px-4 py-2 rounded-lg text-sm font-bold bg-white text-primary-container shadow-sm';
        btnStok.className = 'px-4 py-2 rounded-lg text-sm font-bold text-text-secondary';
        dateRow.classList.remove('hidden');
        jenisEl.classList.remove('hidden');
      }

      const rows = getFiltered();
      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      if (_laporanState.page > totalPages) _laporanState.page = totalPages;
      const page = _laporanState.page;
      const slice = rows.slice((page - 1) * pageSize, page * pageSize);

      if (!rows.length) {
        wrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">${L('Tidak ada data sesuai filter pencarian.', '没有符合筛选条件的数据。')}</div>`;
        return;
      }

      const isMgr = Store.isManagerOrOwner();

      if (activeTab === 'stok') {
        wrap.innerHTML = `
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider border-b border-border-crisp">
                  <th class="py-3 px-3">${T('tgl_masuk')}</th><th class="py-3 px-2">${T('lokator')}</th><th class="py-3 px-3">${T('nama_barang')}</th><th class="py-3 px-2">${T('brand')}</th>
                  <th class="py-3 px-2">${T('po_buyer')}</th><th class="py-3 px-2">${T('po_internal')}</th><th class="py-3 px-2">${T('warna')}</th>
                  <th class="py-3 px-2">${T('size')}</th><th class="py-3 px-2 text-right">${T('qty_pcs')}</th><th class="py-3 px-2 text-right">${T('karton')}</th>
                  <th class="py-3 px-2">${T('satuan')}</th><th class="py-3 px-3">${T('keterangan')}</th>
                  ${isMgr ? `<th class="py-3 px-2 text-right">${T('aksi')}</th>` : ''}
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${slice.map(s => `
                  <tr class="hover:bg-surface-container-low/50">
                    <td class="py-2.5 px-3 whitespace-nowrap font-mono text-text-secondary">${Fmt.dateShort(getTglMasuk(s))}</td>
                    <td class="py-2.5 px-2"><span class="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono font-bold">${Fmt.esc(s.Lokator)}</span></td>
                    <td class="py-2.5 px-3 font-semibold text-on-surface">${Fmt.esc(s.Nama_Barang)}</td>
                    <td class="py-2.5 px-2">${Fmt.esc(s.Brand)}</td>
                    <td class="py-2.5 px-2 font-mono">${Fmt.esc(s.PO_Buyer)}</td>
                    <td class="py-2.5 px-2 font-mono">${Fmt.esc(s.PO_Internal)}</td>
                    <td class="py-2.5 px-2">${Fmt.esc(s.Warna)}</td>
                    <td class="py-2.5 px-2 font-semibold">${Fmt.esc(s.Size)}</td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(s.Qty_Pcs)}</td>
                    <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(s.Kemasan_Karton)}</td>
                    <td class="py-2.5 px-2">${Fmt.esc(s.Satuan)}</td>
                    <td class="py-2.5 px-3 text-text-secondary">${Fmt.esc(s.Keterangan || '-')}</td>
                    ${isMgr ? `<td class="py-2.5 px-2 text-right"><button type="button" onclick="App.go('perbaikan-data', { tab: 'stok', idStok: '${Fmt.esc(s.ID_Stok)}' })" class="px-2 py-1 rounded bg-primary-fixed text-primary-container font-bold">${T('fix')}</button></td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="md:hidden divide-y divide-border-crisp">
            ${slice.map(s => `
              <div class="p-3.5 flex flex-col gap-1.5">
                <div class="flex items-start justify-between gap-2">
                  <div class="font-bold text-sm text-on-surface">${Fmt.esc(s.Nama_Barang)} <span class="text-xs font-normal text-text-secondary">(${Fmt.esc(s.Brand)})</span></div>
                  <span class="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono text-xs font-bold shrink-0">${Fmt.esc(s.Lokator)}</span>
                </div>
                <div class="text-xs font-mono text-text-secondary">${L('Masuk', '入库')}: ${Fmt.dateShort(getTglMasuk(s))} • ${Fmt.esc(s.PO_Buyer)} • ${Fmt.esc(s.PO_Internal)} • ${Fmt.esc(s.Warna)}/${Fmt.esc(s.Size)}</div>
                <div class="flex items-center justify-between text-xs pt-1">
                  <span class="font-bold text-on-surface tabular-nums">${Fmt.num(s.Qty_Pcs)} ${Fmt.esc(s.Satuan)} • ${Fmt.num(s.Kemasan_Karton)} ${L('ktn', '箱')}</span>
                  ${isMgr ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'stok', idStok: '${Fmt.esc(s.ID_Stok)}' })" class="px-2.5 py-1 rounded bg-primary-fixed text-primary-container font-bold">${T('fix')}</button>` : `<span class="text-text-secondary truncate max-w-[160px]">${Fmt.esc(s.Keterangan || '')}</span>`}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="px-4 py-3 bg-bg-canvas border-t border-border-crisp flex items-center justify-between text-xs">
            <span class="text-text-secondary">${L('Menampilkan', '显示')} ${slice.length} ${L('dari', '/ 共')} ${rows.length} ${L('data', '条记录')}</span>
            <div class="flex gap-1">
              <button type="button" id="pg-prev" class="px-2.5 py-1 rounded border border-border-crisp bg-white font-semibold" ${page <= 1 ? 'disabled' : ''}>←</button>
              <span class="px-2.5 py-1 font-mono font-bold">${page} / ${totalPages}</span>
              <button type="button" id="pg-next" class="px-2.5 py-1 rounded border border-border-crisp bg-white font-semibold" ${page >= totalPages ? 'disabled' : ''}>→</button>
            </div>
          </div>
        `;
      } else {
        wrap.innerHTML = `
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider border-b border-border-crisp">
                  <th class="py-3 px-3">${L('Tgl / Waktu', '日期 / 时间')}</th><th class="py-3 px-2">${L('Jenis', '类型')}</th><th class="py-3 px-3">${T('nama_barang')}</th>
                  <th class="py-3 px-2">${L('PO Buyer / Int', '买家PO / 内部PO')}</th><th class="py-3 px-2">${L('Rute / Buyer', '路线 / 买家')}</th><th class="py-3 px-2 text-right">${L('Qty', '数量')}</th>
                  <th class="py-3 px-2 text-right">${T('karton')}</th><th class="py-3 px-2">${T('petugas')}</th><th class="py-3 px-3">${T('keterangan')}</th><th class="py-3 px-2 text-right">${T('receipt_btn')}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${slice.map((l, idx) => {
                  const canFix = isMgr && ['MASUK_PRODUKSI', 'KELUAR_BUYER', 'PINDAH_LOKASI'].includes(l.Jenis_Transaksi) && String(l.Keterangan || '').indexOf('[DIBATALKAN') === -1;
                  const tglInfo = l.Tanggal_Masuk ? (L('Masuk: ', '入库: ') + Fmt.dateShort(l.Tanggal_Masuk)) : l.Tanggal_Keluar ? (L('Keluar: ', '出库: ') + Fmt.dateShort(l.Tanggal_Keluar)) : '';
                  return `
                  <tr class="hover:bg-surface-container-low/50">
                    <td class="py-2.5 px-3 whitespace-nowrap text-text-secondary">
                      ${tglInfo ? `<div class="font-mono font-bold text-on-surface">${Fmt.esc(tglInfo)}</div>` : ''}
                      <div class="text-[11px]">${Fmt.dateTime(l.Timestamp)}</div>
                    </td>
                    <td class="py-2.5 px-2">${Fmt.trxBadge(l.Jenis_Transaksi)}</td>
                    <td class="py-2.5 px-3 font-semibold text-on-surface">${Fmt.esc(l.Nama_Barang)} <span class="text-text-secondary font-normal">(${Fmt.esc(l.Brand)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)})</span></td>
                    <td class="py-2.5 px-2 font-mono"><div>${Fmt.esc(l.PO_Buyer)}</div><div class="text-[11px] text-text-secondary">${Fmt.esc(l.PO_Internal)}</div></td>
                    <td class="py-2.5 px-2 font-mono"><div>${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)}</div>${l.Buyer ? `<div class="text-[11px] font-sans font-semibold text-outbound-orange">${T('buyer')}: ${Fmt.esc(l.Buyer)}</div>` : ''}</td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)}</td>
                    <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(l.Kemasan_Karton)}</td>
                    <td class="py-2.5 px-2">${Fmt.esc(l.Petugas_Nama)}</td>
                    <td class="py-2.5 px-3 text-text-secondary">${Fmt.esc(l.Keterangan || '-')}</td>
                    <td class="py-2.5 px-2 text-right whitespace-nowrap">
                      <button type="button" data-print-trx="${idx}" class="px-2 py-1 rounded bg-surface-container-low text-primary-container font-bold">${T('print_btn')}</button>
                      ${canFix ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'transaksi', idTrx: '${Fmt.esc(l.ID_Transaksi)}' })" class="px-2 py-1 rounded bg-primary-fixed text-primary-container font-bold ml-1">${T('fix')}</button>` : ''}
                    </td>
                  </tr>
                `; }).join('')}
              </tbody>
            </table>
          </div>
          <div class="md:hidden divide-y divide-border-crisp">
            ${slice.map((l, idx) => {
              const canFix = isMgr && ['MASUK_PRODUKSI', 'KELUAR_BUYER', 'PINDAH_LOKASI'].includes(l.Jenis_Transaksi) && String(l.Keterangan || '').indexOf('[DIBATALKAN') === -1;
              return `
              <div class="p-3.5 flex flex-col gap-1.5">
                <div class="flex items-center justify-between gap-2">
                  ${Fmt.trxBadge(l.Jenis_Transaksi)}
                  <span class="text-[11px] text-text-secondary">${l.Tanggal_Masuk ? (L('Masuk ', '入库 ') + Fmt.dateShort(l.Tanggal_Masuk) + ' • ') : l.Tanggal_Keluar ? (L('Keluar ', '出库 ') + Fmt.dateShort(l.Tanggal_Keluar) + ' • ') : ''}${Fmt.dateTime(l.Timestamp)}</span>
                </div>
                <div class="font-bold text-sm text-on-surface">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</div>
                <div class="text-xs font-mono text-text-secondary">${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)} • ${Fmt.esc(l.PO_Buyer)} / ${Fmt.esc(l.PO_Internal)}${l.Buyer ? ' • ' + T('buyer') + ': ' + Fmt.esc(l.Buyer) : ''}</div>
                <div class="flex items-center justify-between text-xs pt-1">
                  <span class="font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)} (${Fmt.num(l.Kemasan_Karton)} ${L('ktn', '箱')}) • ${Fmt.esc(l.Petugas_Nama)}</span>
                  <div class="flex gap-1.5">
                    <button type="button" data-print-trx="${idx}" class="px-2.5 py-1 rounded bg-surface-container-low text-primary-container font-bold">${T('receipt_btn')}</button>
                    ${canFix ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'transaksi', idTrx: '${Fmt.esc(l.ID_Transaksi)}' })" class="px-2.5 py-1 rounded bg-primary-fixed text-primary-container font-bold">${T('fix')}</button>` : ''}
                  </div>
                </div>
              </div>
            `; }).join('')}
          </div>
          <div class="px-4 py-3 bg-bg-canvas border-t border-border-crisp flex items-center justify-between text-xs">
            <span class="text-text-secondary">${L('Menampilkan', '显示')} ${slice.length} ${L('dari', '/ 共')} ${rows.length} ${L('log', '条记录')}</span>
            <div class="flex gap-1">
              <button type="button" id="pg-prev" class="px-2.5 py-1 rounded border border-border-crisp bg-white font-semibold" ${page <= 1 ? 'disabled' : ''}>←</button>
              <span class="px-2.5 py-1 font-mono font-bold">${page} / ${totalPages}</span>
              <button type="button" id="pg-next" class="px-2.5 py-1 rounded border border-border-crisp bg-white font-semibold" ${page >= totalPages ? 'disabled' : ''}>→</button>
            </div>
          </div>
        `;

        wrap.querySelectorAll('[data-print-trx]').forEach(b => {
          b.addEventListener('click', () => {
            const tr = slice[Number(b.getAttribute('data-print-trx'))];
            StrukUI.pratinjau({
              kode: 'BUKTI_TRANSAKSI',
              data: {
                JENIS_TRANSAKSI: tr.Jenis_Transaksi,
                ID_TRANSAKSI: tr.ID_Transaksi,
                TANGGAL: tr.Tanggal_Keluar ? Fmt.dateShort(tr.Tanggal_Keluar) : tr.Tanggal_Masuk ? Fmt.dateShort(tr.Tanggal_Masuk) : Fmt.dateTime(tr.Timestamp),
                PETUGAS: tr.Petugas_Nama,
                NAMA_BARANG: tr.Nama_Barang,
                BRAND: tr.Brand,
                PO_BUYER: tr.PO_Buyer,
                PO_INTERNAL: tr.PO_Internal,
                WARNA: tr.Warna,
                SIZE: tr.Size,
                LOKATOR_ASAL: tr.Lokator_Asal,
                LOKATOR_TUJUAN: tr.Lokator_Tujuan,
                QTY_PCS: tr.Qty_Pcs,
                SATUAN: tr.Satuan,
                KEMASAN_KARTON: tr.Kemasan_Karton,
                KETERANGAN: (tr.Buyer ? ('Buyer: ' + tr.Buyer + ' | ') : '') + (tr.Keterangan || '-'),
                URL_VERIFIKASI: window.location.origin + '#trx=' + tr.ID_Transaksi
              }
            });
          });
        });
      }

      document.getElementById('pg-prev').addEventListener('click', () => { if (_laporanState.page > 1) { _laporanState.page--; renderTable(); } });
      document.getElementById('pg-next').addEventListener('click', () => { if (_laporanState.page < totalPages) { _laporanState.page++; renderTable(); } });
    };

    _activeRefreshFn = () => renderTable(true);
    renderTable(false);

    document.getElementById('rep-tab-stok').addEventListener('click', () => { activeTab = 'stok'; _laporanState.tab = 'stok'; _laporanState.page = 1; renderTable(); });
    document.getElementById('rep-tab-log').addEventListener('click', () => { activeTab = 'riwayat'; _laporanState.tab = 'riwayat'; _laporanState.page = 1; renderTable(); });

    let _searchTimer = null;
    document.getElementById('rep-search').addEventListener('input', (e) => {
      filters.q = e.target.value;
      _laporanState.page = 1;
      if (_searchTimer) clearTimeout(_searchTimer);
      _searchTimer = setTimeout(() => renderTable(), 100);
    });

    const bindSelect = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', (e) => {
        filters[key] = e.target.value;
        _laporanState.page = 1;
        renderTable();
      });
    };
    bindSelect('f-lok', 'lokator');
    bindSelect('f-brand', 'brand');
    bindSelect('f-pob', 'poBuyer');
    bindSelect('f-poi', 'poInternal');
    bindSelect('f-warna', 'warna');
    bindSelect('f-size', 'size');
    bindSelect('f-jenis', 'jenis');
    bindSelect('f-from', 'from');
    bindSelect('f-to', 'to');

    document.getElementById('rep-reset').addEventListener('click', () => {
      Object.keys(filters).forEach(k => filters[k] = '');
      ['rep-search', 'f-lok', 'f-brand', 'f-pob', 'f-poi', 'f-warna', 'f-size', 'f-jenis', 'f-from', 'f-to'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      _laporanState.page = 1;
      renderTable();
    });

    document.getElementById('rep-btn-kartu-stok').addEventListener('click', () => {
      App.go('kartu-stok', { lokator: filters.lokator || '' });
    });

    document.getElementById('rep-btn-excel').addEventListener('click', () => {
      const data = getFiltered();
      if (activeTab === 'stok') {
        DocExport.exportExcel(data.map(s => ({
          Tanggal_Masuk: getTglMasuk(s), Lokator: s.Lokator, Nama_Barang: s.Nama_Barang, Brand: s.Brand, PO_Buyer: s.PO_Buyer,
          PO_Internal: s.PO_Internal, Warna: s.Warna, Size: s.Size, Qty_Pcs: s.Qty_Pcs,
          Kemasan_Karton: s.Kemasan_Karton, Satuan: s.Satuan, Keterangan: s.Keterangan
        })), 'Stok_Gudang', 'Laporan_Stok_WMS_Gudang.xlsx');
      } else {
        DocExport.exportExcel(data.map(l => ({
          ID_Transaksi: l.ID_Transaksi,
          Waktu_Input: Fmt.dateTime(l.Timestamp),
          Tanggal_Masuk: Fmt.ymd(l.Tanggal_Masuk) || '-',
          Tanggal_Keluar: Fmt.ymd(l.Tanggal_Keluar) || '-',
          Jenis_Transaksi: l.Jenis_Transaksi,
          Buyer: l.Buyer || '-',
          Nama_Barang: l.Nama_Barang,
          Brand: l.Brand,
          PO_Buyer: l.PO_Buyer,
          PO_Internal: l.PO_Internal,
          Warna: l.Warna,
          Size: l.Size,
          Lokator_Asal: l.Lokator_Asal,
          Lokator_Tujuan: l.Lokator_Tujuan,
          Qty_Pcs: l.Qty_Pcs,
          Kemasan_Karton: l.Kemasan_Karton,
          Satuan: l.Satuan,
          Petugas: l.Petugas_Nama,
          Keterangan: l.Keterangan || '-'
        })), 'Log_Transaksi', 'Laporan_Transaksi_WMS_Gudang.xlsx');
      }
    });

    document.getElementById('rep-btn-pdf').addEventListener('click', () => {
      const data = getFiltered();
      if (activeTab === 'stok') {
        DocExport.exportPdfTable(
          L('Laporan Stok Barang Jadi — WMS Gudang', '成品库存报表 — WMS 仓库'),
          `${L('Total Baris', '总行数')}: ${data.length}`,
          [T('tgl_masuk'), T('lokator'), T('nama_barang'), T('brand'), T('po_buyer'), T('po_internal'), T('warna'), T('size'), 'Pcs', 'Ktn', T('satuan'), T('keterangan')],
          data.map(s => [Fmt.dateShort(getTglMasuk(s)), s.Lokator, s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Warna, s.Size, s.Qty_Pcs, s.Kemasan_Karton, s.Satuan, s.Keterangan || '-']),
          'Laporan_Stok_WMS_Gudang.pdf',
          true
        );
      } else {
        DocExport.exportPdfTable(
          L('Laporan Riwayat Transaksi — WMS Gudang', '交易历史报表 — WMS 仓库'),
          `${L('Total Baris', '总行数')}: ${data.length}`,
          [L('Tgl Masuk/Keluar', '入/出库日期'), L('Waktu Input', '录入时间'), L('Jenis', '类型'), T('nama_barang'), T('po_buyer'), T('po_internal'), L('Buyer / Rute', '买家 / 路线'), 'Pcs', 'Ktn', T('petugas'), T('keterangan')],
          data.map(l => [
            l.Tanggal_Masuk ? Fmt.dateShort(l.Tanggal_Masuk) : l.Tanggal_Keluar ? Fmt.dateShort(l.Tanggal_Keluar) : '-',
            Fmt.dateTime(l.Timestamp),
            l.Jenis_Transaksi,
            `${l.Nama_Barang} (${l.Brand})`,
            l.PO_Buyer,
            l.PO_Internal,
            l.Buyer ? `${l.Lokator_Asal} -> ${l.Buyer}` : `${l.Lokator_Asal} -> ${l.Lokator_Tujuan}`,
            l.Qty_Pcs,
            l.Kemasan_Karton,
            l.Petugas_Nama,
            l.Keterangan || '-'
          ]),
          'Laporan_Riwayat_WMS_Gudang.pdf',
          true
        );
      }
    });
  }

  // --------------------------------------------------------------------------
  // 11. MASTER LOKATOR & CETAK LABEL BARCODE (A4 + THERMAL + DOC ENGINE)
  // --------------------------------------------------------------------------
  function renderMasterLokator() {
    const locs = Store.state.locators;
    const stats = Store.getDashboardStats(7);
    let selectedLoc = locs[0] || { Kode_Lokator: 'A1', Zona_Area: 'Zona A', Kode_Barcode: 'LOC-A1' };
    let search = '';

    const html = `
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="inline-flex p-1 rounded-xl bg-surface-container-low text-xs font-bold mb-2">
              <button type="button" data-go="master-lokator" class="px-3.5 py-1.5 rounded-lg bg-white text-primary-container shadow-sm">${T('nav_master_lokator')}</button>
              <button type="button" data-go="master-buyer" class="px-3.5 py-1.5 rounded-lg text-text-secondary hover:text-on-surface">${T('nav_master_buyer')}</button>
            </div>
            <div>
              <span class="font-mono text-xs text-primary-container uppercase tracking-wider">${L('Master Data', '主数据')} • ${locs.length} ${T('lokator')}</span>
              <h2 class="text-xl font-bold text-on-surface">${T('nav_master_lokator')}</h2>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-go="kartu-stok" class="px-3.5 py-2 rounded-lg bg-white border border-primary-container/40 text-primary-container text-xs font-bold hover:bg-primary-fixed/40 flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">article</span>
              ${T('nav_kartu_stok')}
            </button>
            <button type="button" id="btn-doc-bc-pdf" class="px-3.5 py-2 rounded-lg bg-white border border-border-crisp text-on-surface text-xs font-bold hover:bg-surface-container-low flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px] text-danger-red">picture_as_pdf</span>
              ${L('PDF Dokumen (DocEngine)', 'PDF 文档 (DocEngine)')}
            </button>
            <button type="button" id="btn-print-all-a4" class="px-3.5 py-2 rounded-lg bg-white border border-primary-container/30 text-primary-container text-xs font-bold hover:bg-primary-fixed/40 flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">print</span>
              ${L('Cetak Semua Label A4', '打印全部 A4 标签')} (${Store.getActiveLocators().length})
            </button>
            <button type="button" id="btn-add-loc" class="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">add</span>
              ${L('Tambah Lokator', '新增库位')}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div class="xl:col-span-7 bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden flex flex-col">
            <div class="p-3 border-b border-border-crisp">
              <input id="loc-search" type="text" placeholder="${L('Cari kode lokator atau zona...', '搜索库位代码或区域...')}" class="w-full h-10 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none" />
            </div>
            <div class="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="sticky top-0 bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <tr>
                    <th class="py-3 px-3">${T('lokator')}</th><th class="py-3 px-2">${L('Zona / Area', '区域 / 分区')}</th><th class="py-3 px-2">${L('Barcode', '条码')}</th>
                    <th class="py-3 px-2 text-right">${T('nav_stok')}</th><th class="py-3 px-2">${L('Status', '状态')}</th><th class="py-3 px-3 text-right">${T('aksi')}</th>
                  </tr>
                </thead>
                <tbody id="loc-tbody" class="divide-y divide-border-crisp"></tbody>
              </table>
            </div>
          </div>

          <div class="xl:col-span-5 bg-surface-white rounded-xl border border-border-crisp shadow-sm p-5 flex flex-col gap-4">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[11px] font-bold text-primary-container uppercase tracking-wider">${L('Pratinjau Label Barcode', '条码标签预览')}</span>
                <h3 class="font-bold text-base text-on-surface">${L('Kartu Rak & Printer Thermal', '货架卡与热敏打印')}</h3>
              </div>
              <span id="loc-prev-badge" class="px-2.5 py-1 rounded-full bg-primary-fixed text-primary-container font-mono text-xs font-bold">${Fmt.esc(selectedLoc.Kode_Lokator)}</span>
            </div>

            <div id="loc-preview-card" class="rounded-xl border-2 border-dashed border-slate-300 bg-bg-canvas p-5 flex flex-col items-center text-center gap-2"></div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="btn-prev-thermal" class="h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">receipt_long</span>
                ${L('Cetak Thermal (58/80mm)', '热敏打印 (58/80mm)')}
              </button>
              <button type="button" id="btn-prev-a4-one" class="h-11 rounded-lg border border-border-crisp bg-white hover:bg-bg-canvas text-on-surface text-xs font-bold flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">print</span>
                ${L('Cetak Kartu Ini', '打印此标签')}
              </button>
            </div>

            <div class="pt-3 border-t border-border-crisp flex flex-col gap-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-text-secondary">${L('Unduh Kartu Stok Lokator Terpilih', '下载所选库位库存卡')}</span>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" id="btn-prev-ks-pdf" class="h-10 rounded-lg border border-danger-red/40 bg-white hover:bg-danger-badge-bg text-danger-red text-xs font-bold flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[17px]">picture_as_pdf</span>
                  ${L('Kartu Stok PDF', '库存卡 PDF')}
                </button>
                <button type="button" id="btn-prev-ks-xlsx" class="h-10 rounded-lg border border-inbound-green/40 bg-white hover:bg-inbound-badge-bg text-inbound-green text-xs font-bold flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[17px]">table_view</span>
                  ${L('Kartu Stok Excel', '库存卡 Excel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    wrapDesktopShell('master-lokator', T('nav_master_lokator'), html);

    const renderPreview = () => {
      const card = document.getElementById('loc-preview-card');
      const badge = document.getElementById('loc-prev-badge');
      badge.textContent = selectedLoc.Kode_Lokator;
      const bcVal = selectedLoc.Kode_Barcode || ('LOC-' + selectedLoc.Kode_Lokator);
      card.innerHTML = `
        <div class="text-[11px] font-bold uppercase tracking-wider text-text-secondary">${Fmt.esc(selectedLoc.Zona_Area)}</div>
        <div class="text-3xl font-extrabold font-mono text-on-surface">${Fmt.esc(selectedLoc.Kode_Lokator)}</div>
        <div class="my-1 bg-white p-2 rounded-lg border border-border-crisp">${DocExport.generateQrSvgString(bcVal, 4)}</div>
        <svg id="prev-code128"></svg>
        <div class="text-[11px] text-text-secondary">${L('Scan untuk melihat isi barang & input cepat', '扫码查看库位货品并快速操作')}</div>
      `;
      if (typeof JsBarcode !== 'undefined') {
        try {
          JsBarcode('#prev-code128', bcVal, { format: 'CODE128', width: 1.6, height: 36, displayValue: true, fontSize: 11, margin: 2 });
        } catch (e) {}
      }
    };

    const renderRows = () => {
      const q = search.toLowerCase();
      const filtered = Store.state.locators.filter(l =>
        !q || (l.Kode_Lokator + ' ' + l.Zona_Area + ' ' + l.Kode_Barcode).toLowerCase().includes(q)
      );
      const tb = document.getElementById('loc-tbody');
      tb.innerHTML = filtered.map(l => {
        const qty = stats.locQty[String(l.Kode_Lokator).toUpperCase()] || 0;
        const akt = String(l.Status_Aktif).toUpperCase() === 'AKTIF';
        const isSel = selectedLoc.Kode_Lokator === l.Kode_Lokator;
        return `
          <tr class="${isSel ? 'bg-primary-fixed/40' : 'hover:bg-surface-container-low/50'}">
            <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-surface-container font-mono font-bold">${Fmt.esc(l.Kode_Lokator)}</span></td>
            <td class="py-2.5 px-2">${Fmt.esc(l.Zona_Area)}</td>
            <td class="py-2.5 px-2 font-mono text-text-secondary">${Fmt.esc(l.Kode_Barcode)}</td>
            <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(qty)} pcs</td>
            <td class="py-2.5 px-2">
              <button type="button" data-loc-toggle="${Fmt.esc(l.ID_Lokator)}"
                class="px-2 py-0.5 rounded-full text-[11px] font-bold ${akt ? 'bg-inbound-badge-bg text-inbound-badge-text' : 'bg-surface-variant text-text-secondary'}">
                ${Fmt.esc(l.Status_Aktif)}
              </button>
            </td>
            <td class="py-2.5 px-3 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-1">
                <button type="button" data-loc-ks-pdf="${Fmt.esc(l.Kode_Lokator)}" title="${L('Unduh Kartu Stok PDF', '下载库存卡 PDF')}" class="px-2 py-1 rounded-lg bg-danger-badge-bg/70 text-danger-red hover:bg-danger-badge-bg font-bold">PDF</button>
                <button type="button" data-loc-ks-xlsx="${Fmt.esc(l.Kode_Lokator)}" title="${L('Unduh Kartu Stok Excel', '下载库存卡 Excel')}" class="px-2 py-1 rounded-lg bg-inbound-badge-bg/70 text-inbound-green hover:bg-inbound-badge-bg font-bold">XLS</button>
                <button type="button" data-loc-ks-open="${Fmt.esc(l.Kode_Lokator)}" title="${L('Buka Kartu Stok', '打开库存卡')}" class="px-2 py-1 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container font-bold">${T('kartu_stok_btn')}</button>
                <button type="button" data-loc-pick="${Fmt.esc(l.Kode_Lokator)}" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container font-bold">Label</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tb.querySelectorAll('[data-loc-pick]').forEach(b => {
        b.addEventListener('click', () => {
          selectedLoc = Store.state.locators.find(l => l.Kode_Lokator === b.getAttribute('data-loc-pick')) || selectedLoc;
          renderRows();
          renderPreview();
        });
      });
      tb.querySelectorAll('[data-loc-ks-pdf]').forEach(b => {
        b.addEventListener('click', () => DocExport.exportKartuStokPdf(b.getAttribute('data-loc-ks-pdf')));
      });
      tb.querySelectorAll('[data-loc-ks-xlsx]').forEach(b => {
        b.addEventListener('click', () => DocExport.exportKartuStokExcel(b.getAttribute('data-loc-ks-xlsx')));
      });
      tb.querySelectorAll('[data-loc-ks-open]').forEach(b => {
        b.addEventListener('click', () => App.go('kartu-stok', { lokator: b.getAttribute('data-loc-ks-open') }));
      });
      tb.querySelectorAll('[data-loc-toggle]').forEach(b => {
        b.addEventListener('click', async () => {
          const res = await Api.call('lokator.toggle', { ID_Lokator: b.getAttribute('data-loc-toggle') });
          if (res.success) {
            Store.state.locators = res.data;
            Store.saveCache();
            Toast.show(res.message, 'success');
            renderRows();
          } else Toast.show(res.message, 'error');
        });
      });
    };

    renderRows();
    renderPreview();

    document.getElementById('loc-search').addEventListener('input', (e) => { search = e.target.value; renderRows(); });
    document.getElementById('btn-print-all-a4').addEventListener('click', () => DocExport.printA4BarcodeLabels(Store.getActiveLocators()));
    document.getElementById('btn-prev-a4-one').addEventListener('click', () => DocExport.printA4BarcodeLabels([selectedLoc]));
    document.getElementById('btn-prev-ks-pdf').addEventListener('click', () => DocExport.exportKartuStokPdf(selectedLoc.Kode_Lokator));
    document.getElementById('btn-prev-ks-xlsx').addEventListener('click', () => DocExport.exportKartuStokExcel(selectedLoc.Kode_Lokator));
    document.getElementById('btn-doc-bc-pdf').addEventListener('click', () => DocExport.terbitkanDokumenBarcodeResmi([]));
    document.getElementById('btn-prev-thermal').addEventListener('click', () => {
      StrukUI.pratinjau({
        kode: 'LABEL_LOKATOR',
        data: {
          KODE_LOKATOR: selectedLoc.Kode_Lokator,
          ZONA_AREA: selectedLoc.Zona_Area,
          KODE_BARCODE: selectedLoc.Kode_Barcode || ('LOC-' + selectedLoc.Kode_Lokator)
        }
      });
    });

    document.getElementById('btn-add-loc').addEventListener('click', () => {
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <h3 class="font-bold text-base">${L('Tambah Lokator Baru', '新增库位')}</h3>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="add-loc-form" class="p-4 flex flex-col gap-3">
          <div><label class="text-xs font-semibold block mb-1">${L('Kode Lokator *', '库位代码 *')}</label><input id="nl-kode" required placeholder="${L('Contoh: C1 atau Rak Ekspor 3', '例如：C1 或 出口架3')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" /></div>
          <div><label class="text-xs font-semibold block mb-1">${L('Zona / Area *', '区域 / 分区 *')}</label><input id="nl-zona" required placeholder="${L('Contoh: Zona C • Area Tambahan', '例如：C区 • 扩展区')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div><label class="text-xs font-semibold block mb-1">${L('Keterangan Kapasitas', '容量说明')}</label><input id="nl-ket" placeholder="${L('Opsional', '选填')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <button type="submit" class="h-11 rounded-xl bg-primary-container text-white font-bold text-sm">${L('Simpan Lokator', '保存库位')}</button>
        </form>
      `);
      document.getElementById('add-loc-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await Api.call('lokator.save', {
          Kode_Lokator: document.getElementById('nl-kode').value.trim(),
          Zona_Area: document.getElementById('nl-zona').value.trim(),
          Kapasitas_Keterangan: document.getElementById('nl-ket').value.trim()
        });
        if (res.success) {
          Store.state.locators = res.data;
          Store.saveCache();
          Toast.show(res.message, 'success');
          Modal.close();
          renderMasterLokator();
        } else Toast.show(res.message, 'error');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 12. MANAJEMEN AKUN, AUDIT LOG, MIGRASI & KONFIGURASI (OWNER ONLY)
  // --------------------------------------------------------------------------
  function renderManajemenUser(params) {
    params = params || {};
    let tab = params.tab || 'accounts';

    const html = `
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-surface-white p-4 rounded-xl border border-border-crisp shadow-sm">
          <div class="flex flex-wrap items-center gap-3">
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sidebar-dark text-white text-[11px] font-bold tracking-wider uppercase">
              <span class="material-symbols-outlined text-[14px]">verified_user</span> ${L('OWNER ONLY', '仅限老板')}
            </span>
            <div class="flex gap-1 bg-surface-container-low p-1 rounded-lg text-xs font-bold">
              <button type="button" data-u-tab="accounts" class="px-3 py-1.5 rounded-md ${tab === 'accounts' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">${L('Manajemen Akun', '账号管理')}</button>
              <button type="button" data-u-tab="audit" class="px-3 py-1.5 rounded-md ${tab === 'audit' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">${L('Audit Log', '审计日志')}</button>
              <button type="button" data-u-tab="sistem" class="px-3 py-1.5 rounded-md ${tab === 'sistem' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">${L('Migrasi, Printer & DocEngine', '迁移、打印与文档引擎')}</button>
            </div>
          </div>
          ${tab === 'accounts' ? `
            <button type="button" id="btn-new-user" class="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">person_add</span>
              ${L('+ Terbitkan Akun Baru', '+ 创建新账号')}
            </button>
          ` : ''}
        </div>

        <div id="owner-panel-body"></div>
      </div>
    `;

    wrapDesktopShell('manajemen-user', T('nav_manajemen_user'), html);

    const body = document.getElementById('owner-panel-body');

    if (tab === 'accounts') {
      const users = Store.state.users || [];
      body.innerHTML = `
        <div class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <th class="py-3 px-4">${L('Nama Lengkap', '姓名')}</th><th class="py-3 px-3">${L('Username', '用户名')}</th><th class="py-3 px-3">${L('Peran', '角色')}</th>
                  <th class="py-3 px-3">${L('Status', '状态')}</th><th class="py-3 px-3">${L('Login Terakhir', '最后登录')}</th><th class="py-3 px-4 text-right">${T('aksi')}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${users.map(u => {
                  const akt = String(u.Status).toUpperCase() === 'AKTIF';
                  const roleCls = u.Role === 'OWNER' ? 'bg-secondary-fixed text-on-secondary-fixed' : u.Role === 'MANAGER_GUDANG' ? 'bg-primary-fixed text-primary-container' : 'bg-surface-container text-on-surface';
                  return `
                    <tr class="hover:bg-surface-container-low/40">
                      <td class="py-3 px-4 font-bold text-on-surface">${Fmt.esc(u.Nama_Lengkap)}</td>
                      <td class="py-3 px-3 font-mono">${Fmt.esc(u.Username)}</td>
                      <td class="py-3 px-3"><span class="px-2.5 py-0.5 rounded-full font-bold ${roleCls}">${Fmt.esc(Store.roleLabel(u.Role))}</span></td>
                      <td class="py-3 px-3"><span class="px-2.5 py-0.5 rounded-full font-bold ${akt ? 'bg-inbound-badge-bg text-inbound-badge-text' : 'bg-danger-badge-bg text-danger-badge-text'}">${Fmt.esc(u.Status)}</span></td>
                      <td class="py-3 px-3 text-text-secondary">${u.Last_Login && u.Last_Login !== '-' ? Fmt.dateTime(u.Last_Login) : '-'}</td>
                      <td class="py-3 px-4 text-right whitespace-nowrap">
                        <button type="button" data-u-reset="${Fmt.esc(u.Username)}" class="px-2.5 py-1 rounded-lg text-primary-container hover:bg-primary-fixed font-bold mr-1">${L('Reset Sandi', '重置密码')}</button>
                        <button type="button" data-u-toggle="${Fmt.esc(u.Username)}" class="px-2.5 py-1 rounded-lg ${akt ? 'bg-danger-badge-bg text-danger-red' : 'bg-inbound-badge-bg text-inbound-green'} font-bold">${akt ? L('Nonaktifkan', '停用') : L('Aktifkan', '启用')}</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('btn-new-user').addEventListener('click', () => {
        Modal.open(`
          <div class="p-4 border-b border-border-crisp flex items-center justify-between">
            <h3 class="font-bold text-base">Terbitkan Akun Pengguna Baru</h3>
            <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
          </div>
          <form id="new-user-form" class="p-4 flex flex-col gap-3">
            <div><label class="text-xs font-semibold block mb-1">Nama Lengkap *</label><input id="nu-nama" required class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">Username *</label><input id="nu-user" required placeholder="huruf kecil tanpa spasi" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" /></div>
            <div>
              <label class="text-xs font-semibold block mb-1">Password Awal (min 6 karakter) *</label>
              <div class="flex gap-2">
                <input id="nu-pass" required minlength="6" class="flex-1 h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" />
                <button type="button" id="nu-gen" class="px-3 rounded-lg bg-surface-container-low text-primary-container text-xs font-bold">Acak</button>
              </div>
            </div>
            <div>
              <label class="text-xs font-semibold block mb-1">Peran *</label>
              <select id="nu-role" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                <option value="ADMIN_GUDANG">Admin Gudang</option>
                <option value="MANAGER_GUDANG">Manager Gudang</option>
                <option value="OWNER">Owner</option>
              </select>
            </div>
            <button type="submit" id="nu-submit" class="h-11 rounded-xl bg-primary-container text-white font-bold text-sm mt-1">TERBITKAN AKUN</button>
          </form>
        `);
        document.getElementById('nu-gen').addEventListener('click', () => {
          document.getElementById('nu-pass').value = 'Wms' + Math.random().toString(36).slice(2, 8).toUpperCase();
        });
        document.getElementById('new-user-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const btn = document.getElementById('nu-submit');
          btn.disabled = true;
          btn.textContent = 'Menerbitkan...';
          const res = await Api.call('user.create', {
            nama: document.getElementById('nu-nama').value.trim(),
            username: document.getElementById('nu-user').value.trim(),
            password: document.getElementById('nu-pass').value,
            role: document.getElementById('nu-role').value
          });
          if (res.success) {
            Store.state.users = res.data;
            Store.saveCache();
            Toast.show(res.message, 'success');
            Modal.close();
            renderManajemenUser({ tab: 'accounts' });
          } else {
            Toast.show(res.message, 'error');
            btn.disabled = false;
            btn.textContent = 'TERBITKAN AKUN';
          }
        });
      });

      body.querySelectorAll('[data-u-reset]').forEach(b => {
        b.addEventListener('click', async () => {
          const target = b.getAttribute('data-u-reset');
          const newPass = prompt('Masukkan password baru untuk "' + target + '" (min 6 karakter):');
          if (!newPass) return;
          const res = await Api.call('user.resetPassword', { username: target, password: newPass });
          Toast.show(res.message, res.success ? 'success' : 'error');
        });
      });

      body.querySelectorAll('[data-u-toggle]').forEach(b => {
        b.addEventListener('click', async () => {
          const target = b.getAttribute('data-u-toggle');
          const res = await Api.call('user.toggleStatus', { username: target });
          if (res.success) {
            Store.state.users = res.data;
            Store.saveCache();
            Toast.show(res.message, 'success');
            renderManajemenUser({ tab: 'accounts' });
          } else Toast.show(res.message, 'error');
        });
      });
    } else if (tab === 'audit') {
      const audits = Store.state.auditLogs || [];
      body.innerHTML = `
        <div class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden">
          <div class="p-4 border-b border-border-crisp flex items-center justify-between">
            <h3 class="font-bold text-sm">Log Audit Keamanan &amp; Perubahan Sistem</h3>
            <button type="button" id="btn-refresh-audit" class="text-xs font-bold text-primary-container hover:underline">Muat Ulang</button>
          </div>
          <div class="overflow-x-auto max-h-[540px]">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                <tr><th class="py-2.5 px-3">Waktu</th><th class="py-2.5 px-3">User</th><th class="py-2.5 px-3">Peran</th><th class="py-2.5 px-3">Aksi</th><th class="py-2.5 px-3">Detail</th></tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${!audits.length ? `<tr><td colspan="5" class="py-8 text-center text-text-secondary">Belum ada catatan audit.</td></tr>` : audits.map(a => `
                  <tr>
                    <td class="py-2 px-3 whitespace-nowrap text-text-secondary">${Fmt.dateTime(a.Timestamp)}</td>
                    <td class="py-2 px-3 font-mono font-bold">${Fmt.esc(a.Username)}</td>
                    <td class="py-2 px-3">${Fmt.esc(a.Role)}</td>
                    <td class="py-2 px-3"><span class="px-2 py-0.5 rounded bg-surface-container font-mono font-semibold">${Fmt.esc(a.Aksi)}</span></td>
                    <td class="py-2 px-3 font-mono text-[11px] text-text-secondary break-all">${Fmt.esc(a.Detail)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById('btn-refresh-audit').addEventListener('click', async () => {
        const res = await Api.call('audit.list', { limit: 200 });
        if (res.success) {
          Store.state.auditLogs = res.data;
          renderManajemenUser({ tab: 'audit' });
        }
      });
    } else {
      const r = Store.state.rahasia || {};
      body.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <!-- Migrasi Spreadsheet Lama (gas-migrasi-database) -->
          <div class="bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-3">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-primary-container">database</span>
              <h3 class="font-bold text-base">Migrasi &amp; Delta-Sync Spreadsheet Lama</h3>
            </div>
            <p class="text-xs text-text-secondary">Baca data dari spreadsheet versi lama secara read-only berbasis nama header &amp; upsert idempoten tanpa menyentuh file sumber.</p>
            <input id="mig-source" type="text" placeholder="Tempel ID atau URL Google Spreadsheet lama..." class="w-full h-11 px-3 rounded-lg bg-bg-canvas border border-border-crisp font-mono text-xs" />
            <div class="flex gap-2">
              <button type="button" id="mig-btn-scan" class="flex-1 h-10 rounded-lg border border-primary-container text-primary-container text-xs font-bold hover:bg-primary-fixed/40">1. Pindai (Dry-Run)</button>
              <button type="button" id="mig-btn-run" class="flex-1 h-10 rounded-lg bg-primary-container text-white text-xs font-bold hover:bg-primary-hover">2. Jalankan Migrasi</button>
            </div>
            <div id="mig-output" class="hidden rounded-lg bg-bg-canvas border border-border-crisp p-3 text-xs font-mono"></div>
          </div>

          <!-- Printer Thermal & Script Properties Status -->
          <div class="flex flex-col gap-4">
            <div class="bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-3">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-secondary">print</span>
                <h3 class="font-bold text-base">Printer Thermal &amp; Template Direktif</h3>
              </div>
              <p class="text-xs text-text-secondary">Sesuaikan layout struk &amp; label barcode 58mm / 80mm secara langsung tanpa mengubah kode.</p>
              <button type="button" id="btn-open-st-editor" class="h-10 px-4 rounded-lg bg-secondary text-white text-xs font-bold self-start flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">edit_note</span>
                Buka Editor Template Thermal
              </button>
            </div>

            <div class="bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-inbound-green">shield_lock</span>
                <h3 class="font-bold text-base">Status Script Properties (Tersamar)</h3>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs bg-bg-canvas p-3 rounded-lg font-mono">
                <div>Spreadsheet: <b>${Fmt.esc(r.spreadsheetId || '-')}</b></div>
                <div>Root Drive: <b>${Fmt.esc(r.rootFolderId || '-')}</b></div>
                <div>SESSION_SECRET: <b>${r.sessionSecretAda ? 'AKTIF' : 'BELUM'}</b></div>
                <div>Akses Darurat: <b>${Fmt.esc(r.emergencyUser || '-')}</b></div>
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('btn-open-st-editor').addEventListener('click', () => StrukUI.openOwnerEditor());

      const runMig = async (dryRun) => {
        const src = document.getElementById('mig-source').value.trim();
        if (!src) return Toast.show('Masukkan ID atau URL spreadsheet lama.', 'warning');
        if (!dryRun && !confirm('Jalankan migrasi nyata ke database WMS baru?')) return;
        const out = document.getElementById('mig-output');
        out.classList.remove('hidden');
        out.textContent = dryRun ? 'Memindai spreadsheet sumber...' : 'Menjalankan upsert batch...';
        const res = await Api.call(dryRun ? 'migrasi.scan' : 'migrasi.run', { sourceId: src });
        if (res.success) {
          Toast.show(res.message, 'success');
          out.innerHTML = `<div class="font-bold mb-1">${Fmt.esc(res.data.sourceName)} (${res.data.dryRun ? 'DRY-RUN' : 'SELESAI'})</div>` +
            res.data.reports.map(x => `<div>${Fmt.esc(x.sheet)}: +${x.inserted} baru, ~${x.updated} update, ${x.skipped} lewat</div>`).join('');
          if (!dryRun) App.syncBoot(true);
        } else {
          Toast.show(res.message, 'error');
          out.textContent = res.message;
        }
      };

      document.getElementById('mig-btn-scan').addEventListener('click', () => runMig(true));
      document.getElementById('mig-btn-run').addEventListener('click', () => runMig(false));
    }

    document.querySelectorAll('[data-u-tab]').forEach(b => {
      b.addEventListener('click', () => renderManajemenUser({ tab: b.getAttribute('data-u-tab') }));
    });
  }

  // --------------------------------------------------------------------------
  // 13. PERBAIKAN DATA STOK & KOREKSI / PEMBATALAN TRANSAKSI (MANAGER / OWNER)
  // --------------------------------------------------------------------------
  function renderPerbaikanData(params) {
    params = params || {};
    if (!params._preserveTab) {
      _perbaikanState.tab = params.tab === 'transaksi' ? 'transaksi' : 'stok';
    }
    let tab = _perbaikanState.tab;
    let search = _perbaikanState.search || '';
    let filterLok = _perbaikanState.filterLok || '';
    const locs = Store.getActiveLocators();

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-surface-white p-4 rounded-xl border border-border-crisp shadow-sm">
          <div>
            <span class="font-mono text-xs text-danger-red font-bold uppercase tracking-wider">${L('Manager & Owner • Audit Tercatat', '仓库经理与老板 • 已记录审计')}</span>
            <h2 class="text-lg font-bold text-on-surface">${L('Perbaikan Data yang Sudah Diinput', '修正已录入数据')}</h2>
            <p class="text-xs text-text-secondary">${L('Koreksi salah ketik identitas barang, lokator, qty/karton, atau batalkan transaksi yang keliru. Setiap perubahan tercatat di Log & Audit.', '修正货品信息、库位、数量/箱数错误，或作废错误交易。每次更改均会记录在日志和审计中。')}</p>
          </div>
          <div class="inline-flex p-1 rounded-xl bg-surface-container-low text-xs font-bold">
            <button type="button" id="fix-tab-stok" class="px-3.5 py-2 rounded-lg transition-all">${L('Koreksi Data Stok', '修正库存数据')}</button>
            <button type="button" id="fix-tab-trx" class="px-3.5 py-2 rounded-lg transition-all">${L('Koreksi / Batal Transaksi', '修正 / 作废交易')}</button>
          </div>
        </div>

        <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div class="sm:col-span-8 relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[19px]">search</span>
            <input id="fix-search" type="text" value="${Fmt.esc(search)}" placeholder="${L('Cari Nama Barang, Brand, PO Buyer, PO Internal, ID...', '搜索货品名称、品牌、买家PO、内部PO、ID...')}"
              class="w-full h-10 pl-9 pr-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container" />
          </div>
          <div class="sm:col-span-4">
            <select id="fix-lok" class="w-full h-10 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-xs font-semibold">
              <option value="">${L('Semua Lokator', '全部库位')}</option>
              ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${filterLok === l.Kode_Lokator ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="fix-list-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>
      </div>
    `;

    wrapDesktopShell('perbaikan-data', T('nav_perbaikan'), html);

    const openEditStockModal = (item) => {
      if (!item) return;
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <div>
            <span class="text-[11px] font-mono font-bold text-primary-container uppercase">${Fmt.esc(item.ID_Stok)}</span>
            <h3 class="font-bold text-base text-on-surface">Perbaiki Data Stok</h3>
          </div>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="fix-stok-form" class="p-4 flex flex-col gap-3 overflow-y-auto">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold block mb-1">Lokator *</label>
              <select id="fs-lok" required class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === item.Lokator ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="text-xs font-semibold block mb-1">Tanggal Masuk</label>
              <input id="fs-tgl" type="date" value="${Fmt.esc(Fmt.ymd(item.Tanggal_Masuk) || Fmt.ymd(item.Last_Updated))}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div><label class="text-xs font-semibold block mb-1">Nama Barang *</label><input id="fs-nama" required value="${Fmt.esc(item.Nama_Barang)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">Brand *</label><input id="fs-brand" required value="${Fmt.esc(item.Brand)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">PO Buyer *</label><input id="fs-pob" required value="${Fmt.esc(item.PO_Buyer)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" /></div>
            <div><label class="text-xs font-semibold block mb-1">PO Internal *</label><input id="fs-poi" required value="${Fmt.esc(item.PO_Internal)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" /></div>
            <div><label class="text-xs font-semibold block mb-1">Warna *</label><input id="fs-warna" required value="${Fmt.esc(item.Warna)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">Size *</label><input id="fs-size" required value="${Fmt.esc(item.Size)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div><label class="text-xs font-semibold block mb-1">Qty (pcs) *</label><input id="fs-qty" type="number" min="0" required value="${Number(item.Qty_Pcs || 0)}" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm font-bold text-center" /></div>
            <div><label class="text-xs font-semibold block mb-1">Karton *</label><input id="fs-ktn" type="number" min="0" required value="${Number(item.Kemasan_Karton || 0)}" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm font-bold text-center" /></div>
            <div>
              <label class="text-xs font-semibold block mb-1">Satuan *</label>
              <select id="fs-sat" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                ${['Pcs', 'Lusin', 'Set', 'Karton'].map(u => `<option value="${u}" ${u === (item.Satuan || 'Pcs') ? 'selected' : ''}>${u}</option>`).join('')}
              </select>
            </div>
          </div>
          <div><label class="text-xs font-semibold block mb-1">Keterangan Barang</label><input id="fs-ket" value="${Fmt.esc(item.Keterangan || '')}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div><label class="text-xs font-bold text-danger-red block mb-1">Alasan Perbaikan *</label><input id="fs-alasan" required placeholder="Misal: Salah ketik PO Buyer / salah input qty" class="w-full h-10 px-3 rounded-lg border border-danger-red/40 bg-danger-badge-bg/20 text-sm" /></div>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="Modal.close()" class="flex-1 h-11 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary">Batal</button>
            <button type="submit" id="fs-submit" class="flex-1 h-11 rounded-xl bg-primary-container text-white text-sm font-bold">Simpan Perbaikan</button>
          </div>
        </form>
      `, 'md:max-w-xl');

      document.getElementById('fix-stok-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('fs-submit');
        btn.disabled = true;
        btn.textContent = 'Menyimpan...';
        const res = await Api.call('stok.koreksi', {
          ID_Stok: item.ID_Stok,
          Lokator: document.getElementById('fs-lok').value,
          Nama_Barang: document.getElementById('fs-nama').value.trim(),
          Brand: document.getElementById('fs-brand').value.trim(),
          PO_Buyer: document.getElementById('fs-pob').value.trim(),
          PO_Internal: document.getElementById('fs-poi').value.trim(),
          Warna: document.getElementById('fs-warna').value.trim(),
          Size: document.getElementById('fs-size').value.trim(),
          Qty_Pcs: Number(document.getElementById('fs-qty').value),
          Kemasan_Karton: Number(document.getElementById('fs-ktn').value || 0),
          Satuan: document.getElementById('fs-sat').value,
          Tanggal_Masuk: document.getElementById('fs-tgl').value,
          Keterangan: document.getElementById('fs-ket').value.trim(),
          alasan: document.getElementById('fs-alasan').value.trim()
        });
        if (res.success) {
          Store.patchAfterWrite(res.data);
          Toast.show(res.message, 'success');
          Modal.close();
          renderBody();
        } else {
          Toast.show(res.message || 'Gagal memperbaiki data stok.', 'error');
          btn.disabled = false;
          btn.textContent = 'Simpan Perbaikan';
        }
      });
    };

    const openDeleteStockModal = (item) => {
      if (!item) return;
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <h3 class="font-bold text-base text-danger-red">Hapus Data Stok Salah Input</h3>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="del-stok-form" class="p-4 flex flex-col gap-3">
          <div class="rounded-xl bg-danger-badge-bg/50 border border-danger-red/30 p-3 text-xs text-danger-badge-text">
            Anda akan menghapus baris stok <b>${Fmt.esc(item.Nama_Barang)}</b> (${Fmt.num(item.Qty_Pcs)} pcs / ${Fmt.num(item.Kemasan_Karton)} ktn) di lokator <b>${Fmt.esc(item.Lokator)}</b>. Riwayat penghapusan akan tercatat di Log &amp; Audit.
          </div>
          <div>
            <label class="text-xs font-bold text-on-surface block mb-1">Alasan Penghapusan *</label>
            <input id="ds-alasan" required placeholder="Misal: Double input barang masuk" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="Modal.close()" class="flex-1 h-11 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary">Batal</button>
            <button type="submit" id="ds-submit" class="flex-1 h-11 rounded-xl bg-danger-red text-white text-sm font-bold">Ya, Hapus Stok</button>
          </div>
        </form>
      `);
      document.getElementById('del-stok-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('ds-submit');
        btn.disabled = true;
        btn.textContent = 'Menghapus...';
        const res = await Api.call('stok.hapus', {
          ID_Stok: item.ID_Stok,
          alasan: document.getElementById('ds-alasan').value.trim()
        });
        if (res.success) {
          Store.patchAfterWrite(res.data);
          Toast.show(res.message, 'success');
          Modal.close();
          renderBody();
        } else {
          Toast.show(res.message || 'Gagal menghapus stok.', 'error');
          btn.disabled = false;
          btn.textContent = 'Ya, Hapus Stok';
        }
      });
    };

    const openEditTrxModal = (tr) => {
      if (!tr) return;
      const jenis = String(tr.Jenis_Transaksi || '');
      const lockAsal = jenis === 'MASUK_PRODUKSI';
      const lockTujuan = jenis === 'KELUAR_BUYER';
      const buyers = Store.getActiveBuyers();
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <div>
            <span class="text-[11px] font-mono font-bold text-primary-container">${Fmt.esc(tr.ID_Transaksi)} • ${Fmt.esc(jenis)}</span>
            <h3 class="font-bold text-base text-on-surface">Perbaiki Transaksi &amp; Saldo Stok</h3>
          </div>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="fix-trx-form" class="p-4 flex flex-col gap-3 overflow-y-auto">
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs font-semibold block mb-1">Lokator Asal</label>
              ${lockAsal ? `<input value="PRODUKSI" disabled class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-slate-100 font-mono text-xs" />` : `
                <select id="ft-asal" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                  ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === tr.Lokator_Asal ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)}</option>`).join('')}
                </select>
              `}
            </div>
            <div>
              <label class="text-xs font-semibold block mb-1">${lockTujuan ? 'Buyer Tujuan' : 'Lokator Tujuan'}</label>
              ${lockTujuan ? `
                <input id="ft-buyer" list="ft-buyer-list" value="${Fmt.esc(tr.Buyer || '')}" placeholder="Nama Buyer..." class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold" />
                <datalist id="ft-buyer-list">${buyers.map(b => `<option value="${Fmt.esc(b.Nama_Buyer)}"></option>`).join('')}</datalist>
              ` : `
                <select id="ft-tujuan" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                  ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === tr.Lokator_Tujuan ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)}</option>`).join('')}
                </select>
              `}
            </div>
          </div>
          ${jenis === 'MASUK_PRODUKSI' ? `
            <div><label class="text-xs font-semibold block mb-1">Tanggal Masuk</label><input id="ft-tgl-masuk" type="date" value="${Fmt.esc(Fmt.ymd(tr.Tanggal_Masuk) || Fmt.ymd(tr.Timestamp))}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" /></div>
          ` : ''}
          ${jenis === 'KELUAR_BUYER' ? `
            <div><label class="text-xs font-semibold block mb-1">Tanggal Keluar</label><input id="ft-tgl-keluar" type="date" value="${Fmt.esc(Fmt.ymd(tr.Tanggal_Keluar) || Fmt.ymd(tr.Timestamp))}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" /></div>
          ` : ''}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div><label class="text-xs font-semibold block mb-1">Nama Barang *</label><input id="ft-nama" required value="${Fmt.esc(tr.Nama_Barang)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">Brand *</label><input id="ft-brand" required value="${Fmt.esc(tr.Brand)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">PO Buyer *</label><input id="ft-pob" required value="${Fmt.esc(tr.PO_Buyer)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" /></div>
            <div><label class="text-xs font-semibold block mb-1">PO Internal *</label><input id="ft-poi" required value="${Fmt.esc(tr.PO_Internal)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" /></div>
            <div><label class="text-xs font-semibold block mb-1">Warna *</label><input id="ft-warna" required value="${Fmt.esc(tr.Warna)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">Size *</label><input id="ft-size" required value="${Fmt.esc(tr.Size)}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div><label class="text-xs font-semibold block mb-1">Qty (pcs) *</label><input id="ft-qty" type="number" min="1" required value="${Number(tr.Qty_Pcs || 1)}" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm font-bold text-center" /></div>
            <div><label class="text-xs font-semibold block mb-1">Karton *</label><input id="ft-ktn" type="number" min="0" required value="${Number(tr.Kemasan_Karton || 0)}" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm font-bold text-center" /></div>
            <div>
              <label class="text-xs font-semibold block mb-1">Satuan *</label>
              <select id="ft-sat" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                ${['Pcs', 'Lusin', 'Set', 'Karton'].map(u => `<option value="${u}" ${u === (tr.Satuan || 'Pcs') ? 'selected' : ''}>${u}</option>`).join('')}
              </select>
            </div>
          </div>
          <div><label class="text-xs font-semibold block mb-1">Keterangan</label><input id="ft-ket" value="${Fmt.esc(tr.Keterangan || '')}" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div><label class="text-xs font-bold text-danger-red block mb-1">Alasan Koreksi *</label><input id="ft-alasan" required placeholder="Misal: Salah jumlah pcs pada input awal" class="w-full h-10 px-3 rounded-lg border border-danger-red/40 bg-danger-badge-bg/20 text-sm" /></div>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="Modal.close()" class="flex-1 h-11 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary">Batal</button>
            <button type="submit" id="ft-submit" class="flex-1 h-11 rounded-xl bg-primary-container text-white text-sm font-bold">Simpan Koreksi</button>
          </div>
        </form>
      `, 'md:max-w-xl');

      document.getElementById('fix-trx-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('ft-submit');
        btn.disabled = true;
        btn.textContent = 'Menyimpan...';
        const buyerEl = document.getElementById('ft-buyer');
        const tglMasukEl = document.getElementById('ft-tgl-masuk');
        const tglKeluarEl = document.getElementById('ft-tgl-keluar');
        const res = await Api.call('trx.koreksi', {
          ID_Transaksi: tr.ID_Transaksi,
          Lokator_Asal: lockAsal ? 'PRODUKSI' : document.getElementById('ft-asal').value,
          Lokator_Tujuan: lockTujuan ? 'BUYER' : document.getElementById('ft-tujuan').value,
          Buyer: buyerEl ? buyerEl.value.trim() : undefined,
          Tanggal_Masuk: tglMasukEl ? tglMasukEl.value : undefined,
          Tanggal_Keluar: tglKeluarEl ? tglKeluarEl.value : undefined,
          Nama_Barang: document.getElementById('ft-nama').value.trim(),
          Brand: document.getElementById('ft-brand').value.trim(),
          PO_Buyer: document.getElementById('ft-pob').value.trim(),
          PO_Internal: document.getElementById('ft-poi').value.trim(),
          Warna: document.getElementById('ft-warna').value.trim(),
          Size: document.getElementById('ft-size').value.trim(),
          Qty_Pcs: Number(document.getElementById('ft-qty').value),
          Kemasan_Karton: Number(document.getElementById('ft-ktn').value || 0),
          Satuan: document.getElementById('ft-sat').value,
          Keterangan: document.getElementById('ft-ket').value.trim(),
          alasan: document.getElementById('ft-alasan').value.trim()
        });
        if (res.success) {
          Store.patchAfterWrite(res.data);
          Toast.show(res.message, 'success');
          Modal.close();
          renderBody();
        } else {
          Toast.show(res.message || 'Gagal mengoreksi transaksi.', 'error');
          btn.disabled = false;
          btn.textContent = 'Simpan Koreksi';
        }
      });
    };

    const openVoidTrxModal = (tr) => {
      if (!tr) return;
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <h3 class="font-bold text-base text-danger-red">Batalkan Transaksi ${Fmt.esc(tr.ID_Transaksi)}</h3>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="void-trx-form" class="p-4 flex flex-col gap-3">
          <div class="rounded-xl bg-danger-badge-bg/50 border border-danger-red/30 p-3 text-xs text-danger-badge-text">
            Transaksi <b>${Fmt.esc(tr.Jenis_Transaksi)}</b> (${Fmt.esc(tr.Nama_Barang)} • ${Fmt.num(tr.Qty_Pcs)} pcs • ${Fmt.esc(tr.Lokator_Asal)} → ${Fmt.esc(tr.Lokator_Tujuan)}) akan dibatalkan dan saldo stok otomatis dikembalikan.
          </div>
          <div><label class="text-xs font-bold block mb-1">Alasan Pembatalan *</label><input id="vt-alasan" required placeholder="Misal: Salah input transaksi ganda" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div class="flex gap-2">
            <button type="button" onclick="Modal.close()" class="flex-1 h-11 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary">Tutup</button>
            <button type="submit" id="vt-submit" class="flex-1 h-11 rounded-xl bg-danger-red text-white text-sm font-bold">Batalkan Transaksi</button>
          </div>
        </form>
      `);
      document.getElementById('void-trx-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('vt-submit');
        btn.disabled = true;
        btn.textContent = 'Memproses...';
        const res = await Api.call('trx.batal', {
          ID_Transaksi: tr.ID_Transaksi,
          alasan: document.getElementById('vt-alasan').value.trim()
        });
        if (res.success) {
          Store.patchAfterWrite(res.data);
          Toast.show(res.message, 'success');
          Modal.close();
          renderBody();
        } else {
          Toast.show(res.message || 'Gagal membatalkan transaksi.', 'error');
          btn.disabled = false;
          btn.textContent = 'Batalkan Transaksi';
        }
      });
    };

    const renderBody = () => {
      const bStok = document.getElementById('fix-tab-stok');
      const bTrx = document.getElementById('fix-tab-trx');
      bStok.className = tab === 'stok' ? 'px-3.5 py-2 rounded-lg bg-white text-primary-container shadow-sm' : 'px-3.5 py-2 rounded-lg text-text-secondary';
      bTrx.className = tab === 'transaksi' ? 'px-3.5 py-2 rounded-lg bg-white text-primary-container shadow-sm' : 'px-3.5 py-2 rounded-lg text-text-secondary';

      const wrap = document.getElementById('fix-list-wrap');
      const q = search.toLowerCase();

      if (tab === 'stok') {
        const rows = Store.state.stock.filter(s => {
          if (filterLok && s.Lokator !== filterLok) return false;
          if (q && ![s.ID_Stok, s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Warna, s.Size, s.Lokator].join(' ').toLowerCase().includes(q)) return false;
          return true;
        });

        if (!rows.length) {
          wrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">Tidak ada data stok yang sesuai filter.</div>`;
          return;
        }

        wrap.innerHTML = `
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <th class="py-3 px-3">Lokator</th><th class="py-3 px-3">Barang / Brand</th><th class="py-3 px-2">PO Buyer / Int</th>
                  <th class="py-3 px-2">Warna / Size</th><th class="py-3 px-2 text-right">Qty</th><th class="py-3 px-2 text-right">Karton</th>
                  <th class="py-3 px-3">Keterangan</th><th class="py-3 px-3 text-right">Perbaikan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${rows.map(s => `
                  <tr class="hover:bg-surface-container-low/40">
                    <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono font-bold">${Fmt.esc(s.Lokator)}</span></td>
                    <td class="py-2.5 px-3"><div class="font-bold text-on-surface">${Fmt.esc(s.Nama_Barang)}</div><div class="text-text-secondary">${Fmt.esc(s.Brand)}</div></td>
                    <td class="py-2.5 px-2 font-mono">${Fmt.esc(s.PO_Buyer)}<div class="text-text-secondary">${Fmt.esc(s.PO_Internal)}</div></td>
                    <td class="py-2.5 px-2">${Fmt.esc(s.Warna)} / <b>${Fmt.esc(s.Size)}</b></td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(s.Qty_Pcs)} ${Fmt.esc(s.Satuan)}</td>
                    <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(s.Kemasan_Karton)}</td>
                    <td class="py-2.5 px-3 text-text-secondary max-w-[180px] truncate">${Fmt.esc(s.Keterangan || '-')}</td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">
                      <button type="button" data-edit-stok="${Fmt.esc(s.ID_Stok)}" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container font-bold mr-1">Edit</button>
                      <button type="button" data-del-stok="${Fmt.esc(s.ID_Stok)}" class="px-2.5 py-1 rounded-lg bg-danger-badge-bg text-danger-red font-bold">Hapus</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="md:hidden divide-y divide-border-crisp">
            ${rows.map(s => `
              <div class="p-3.5 flex flex-col gap-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="font-bold text-sm text-on-surface">${Fmt.esc(s.Nama_Barang)} (${Fmt.esc(s.Brand)})</div>
                    <div class="text-xs font-mono text-text-secondary">${Fmt.esc(s.PO_Buyer)} • ${Fmt.esc(s.Warna)}/${Fmt.esc(s.Size)}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono text-xs font-bold">${Fmt.esc(s.Lokator)}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold tabular-nums">${Fmt.num(s.Qty_Pcs)} ${Fmt.esc(s.Satuan)} • ${Fmt.num(s.Kemasan_Karton)} ktn</span>
                  <div class="flex gap-1.5">
                    <button type="button" data-edit-stok="${Fmt.esc(s.ID_Stok)}" class="px-3 py-1.5 rounded-lg bg-primary-fixed text-primary-container text-xs font-bold">Edit</button>
                    <button type="button" data-del-stok="${Fmt.esc(s.ID_Stok)}" class="px-3 py-1.5 rounded-lg bg-danger-badge-bg text-danger-red text-xs font-bold">Hapus</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `;

        wrap.querySelectorAll('[data-edit-stok]').forEach(b => {
          b.addEventListener('click', () => openEditStockModal(Store.state.stock.find(x => x.ID_Stok === b.getAttribute('data-edit-stok'))));
        });
        wrap.querySelectorAll('[data-del-stok]').forEach(b => {
          b.addEventListener('click', () => openDeleteStockModal(Store.state.stock.find(x => x.ID_Stok === b.getAttribute('data-del-stok'))));
        });
      } else {
        const rows = Store.state.logs.filter(l => {
          if (filterLok && l.Lokator_Asal !== filterLok && l.Lokator_Tujuan !== filterLok) return false;
          if (q && ![l.ID_Transaksi, l.Jenis_Transaksi, l.Nama_Barang, l.Brand, l.PO_Buyer, l.PO_Internal, l.Lokator_Asal, l.Lokator_Tujuan, l.Petugas_Nama, l.Keterangan].join(' ').toLowerCase().includes(q)) return false;
          return true;
        }).slice(0, 100);

        if (!rows.length) {
          wrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">Tidak ada riwayat transaksi yang sesuai filter.</div>`;
          return;
        }

        const canCorrect = (l) => ['MASUK_PRODUKSI', 'KELUAR_BUYER', 'PINDAH_LOKASI'].includes(l.Jenis_Transaksi) && String(l.Keterangan || '').indexOf('[DIBATALKAN') === -1;

        wrap.innerHTML = `
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <th class="py-3 px-3">Waktu / ID</th><th class="py-3 px-2">Jenis</th><th class="py-3 px-3">Barang / PO</th>
                  <th class="py-3 px-2">Rute</th><th class="py-3 px-2 text-right">Qty</th><th class="py-3 px-3">Keterangan</th>
                  <th class="py-3 px-3 text-right">Perbaikan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${rows.map(l => {
                  const okEdit = canCorrect(l);
                  return `
                    <tr class="hover:bg-surface-container-low/40">
                      <td class="py-2.5 px-3 whitespace-nowrap"><div class="text-text-secondary">${Fmt.dateTime(l.Timestamp)}</div><div class="font-mono text-[11px]">${Fmt.esc(l.ID_Transaksi)}</div></td>
                      <td class="py-2.5 px-2">${Fmt.trxBadge(l.Jenis_Transaksi)}</td>
                      <td class="py-2.5 px-3"><div class="font-bold text-on-surface">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</div><div class="font-mono text-text-secondary">${Fmt.esc(l.PO_Buyer)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)}</div></td>
                      <td class="py-2.5 px-2 font-mono">${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)}<div class="font-normal text-text-secondary">${Fmt.num(l.Kemasan_Karton)} ktn</div></td>
                      <td class="py-2.5 px-3 text-text-secondary max-w-[200px] truncate">${Fmt.esc(l.Keterangan || '-')}</td>
                      <td class="py-2.5 px-3 text-right whitespace-nowrap">
                        ${okEdit ? `
                          <button type="button" data-edit-trx="${Fmt.esc(l.ID_Transaksi)}" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container font-bold mr-1">Edit</button>
                          <button type="button" data-void-trx="${Fmt.esc(l.ID_Transaksi)}" class="px-2.5 py-1 rounded-lg bg-danger-badge-bg text-danger-red font-bold">Batalkan</button>
                        ` : `<span class="text-[11px] text-text-secondary italic">Terkunci</span>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="md:hidden divide-y divide-border-crisp">
            ${rows.map(l => {
              const okEdit = canCorrect(l);
              return `
                <div class="p-3.5 flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2">
                    ${Fmt.trxBadge(l.Jenis_Transaksi)}
                    <span class="text-[11px] text-text-secondary">${Fmt.dateTime(l.Timestamp)}</span>
                  </div>
                  <div class="font-bold text-sm text-on-surface">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</div>
                  <div class="text-xs font-mono text-text-secondary">${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)} • ${Fmt.esc(l.PO_Buyer)} • ${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)}</div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs text-text-secondary truncate">${Fmt.esc(l.Keterangan || '-')}</span>
                    ${okEdit ? `
                      <div class="flex gap-1.5 shrink-0">
                        <button type="button" data-edit-trx="${Fmt.esc(l.ID_Transaksi)}" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container text-xs font-bold">Edit</button>
                        <button type="button" data-void-trx="${Fmt.esc(l.ID_Transaksi)}" class="px-2.5 py-1 rounded-lg bg-danger-badge-bg text-danger-red text-xs font-bold">Batalkan</button>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;

        wrap.querySelectorAll('[data-edit-trx]').forEach(b => {
          b.addEventListener('click', () => openEditTrxModal(Store.state.logs.find(x => x.ID_Transaksi === b.getAttribute('data-edit-trx'))));
        });
        wrap.querySelectorAll('[data-void-trx]').forEach(b => {
          b.addEventListener('click', () => openVoidTrxModal(Store.state.logs.find(x => x.ID_Transaksi === b.getAttribute('data-void-trx'))));
        });
      }
    };

    _activeRefreshFn = () => renderBody();
    renderBody();

    document.getElementById('fix-tab-stok').addEventListener('click', () => { tab = 'stok'; _perbaikanState.tab = 'stok'; renderBody(); });
    document.getElementById('fix-tab-trx').addEventListener('click', () => { tab = 'transaksi'; _perbaikanState.tab = 'transaksi'; renderBody(); });
    document.getElementById('fix-search').addEventListener('input', (e) => { search = e.target.value; _perbaikanState.search = search; renderBody(); });
    document.getElementById('fix-lok').addEventListener('change', (e) => { filterLok = e.target.value; _perbaikanState.filterLok = filterLok; renderBody(); });

    if (params.idStok) {
      const target = Store.state.stock.find(s => s.ID_Stok === params.idStok);
      if (target) openEditStockModal(target);
    } else if (params.idTrx) {
      const targetTr = Store.state.logs.find(l => l.ID_Transaksi === params.idTrx);
      if (targetTr) openEditTrxModal(targetTr);
    }
  }

  // --------------------------------------------------------------------------
  // 14. LAPORAN BARANG KELUAR (KHUSUS KELUAR BUYER + EXCEL / PDF EXPORT)
  // --------------------------------------------------------------------------
  function renderLaporanKeluar() {
    const filters = _keluarFilters;
    const pageSize = 25;

    const allOut = () => Store.state.logs.filter(l => l.Jenis_Transaksi === 'KELUAR_BUYER');
    const getTglKeluar = (l) => Fmt.ymd(l.Tanggal_Keluar) || Fmt.ymd(l.Timestamp);
    const norm = (v) => String(v === undefined || v === null ? '' : v).trim();

    const getLists = () => {
      const out = allOut();
      return {
        locs: Store.getDistinctField(Store.state.locators, 'Kode_Lokator'),
        brands: Store.getDistinctField(out, 'Brand'),
        poBuyers: Store.getDistinctField(out, 'PO_Buyer'),
        poInternals: Store.getDistinctField(out, 'PO_Internal'),
        buyersList: Store.getDistinctField(
          (Store.state.buyers || []).map(b => ({ Buyer: b.Nama_Buyer })).concat(out),
          'Buyer'
        )
      };
    };

    const lists = getLists();
    const optHtml = (prefix, arr, cur) =>
      `<option value="">${prefix}: ${T('all')}</option>` +
      arr.map(x => `<option value="${Fmt.esc(x)}" ${cur === x ? 'selected' : ''}>${Fmt.esc(x)}</option>`).join('');

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span class="font-mono text-xs text-outbound-orange font-bold uppercase tracking-wider">${L('Pengiriman ke Buyer', '发往买家出库')}</span>
            <h2 class="text-xl font-bold text-on-surface">${T('nav_laporan_keluar')}</h2>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="outrep-btn-excel" class="px-3.5 py-2 rounded-lg bg-white border border-inbound-green/40 text-inbound-green hover:bg-inbound-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">table_view</span>
              ${T('export_excel')}
            </button>
            <button type="button" id="outrep-btn-pdf" class="px-3.5 py-2 rounded-lg bg-white border border-danger-red/40 text-danger-red hover:bg-danger-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              ${T('export_pdf')}
            </button>
          </div>
        </div>

        <div id="outrep-kpi" class="grid grid-cols-2 sm:grid-cols-4 gap-3"></div>

        <!-- Filter Bar -->
        <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[20px]">search</span>
            <input id="outrep-search" type="text" value="${Fmt.esc(filters.q)}" placeholder="${L('Cari Barang, Buyer, PO Buyer, PO Internal, Surat Jalan...', '搜索货品、买家、买家PO、内部PO、送货单...')}"
              class="w-full h-10 pl-10 pr-4 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-outbound-orange" />
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
            <select id="ok-buyer" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('buyer'), lists.buyersList, filters.buyer)}
            </select>
            <select id="ok-lok" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('lokator'), lists.locs, filters.lokator)}
            </select>
            <select id="ok-brand" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              ${optHtml(T('brand'), lists.brands, filters.brand)}
            </select>
            <select id="ok-pob" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold font-mono">
              ${optHtml(T('po_buyer'), lists.poBuyers, filters.poBuyer)}
            </select>
            <select id="ok-poi" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold font-mono">
              ${optHtml(T('po_internal'), lists.poInternals, filters.poInternal)}
            </select>
            <input id="ok-from" type="date" value="${Fmt.esc(filters.from)}" title="${L('Dari Tanggal Keluar', '出库开始日期')}" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" />
            <input id="ok-to" type="date" value="${Fmt.esc(filters.to)}" title="${L('Sampai Tanggal Keluar', '出库结束日期')}" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" />
            <button type="button" id="ok-reset" class="h-9 px-2 rounded-lg text-outbound-orange font-bold hover:bg-danger-badge-bg/40">${T('reset_filter')}</button>
          </div>
        </div>

        <div id="outrep-table-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>
      </div>
    `;

    wrapDesktopShell('laporan-keluar', T('nav_laporan_keluar'), html);

    const syncDropdowns = () => {
      const fresh = getLists();
      const map = [
        ['ok-buyer', T('buyer'), fresh.buyersList, filters.buyer],
        ['ok-lok', T('lokator'), fresh.locs, filters.lokator],
        ['ok-brand', T('brand'), fresh.brands, filters.brand],
        ['ok-pob', T('po_buyer'), fresh.poBuyers, filters.poBuyer],
        ['ok-poi', T('po_internal'), fresh.poInternals, filters.poInternal]
      ];
      map.forEach(([id, prefix, arr, cur]) => {
        const el = document.getElementById(id);
        if (!el || document.activeElement === el) return;
        const nextHtml = optHtml(prefix, arr, cur);
        if (el.innerHTML !== nextHtml) {
          el.innerHTML = nextHtml;
          el.value = cur;
        }
      });
    };

    const getFiltered = () => {
      const q = filters.q.trim().toLowerCase();
      return allOut().filter(l => {
        if (filters.buyer && norm(l.Buyer) !== filters.buyer) return false;
        if (filters.lokator && norm(l.Lokator_Asal) !== filters.lokator) return false;
        if (filters.brand && norm(l.Brand) !== filters.brand) return false;
        if (filters.poBuyer && norm(l.PO_Buyer) !== filters.poBuyer) return false;
        if (filters.poInternal && norm(l.PO_Internal) !== filters.poInternal) return false;
        const dStr = getTglKeluar(l);
        if (filters.from && dStr < filters.from) return false;
        if (filters.to && dStr > filters.to) return false;
        if (q && ![l.ID_Transaksi, l.Buyer, l.Nama_Barang, l.Brand, l.PO_Buyer, l.PO_Internal, l.Lokator_Asal, l.Petugas_Nama, l.Keterangan].join(' ').toLowerCase().includes(q)) return false;
        return true;
      });
    };

    const renderTable = (fromSync) => {
      const wrap = document.getElementById('outrep-table-wrap');
      const kpiEl = document.getElementById('outrep-kpi');
      if (!wrap || !kpiEl) return;

      if (fromSync) syncDropdowns();

      const rows = getFiltered();
      const activeRows = rows.filter(r => String(r.Keterangan || '').indexOf('[DIBATALKAN') === -1);
      const totPcs = activeRows.reduce((a, b) => a + Number(b.Qty_Pcs || 0), 0);
      const totKtn = activeRows.reduce((a, b) => a + Number(b.Kemasan_Karton || 0), 0);
      const buyerCount = new Set(activeRows.map(r => String(r.Buyer || '').trim()).filter(Boolean)).size;

      kpiEl.innerHTML = `
        <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Total Transaksi', '总出库笔数')}</div>
          <div class="font-mono text-xl font-bold text-on-surface mt-0.5 tabular-nums">${Fmt.num(activeRows.length)}</div>
        </div>
        <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Total Qty Keluar', '出库总数量')}</div>
          <div class="font-mono text-xl font-bold text-outbound-orange mt-0.5 tabular-nums">${Fmt.num(totPcs)} <span class="text-xs font-normal text-text-secondary">pcs</span></div>
        </div>
        <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Total Kemasan', '总包装箱数')}</div>
          <div class="font-mono text-xl font-bold text-secondary mt-0.5 tabular-nums">${Fmt.num(totKtn)} <span class="text-xs font-normal text-text-secondary">${L('ktn', '箱')}</span></div>
        </div>
        <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
          <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Buyer Terlayani', '服务买家数')}</div>
          <div class="font-mono text-xl font-bold text-primary-container mt-0.5 tabular-nums">${Fmt.num(buyerCount)}</div>
        </div>
      `;

      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      if (_keluarState.page > totalPages) _keluarState.page = totalPages;
      const page = _keluarState.page;
      const slice = rows.slice((page - 1) * pageSize, page * pageSize);

      if (!rows.length) {
        wrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">${L('Belum ada data barang keluar sesuai filter.', '没有符合筛选条件的出库记录。')}</div>`;
        return;
      }

      const isMgr = Store.isManagerOrOwner();

      wrap.innerHTML = `
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider border-b border-border-crisp">
                <th class="py-3 px-3">${T('tgl_keluar')}</th><th class="py-3 px-3">${T('buyer')}</th><th class="py-3 px-3">${T('nama_barang')}</th>
                <th class="py-3 px-2">${L('PO Buyer / Int', '买家PO / 内部PO')}</th><th class="py-3 px-2">${L('Lokator Asal', '源库位')}</th><th class="py-3 px-2 text-right">${L('Qty', '数量')}</th>
                <th class="py-3 px-2 text-right">${T('karton')}</th><th class="py-3 px-2">${T('petugas')}</th><th class="py-3 px-3">${L('Surat Jalan / Ket', '送货单 / 备注')}</th>
                <th class="py-3 px-2 text-right">${T('aksi')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-crisp">
              ${slice.map((l, idx) => {
                const isVoid = String(l.Keterangan || '').indexOf('[DIBATALKAN') > -1;
                return `
                  <tr class="${isVoid ? 'opacity-55 bg-slate-50' : 'hover:bg-surface-container-low/50'}">
                    <td class="py-2.5 px-3 whitespace-nowrap">
                      <div class="font-mono font-bold text-on-surface">${Fmt.dateShort(getTglKeluar(l))}</div>
                      <div class="text-[11px] text-text-secondary">${Fmt.dateTime(l.Timestamp)}</div>
                    </td>
                    <td class="py-2.5 px-3 font-bold text-outbound-orange">${Fmt.esc(l.Buyer || '-')}</td>
                    <td class="py-2.5 px-3 font-semibold text-on-surface">${Fmt.esc(l.Nama_Barang)} <span class="text-text-secondary font-normal">(${Fmt.esc(l.Brand)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)})</span></td>
                    <td class="py-2.5 px-2 font-mono"><div>${Fmt.esc(l.PO_Buyer)}</div><div class="text-[11px] text-text-secondary">${Fmt.esc(l.PO_Internal)}</div></td>
                    <td class="py-2.5 px-2"><span class="px-2 py-0.5 rounded bg-surface-container font-mono font-bold">${Fmt.esc(l.Lokator_Asal)}</span></td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)}</td>
                    <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(l.Kemasan_Karton)}</td>
                    <td class="py-2.5 px-2">${Fmt.esc(l.Petugas_Nama)}</td>
                    <td class="py-2.5 px-3 text-text-secondary">${Fmt.esc(l.Keterangan || '-')}</td>
                    <td class="py-2.5 px-2 text-right whitespace-nowrap">
                      <button type="button" data-ok-print="${idx}" class="px-2 py-1 rounded bg-surface-container-low text-primary-container font-bold">${T('receipt_btn')}</button>
                      ${isMgr && !isVoid ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'transaksi', idTrx: '${Fmt.esc(l.ID_Transaksi)}' })" class="px-2 py-1 rounded bg-primary-fixed text-primary-container font-bold ml-1">${T('fix')}</button>` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="md:hidden divide-y divide-border-crisp">
          ${slice.map((l, idx) => `
            <div class="p-3.5 flex flex-col gap-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-xs text-outbound-orange">${Fmt.esc(l.Buyer || T('buyer'))}</span>
                <span class="text-[11px] font-mono text-text-secondary">${Fmt.dateShort(getTglKeluar(l))}</span>
              </div>
              <div class="font-bold text-sm text-on-surface">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</div>
              <div class="text-xs font-mono text-text-secondary">${L('Dari', '自')} ${Fmt.esc(l.Lokator_Asal)} • ${Fmt.esc(l.PO_Buyer)} / ${Fmt.esc(l.PO_Internal)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)}</div>
              <div class="flex items-center justify-between text-xs pt-1">
                <span class="font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)} (${Fmt.num(l.Kemasan_Karton)} ${L('ktn', '箱')})</span>
                <button type="button" data-ok-print="${idx}" class="px-2.5 py-1 rounded bg-surface-container-low text-primary-container font-bold">${T('receipt_btn')}</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="px-4 py-3 bg-bg-canvas border-t border-border-crisp flex items-center justify-between text-xs">
          <span class="text-text-secondary">${L('Menampilkan', '显示')} ${slice.length} ${L('dari', '/ 共')} ${rows.length} ${L('transaksi keluar', '条出库记录')}</span>
          <div class="flex gap-1">
            <button type="button" id="ok-prev" class="px-2.5 py-1 rounded border border-border-crisp bg-white font-semibold" ${page <= 1 ? 'disabled' : ''}>←</button>
            <span class="px-2.5 py-1 font-mono font-bold">${page} / ${totalPages}</span>
            <button type="button" id="ok-next" class="px-2.5 py-1 rounded border border-border-crisp bg-white font-semibold" ${page >= totalPages ? 'disabled' : ''}>→</button>
          </div>
        </div>
      `;

      wrap.querySelectorAll('[data-ok-print]').forEach(b => {
        b.addEventListener('click', () => {
          const tr = slice[Number(b.getAttribute('data-ok-print'))];
          StrukUI.pratinjau({
            kode: 'BUKTI_TRANSAKSI',
            data: {
              JENIS_TRANSAKSI: tr.Jenis_Transaksi,
              ID_TRANSAKSI: tr.ID_Transaksi,
              TANGGAL: Fmt.dateShort(getTglKeluar(tr)),
              PETUGAS: tr.Petugas_Nama,
              NAMA_BARANG: tr.Nama_Barang,
              BRAND: tr.Brand,
              PO_BUYER: tr.PO_Buyer,
              PO_INTERNAL: tr.PO_Internal,
              WARNA: tr.Warna,
              SIZE: tr.Size,
              LOKATOR_ASAL: tr.Lokator_Asal,
              LOKATOR_TUJUAN: tr.Buyer ? ('BUYER: ' + tr.Buyer) : tr.Lokator_Tujuan,
              QTY_PCS: tr.Qty_Pcs,
              SATUAN: tr.Satuan,
              KEMASAN_KARTON: tr.Kemasan_Karton,
              KETERANGAN: tr.Keterangan || '-',
              URL_VERIFIKASI: window.location.origin + '#trx=' + tr.ID_Transaksi
            }
          });
        });
      });

      document.getElementById('ok-prev').addEventListener('click', () => { if (_keluarState.page > 1) { _keluarState.page--; renderTable(); } });
      document.getElementById('ok-next').addEventListener('click', () => { if (_keluarState.page < totalPages) { _keluarState.page++; renderTable(); } });
    };

    _activeRefreshFn = () => renderTable(true);
    renderTable(false);

    let _okTimer = null;
    document.getElementById('outrep-search').addEventListener('input', (e) => {
      filters.q = e.target.value;
      _keluarState.page = 1;
      if (_okTimer) clearTimeout(_okTimer);
      _okTimer = setTimeout(() => renderTable(), 100);
    });

    const bindOk = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', (e) => { filters[key] = e.target.value; _keluarState.page = 1; renderTable(); });
    };
    bindOk('ok-buyer', 'buyer');
    bindOk('ok-lok', 'lokator');
    bindOk('ok-brand', 'brand');
    bindOk('ok-pob', 'poBuyer');
    bindOk('ok-poi', 'poInternal');
    bindOk('ok-from', 'from');
    bindOk('ok-to', 'to');

    document.getElementById('ok-reset').addEventListener('click', () => {
      Object.keys(filters).forEach(k => filters[k] = '');
      ['outrep-search', 'ok-buyer', 'ok-lok', 'ok-brand', 'ok-pob', 'ok-poi', 'ok-from', 'ok-to'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      _keluarState.page = 1;
      renderTable();
    });

    document.getElementById('outrep-btn-excel').addEventListener('click', () => {
      const data = getFiltered();
      DocExport.exportExcel(data.map(l => ({
        Tanggal_Keluar: getTglKeluar(l),
        Waktu_Input: Fmt.dateTime(l.Timestamp),
        ID_Transaksi: l.ID_Transaksi,
        Buyer: l.Buyer || '-',
        Nama_Barang: l.Nama_Barang,
        Brand: l.Brand,
        PO_Buyer: l.PO_Buyer,
        PO_Internal: l.PO_Internal,
        Warna: l.Warna,
        Size: l.Size,
        Lokator_Asal: l.Lokator_Asal,
        Qty_Pcs: l.Qty_Pcs,
        Kemasan_Karton: l.Kemasan_Karton,
        Satuan: l.Satuan,
        Petugas: l.Petugas_Nama,
        Keterangan: l.Keterangan || '-'
      })), 'Barang_Keluar', 'Laporan_Barang_Keluar_WMS.xlsx');
    });

    document.getElementById('outrep-btn-pdf').addEventListener('click', () => {
      const data = getFiltered();
      DocExport.exportPdfTable(
        'Laporan Barang Keluar ke Buyer — WMS Gudang',
        `Total Transaksi: ${data.length}`,
        ['Tgl Keluar', 'Buyer', 'Barang', 'Brand', 'PO Buyer', 'PO Int', 'Warna/Size', 'Asal', 'Pcs', 'Ktn', 'Petugas', 'Ket'],
        data.map(l => [
          Fmt.dateShort(getTglKeluar(l)),
          l.Buyer || '-',
          l.Nama_Barang,
          l.Brand,
          l.PO_Buyer,
          l.PO_Internal,
          `${l.Warna}/${l.Size}`,
          l.Lokator_Asal,
          l.Qty_Pcs,
          l.Kemasan_Karton,
          l.Petugas_Nama,
          l.Keterangan || '-'
        ]),
        'Laporan_Barang_Keluar_WMS.pdf',
        true
      );
    });
  }

  // --------------------------------------------------------------------------
  // 14B. KARTU STOK PER LOKATOR (PRATINJAU + UNDUH PDF / EXCEL PER LOKATOR & MASSAL)
  // --------------------------------------------------------------------------
  function renderKartuStok(params) {
    params = params || {};
    const locs = Store.state.locators || [];
    if (params.lokator) {
      _kartuState.lokator = params.lokator;
    } else if (!_kartuState.lokator && locs.length) {
      _kartuState.lokator = locs[0].Kode_Lokator;
    }

    const activeLogs = () => _kartuState.fullLogs || Store.state.logs || [];

    const html = `
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span class="font-mono text-xs text-primary-container font-bold uppercase tracking-wider">${L('Bin Card / Stock Card per Rak', '按库位查看与导出库存卡')}</span>
            <h2 class="text-xl font-bold text-on-surface">${T('nav_kartu_stok')}</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="ks-load-full" class="px-3 py-2 rounded-lg bg-white border border-border-crisp text-on-surface hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[17px]">history</span>
              <span id="ks-load-full-txt">${L('Muat Riwayat Lengkap', '加载完整历史')}</span>
            </button>
            <button type="button" id="ks-all-excel" class="px-3.5 py-2 rounded-lg bg-white border border-inbound-green/40 text-inbound-green hover:bg-inbound-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">table_view</span>
              ${L('Unduh Semua (Excel)', '全部导出 (Excel)')}
            </button>
            <button type="button" id="ks-all-pdf" class="px-3.5 py-2 rounded-lg bg-white border border-danger-red/40 text-danger-red hover:bg-danger-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              ${L('Unduh Semua (PDF)', '全部导出 (PDF)')}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <!-- Panel Kiri: Daftar Setiap Lokator + Tombol Unduh Cepat -->
          <div class="xl:col-span-4 bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden flex flex-col">
            <div class="p-3 border-b border-border-crisp flex flex-col gap-2 bg-bg-canvas/60">
              <div class="relative">
                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[18px]">search</span>
                <input id="ks-loc-search" type="text" value="${Fmt.esc(_kartuState.locSearch)}"
                  placeholder="${L('Cari kode lokator atau zona...', '搜索库位代码或区域...')}"
                  class="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-border-crisp text-xs focus:outline-none focus:ring-2 focus:ring-primary-container" />
              </div>
              <label class="inline-flex items-center gap-2 text-xs text-text-secondary font-semibold cursor-pointer select-none">
                <input id="ks-only-active" type="checkbox" ${_kartuState.onlyActiveLocs ? 'checked' : ''} class="rounded border-border-crisp text-primary-container focus:ring-primary-container" />
                <span>${L('Hanya tampilkan lokator yang ada stok / mutasi', '仅显示有库存或变动的库位')}</span>
              </label>
            </div>
            <div id="ks-loc-list" class="divide-y divide-border-crisp max-h-[560px] overflow-y-auto"></div>
          </div>

          <!-- Panel Kanan: Kartu Stok Detail Lokator Terpilih -->
          <div class="xl:col-span-8 flex flex-col gap-4">
            <!-- Filter Periode & Pencarian Item -->
            <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs">
              <div class="sm:col-span-4">
                <label class="text-[11px] font-semibold text-text-secondary block mb-1">${L('Cari Barang / PO / Ket', '搜索货品 / PO / 备注')}</label>
                <input id="ks-q" type="text" value="${Fmt.esc(_kartuState.q)}" placeholder="${L('Filter nama, brand, PO...', '筛选名称、品牌、PO...')}"
                  class="w-full h-9 px-3 rounded-lg bg-bg-canvas border border-border-crisp focus:outline-none focus:ring-2 focus:ring-primary-container" />
              </div>
              <div class="sm:col-span-3">
                <label class="text-[11px] font-semibold text-text-secondary block mb-1">${L('Dari Tanggal', '开始日期')}</label>
                <input id="ks-from" type="date" value="${Fmt.esc(_kartuState.from)}" class="w-full h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" />
              </div>
              <div class="sm:col-span-3">
                <label class="text-[11px] font-semibold text-text-secondary block mb-1">${L('Sampai Tanggal', '结束日期')}</label>
                <input id="ks-to" type="date" value="${Fmt.esc(_kartuState.to)}" class="w-full h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" />
              </div>
              <div class="sm:col-span-2">
                <button type="button" id="ks-reset" class="w-full h-9 rounded-lg text-primary-container font-bold hover:bg-primary-fixed/40 border border-border-crisp">${T('reset_filter')}</button>
              </div>
            </div>

            <div id="ks-detail-wrap" class="flex flex-col gap-4"></div>
          </div>
        </div>
      </div>
    `;

    wrapDesktopShell('kartu-stok', T('nav_kartu_stok'), html);

    const getFilteredLocatorsList = () => {
      const q = _kartuState.locSearch.trim().toLowerCase();
      const logs = activeLogs();
      return (Store.state.locators || []).filter(l => {
        if (q && !(String(l.Kode_Lokator) + ' ' + String(l.Zona_Area) + ' ' + String(l.Kode_Barcode)).toLowerCase().includes(q)) {
          return false;
        }
        if (_kartuState.onlyActiveLocs) {
          const k = Store.buildKartuStok(l.Kode_Lokator, { logsSource: logs });
          if (k.currentStock.length === 0 && k.totalMutasiCount === 0) return false;
        }
        return true;
      });
    };

    const renderLocatorList = () => {
      const listEl = document.getElementById('ks-loc-list');
      if (!listEl) return;
      const list = getFilteredLocatorsList();
      const stats = Store.getDashboardStats(7);
      const logs = activeLogs();

      if (!list.length) {
        listEl.innerHTML = `<div class="p-6 text-center text-xs text-text-secondary">${L('Tidak ada lokator yang cocok.', '没有匹配的库位。')}</div>`;
        return;
      }

      listEl.innerHTML = list.map(l => {
        const kode = l.Kode_Lokator;
        const isSel = String(kode).toUpperCase() === String(_kartuState.lokator || '').toUpperCase();
        const pcs = stats.locQty[String(kode).toUpperCase()] || 0;
        const skuCount = Store.getStockByLocator(kode).length;
        const mutCount = logs.filter(tr =>
          String(tr.Lokator_Asal || '').trim().toUpperCase() === String(kode).toUpperCase() ||
          String(tr.Lokator_Tujuan || '').trim().toUpperCase() === String(kode).toUpperCase()
        ).length;

        return `
          <div data-ks-pick="${Fmt.esc(kode)}" class="p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${isSel ? 'bg-primary-fixed/50 border-l-4 border-l-primary-container' : 'hover:bg-surface-container-low/60'}">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded bg-surface-container font-mono text-xs font-extrabold text-on-surface">${Fmt.esc(kode)}</span>
                <span class="font-mono text-[11px] font-bold ${pcs > 0 ? 'text-inbound-green' : 'text-text-secondary'} tabular-nums">${Fmt.num(pcs)} pcs</span>
                ${skuCount ? `<span class="text-[10px] text-text-secondary">(${skuCount} SKU)</span>` : ''}
              </div>
              <div class="text-[11px] text-text-secondary truncate mt-1">${Fmt.esc(l.Zona_Area || '-')} • ${mutCount} ${L('mutasi', '条变动')}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
              <button type="button" data-ks-row-pdf="${Fmt.esc(kode)}" title="${L('Unduh PDF Kartu Stok', '下载 PDF 库存卡')} ${Fmt.esc(kode)}"
                class="h-8 px-2 rounded-lg bg-danger-badge-bg/70 hover:bg-danger-badge-bg text-danger-red text-[11px] font-bold flex items-center gap-0.5">
                <span class="material-symbols-outlined text-[15px]">picture_as_pdf</span>PDF
              </button>
              <button type="button" data-ks-row-xls="${Fmt.esc(kode)}" title="${L('Unduh Excel Kartu Stok', '下载 Excel 库存卡')} ${Fmt.esc(kode)}"
                class="h-8 px-2 rounded-lg bg-inbound-badge-bg/70 hover:bg-inbound-badge-bg text-inbound-green text-[11px] font-bold flex items-center gap-0.5">
                <span class="material-symbols-outlined text-[15px]">table_view</span>XLS
              </button>
            </div>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-ks-pick]').forEach(el => {
        el.addEventListener('click', () => {
          _kartuState.lokator = el.getAttribute('data-ks-pick');
          renderLocatorList();
          renderDetail();
          if (window.innerWidth < 1280) {
            const detailEl = document.getElementById('ks-detail-wrap');
            if (detailEl) detailEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
      listEl.querySelectorAll('[data-ks-row-pdf]').forEach(btn => {
        btn.addEventListener('click', () => {
          DocExport.exportKartuStokPdf(btn.getAttribute('data-ks-row-pdf'), {
            logsSource: activeLogs(),
            from: _kartuState.from,
            to: _kartuState.to,
            q: _kartuState.q
          });
        });
      });
      listEl.querySelectorAll('[data-ks-row-xls]').forEach(btn => {
        btn.addEventListener('click', () => {
          DocExport.exportKartuStokExcel(btn.getAttribute('data-ks-row-xls'), {
            logsSource: activeLogs(),
            from: _kartuState.from,
            to: _kartuState.to,
            q: _kartuState.q
          });
        });
      });
    };

    const renderDetail = () => {
      const wrap = document.getElementById('ks-detail-wrap');
      if (!wrap) return;
      const loadTxt = document.getElementById('ks-load-full-txt');
      if (loadTxt) {
        loadTxt.textContent = _kartuState.fullLogs
          ? `${L('Riwayat Lengkap', '完整历史')} (${_kartuState.fullLogs.length})`
          : `${L('Muat Riwayat Lengkap', '加载完整历史')} (${activeLogs().length})`;
      }

      if (!_kartuState.lokator) {
        wrap.innerHTML = `<div class="bg-surface-white rounded-xl p-10 border border-border-crisp text-center text-sm text-text-secondary">${L('Pilih lokator di sebelah kiri untuk melihat dan mengunduh kartu stoknya.', '请在左侧选择库位以查看并下载其库存卡。')}</div>`;
        return;
      }

      const opts = {
        logsSource: activeLogs(),
        from: _kartuState.from,
        to: _kartuState.to,
        q: _kartuState.q
      };
      const kartu = Store.buildKartuStok(_kartuState.lokator, opts);
      const loc = kartu.locator;
      const displayMuts = _kartuState.newestFirst ? kartu.mutations.slice().reverse() : kartu.mutations;

      wrap.innerHTML = `
        <!-- Kartu Header Lokator Terpilih + Tombol Unduh -->
        <div class="bg-gradient-to-br from-primary-container to-primary-hover text-white rounded-xl p-5 shadow-md flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="px-4 py-2.5 rounded-xl bg-white/20 text-center shrink-0">
              <div class="text-[10px] uppercase tracking-wider text-on-primary-container font-bold">${T('lokator')}</div>
              <div class="font-mono text-2xl font-extrabold leading-tight">${Fmt.esc(loc.Kode_Lokator)}</div>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">${Fmt.esc(loc.Status_Aktif || 'AKTIF')}</span>
                <span class="font-mono text-xs text-on-primary-container">${Fmt.esc(loc.Kode_Barcode || ('LOC-' + loc.Kode_Lokator))}</span>
              </div>
              <div class="text-base font-bold truncate mt-1">${Fmt.esc(loc.Zona_Area || '-')}</div>
              ${loc.Kapasitas_Keterangan ? `<div class="text-xs text-on-primary-container truncate">${Fmt.esc(loc.Kapasitas_Keterangan)}</div>` : ''}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="ks-one-excel" class="h-10 px-4 rounded-xl bg-white text-inbound-green hover:bg-inbound-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">table_view</span>
              ${L('Unduh Excel', '下载 Excel')}
            </button>
            <button type="button" id="ks-one-pdf" class="h-10 px-4 rounded-xl bg-white text-danger-red hover:bg-danger-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              ${L('Unduh PDF', '下载 PDF')}
            </button>
          </div>
        </div>

        <!-- 4 KPI Ringkasan -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Stok Saat Ini', '当前库存')}</div>
            <div class="font-mono text-xl font-bold text-on-surface mt-0.5 tabular-nums">${Fmt.num(kartu.totalStockPcs)} <span class="text-xs font-normal text-text-secondary">pcs</span></div>
            <div class="text-[11px] text-text-secondary font-mono">${Fmt.num(kartu.totalStockKtn)} ${L('karton', '箱')}</div>
          </div>
          <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('SKU / PO Aktif', '活跃 SKU / PO')}</div>
            <div class="font-mono text-xl font-bold text-primary-container mt-0.5 tabular-nums">${kartu.skuCount} <span class="text-xs font-normal text-text-secondary">SKU</span></div>
            <div class="text-[11px] text-text-secondary font-mono">${kartu.poCount} PO Buyer</div>
          </div>
          <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Total Masuk', '累计入库')}</div>
            <div class="font-mono text-xl font-bold text-inbound-green mt-0.5 tabular-nums">+${Fmt.num(kartu.totalMasukPcs)}</div>
            <div class="text-[11px] text-text-secondary font-mono">+${Fmt.num(kartu.totalMasukKtn)} ${L('karton', '箱')}</div>
          </div>
          <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Total Keluar', '累计出库')}</div>
            <div class="font-mono text-xl font-bold text-outbound-orange mt-0.5 tabular-nums">-${Fmt.num(kartu.totalKeluarPcs)}</div>
            <div class="text-[11px] text-text-secondary font-mono">-${Fmt.num(kartu.totalKeluarKtn)} ${L('karton', '箱')}</div>
          </div>
        </div>

        <!-- Tabel 1: Saldo Stok Saat Ini di Lokator -->
        <div class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden">
          <div class="px-4 py-3 bg-surface-container-low border-b border-border-crisp flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-on-surface">1. ${L('Saldo Stok Saat Ini di Lokator', '当前库存明细')} ${Fmt.esc(loc.Kode_Lokator)}</span>
            <span class="font-mono text-xs font-bold text-primary-container">${kartu.skuCount} item • ${Fmt.num(kartu.totalStockPcs)} pcs</span>
          </div>
          ${!kartu.currentStock.length ? `
            <div class="p-6 text-center text-xs text-text-secondary">${L('Lokator ini sedang kosong (0 pcs).', '该库位当前为空 (0 件)。')}</div>
          ` : `
            <div class="hidden md:block overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                    <th class="py-2.5 px-3">${T('tgl_masuk')}</th>
                    <th class="py-2.5 px-3">${T('nama_barang')}</th>
                    <th class="py-2.5 px-2">${T('brand')}</th>
                    <th class="py-2.5 px-2">${T('po_buyer')}</th>
                    <th class="py-2.5 px-2">${T('po_internal')}</th>
                    <th class="py-2.5 px-2">${T('warna')} / ${T('size')}</th>
                    <th class="py-2.5 px-2 text-right">${T('qty_pcs')}</th>
                    <th class="py-2.5 px-3 text-right">${T('karton')}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-crisp">
                  ${kartu.currentStock.map(s => `
                    <tr class="hover:bg-surface-container-low/40">
                      <td class="py-2 px-3 font-mono text-text-secondary whitespace-nowrap">${Fmt.dateShort(Fmt.ymd(s.Tanggal_Masuk) || Fmt.ymd(s.Last_Updated))}</td>
                      <td class="py-2 px-3 font-semibold text-on-surface">${Fmt.esc(s.Nama_Barang)}</td>
                      <td class="py-2 px-2">${Fmt.esc(s.Brand)}</td>
                      <td class="py-2 px-2 font-mono">${Fmt.esc(s.PO_Buyer)}</td>
                      <td class="py-2 px-2 font-mono">${Fmt.esc(s.PO_Internal)}</td>
                      <td class="py-2 px-2">${Fmt.esc(s.Warna)} / <span class="font-semibold">${Fmt.esc(s.Size)}</span></td>
                      <td class="py-2 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(s.Qty_Pcs)} ${Fmt.esc(s.Satuan || 'pcs')}</td>
                      <td class="py-2 px-3 text-right font-mono tabular-nums">${Fmt.num(s.Kemasan_Karton)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="md:hidden divide-y divide-border-crisp">
              ${kartu.currentStock.map(s => `
                <div class="p-3 flex flex-col gap-1 text-xs">
                  <div class="flex justify-between gap-2 font-bold text-on-surface">
                    <span>${Fmt.esc(s.Nama_Barang)} (${Fmt.esc(s.Brand)})</span>
                    <span class="font-mono text-inbound-green shrink-0">${Fmt.num(s.Qty_Pcs)} pcs</span>
                  </div>
                  <div class="font-mono text-[11px] text-text-secondary">${Fmt.esc(s.PO_Buyer)} • ${Fmt.esc(s.PO_Internal)} • ${Fmt.esc(s.Warna)}/${Fmt.esc(s.Size)} • ${Fmt.num(s.Kemasan_Karton)} ktn</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Tabel 2: Mutasi Kartu Stok (Masuk / Keluar / Saldo Berjalan) -->
        <div class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden">
          <div class="px-4 py-3 bg-surface-container-low border-b border-border-crisp flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-on-surface">2. ${L('Kartu Mutasi Stok Lokator', '库位出入库流水卡')} ${Fmt.esc(loc.Kode_Lokator)}</span>
              <span class="ml-2 text-[11px] font-mono text-text-secondary">(${L('Saldo Awal', '期初')}: ${Fmt.num(kartu.saldoAwalPcs)} → ${L('Saldo Akhir', '期末')}: ${Fmt.num(kartu.saldoAkhirPcs)} pcs)</span>
            </div>
            <button type="button" id="ks-toggle-order" class="px-2.5 py-1 rounded-lg bg-white border border-border-crisp text-[11px] font-bold text-primary-container hover:bg-primary-fixed/30">
              ${_kartuState.newestFirst ? L('Urutan: Terbaru ↑', '排序：最新 ↑') : L('Urutan: Kronologis ↓', '排序：时间顺序 ↓')}
            </button>
          </div>
          ${!displayMuts.length ? `
            <div class="p-8 text-center text-xs text-text-secondary">${L('Belum ada mutasi transaksi untuk lokator ini pada filter yang dipilih.', '所选条件下该库位暂无流水记录。')}</div>
          ` : `
            <div class="hidden md:block overflow-x-auto max-h-[520px] overflow-y-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="sticky top-0 bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <tr>
                    <th class="py-2.5 px-3">${L('Waktu / Tgl', '时间 / 日期')}</th>
                    <th class="py-2.5 px-2">${L('Jenis', '类型')}</th>
                    <th class="py-2.5 px-3">${T('nama_barang')}</th>
                    <th class="py-2.5 px-2">${L('PO / Warna / Size', 'PO / 颜色 / 尺码')}</th>
                    <th class="py-2.5 px-2">${L('Asal / Tujuan', '来源 / 去向')}</th>
                    <th class="py-2.5 px-2 text-right text-inbound-green">${L('Masuk', '入库')}</th>
                    <th class="py-2.5 px-2 text-right text-danger-red">${L('Keluar', '出库')}</th>
                    <th class="py-2.5 px-2 text-right">${L('Saldo', '结余')}</th>
                    <th class="py-2.5 px-2">${T('petugas')}</th>
                    <th class="py-2.5 px-3">${T('keterangan')}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-crisp">
                  ${displayMuts.map(m => {
                    const l = m.raw;
                    return `
                      <tr class="hover:bg-surface-container-low/40">
                        <td class="py-2 px-3 whitespace-nowrap text-text-secondary">
                          <div class="font-mono font-semibold text-on-surface">${Fmt.dateShort(m.tglDoc)}</div>
                          <div class="text-[11px]">${Fmt.dateTime(l.Timestamp)}</div>
                        </td>
                        <td class="py-2 px-2">${Fmt.trxBadge(l.Jenis_Transaksi)}</td>
                        <td class="py-2 px-3 font-semibold text-on-surface">${Fmt.esc(l.Nama_Barang)} <span class="text-text-secondary font-normal">(${Fmt.esc(l.Brand)})</span></td>
                        <td class="py-2 px-2 font-mono text-[11px]">${Fmt.esc(l.PO_Buyer)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)}</td>
                        <td class="py-2 px-2 font-mono text-[11px]">${Fmt.esc(m.pihak)}</td>
                        <td class="py-2 px-2 text-right font-mono font-bold text-inbound-green tabular-nums">${m.masukPcs ? ('+' + Fmt.num(m.masukPcs)) : '-'}</td>
                        <td class="py-2 px-2 text-right font-mono font-bold text-danger-red tabular-nums">${m.keluarPcs ? ('-' + Fmt.num(m.keluarPcs)) : '-'}</td>
                        <td class="py-2 px-2 text-right font-mono font-bold text-on-surface tabular-nums">${Fmt.num(m.saldoPcs)}</td>
                        <td class="py-2 px-2">${Fmt.esc(l.Petugas_Nama || '-')}</td>
                        <td class="py-2 px-3 text-text-secondary">${Fmt.esc(l.Keterangan || '-')}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
            <div class="md:hidden divide-y divide-border-crisp">
              ${displayMuts.map(m => {
                const l = m.raw;
                return `
                  <div class="p-3 flex flex-col gap-1 text-xs">
                    <div class="flex items-center justify-between gap-2">
                      ${Fmt.trxBadge(l.Jenis_Transaksi)}
                      <span class="font-mono text-[11px] text-text-secondary">${Fmt.dateTime(l.Timestamp)}</span>
                    </div>
                    <div class="font-bold text-on-surface">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</div>
                    <div class="font-mono text-[11px] text-text-secondary">${Fmt.esc(m.pihak)} • ${Fmt.esc(l.PO_Buyer)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)}</div>
                    <div class="flex items-center justify-between pt-1 font-mono font-bold">
                      <span>${m.masukPcs ? `<span class="text-inbound-green">+${Fmt.num(m.masukPcs)}</span>` : `<span class="text-danger-red">-${Fmt.num(m.keluarPcs)}</span>`} pcs</span>
                      <span class="text-on-surface">${L('Saldo', '结余')}: ${Fmt.num(m.saldoPcs)} pcs</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `;

      document.getElementById('ks-one-pdf').addEventListener('click', () => {
        DocExport.exportKartuStokPdf(loc.Kode_Lokator, opts);
      });
      document.getElementById('ks-one-excel').addEventListener('click', () => {
        DocExport.exportKartuStokExcel(loc.Kode_Lokator, opts);
      });
      const toggleOrderBtn = document.getElementById('ks-toggle-order');
      if (toggleOrderBtn) {
        toggleOrderBtn.addEventListener('click', () => {
          _kartuState.newestFirst = !_kartuState.newestFirst;
          renderDetail();
        });
      }
    };

    _activeRefreshFn = () => {
      renderLocatorList();
      renderDetail();
    };

    renderLocatorList();
    renderDetail();

    // Jika log boot mendekati batas 600, muat riwayat lengkap di latar belakang agar kartu stok akurat
    if (!_kartuState.fullLogs && (Store.state.logs || []).length >= 550) {
      DocExport.ensureFullLogsForKartuStok(false).then(full => {
        if (Array.isArray(full) && full.length > (Store.state.logs || []).length) {
          _kartuState.fullLogs = full;
          if (document.getElementById('ks-detail-wrap')) {
            renderLocatorList();
            renderDetail();
          }
        }
      });
    }

    let _ksLocTimer = null;
    document.getElementById('ks-loc-search').addEventListener('input', (e) => {
      _kartuState.locSearch = e.target.value;
      if (_ksLocTimer) clearTimeout(_ksLocTimer);
      _ksLocTimer = setTimeout(() => renderLocatorList(), 80);
    });
    document.getElementById('ks-only-active').addEventListener('change', (e) => {
      _kartuState.onlyActiveLocs = Boolean(e.target.checked);
      renderLocatorList();
    });

    let _ksQTimer = null;
    document.getElementById('ks-q').addEventListener('input', (e) => {
      _kartuState.q = e.target.value;
      if (_ksQTimer) clearTimeout(_ksQTimer);
      _ksQTimer = setTimeout(() => renderDetail(), 100);
    });
    document.getElementById('ks-from').addEventListener('change', (e) => { _kartuState.from = e.target.value; renderDetail(); });
    document.getElementById('ks-to').addEventListener('change', (e) => { _kartuState.to = e.target.value; renderDetail(); });
    document.getElementById('ks-reset').addEventListener('click', () => {
      _kartuState.q = '';
      _kartuState.from = '';
      _kartuState.to = '';
      document.getElementById('ks-q').value = '';
      document.getElementById('ks-from').value = '';
      document.getElementById('ks-to').value = '';
      renderDetail();
    });

    document.getElementById('ks-load-full').addEventListener('click', async () => {
      Toast.show(L('Memuat seluruh riwayat transaksi dari server...', '正在从服务器加载完整历史记录...'), 'info');
      const full = await DocExport.ensureFullLogsForKartuStok(true);
      _kartuState.fullLogs = full;
      renderLocatorList();
      renderDetail();
      Toast.show(`${L('Riwayat dimuat', '已加载历史记录')}: ${full.length} ${L('transaksi', '条')}`, 'success');
    });

    document.getElementById('ks-all-pdf').addEventListener('click', () => {
      const codes = getFilteredLocatorsList().map(l => l.Kode_Lokator);
      DocExport.exportAllKartuStokPdf(codes, {
        logsSource: activeLogs(),
        from: _kartuState.from,
        to: _kartuState.to,
        q: _kartuState.q
      });
    });
    document.getElementById('ks-all-excel').addEventListener('click', () => {
      const codes = getFilteredLocatorsList().map(l => l.Kode_Lokator);
      DocExport.exportAllKartuStokExcel(codes, {
        logsSource: activeLogs(),
        from: _kartuState.from,
        to: _kartuState.to,
        q: _kartuState.q
      });
    });
  }

  // --------------------------------------------------------------------------
  // 15. MASTER BUYER (KHUSUS OWNER)
  // --------------------------------------------------------------------------
  function renderMasterBuyer() {
    let search = '';
    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-surface-white p-4 rounded-xl border border-border-crisp shadow-sm">
          <div>
            <div class="inline-flex p-1 rounded-xl bg-surface-container-low text-xs font-bold mb-2">
              <button type="button" data-go="master-lokator" class="px-3.5 py-1.5 rounded-lg text-text-secondary hover:text-on-surface">${T('nav_master_lokator')}</button>
              <button type="button" data-go="master-buyer" class="px-3.5 py-1.5 rounded-lg bg-white text-primary-container shadow-sm">${T('nav_master_buyer')}</button>
            </div>
            <div>
              <span class="font-mono text-xs text-primary-container font-bold uppercase tracking-wider">${L('Master Data • Master Buyer', '主数据 • 买家管理')}</span>
              <h2 class="text-lg font-bold text-on-surface">${L('Daftar Master Buyer', '买家主数据列表')}</h2>
              <p class="text-xs text-text-secondary">${L('Daftar buyer ini tampil sebagai pilihan tujuan saat input Barang Keluar.', '此买家列表将在出库录入时作为目标买家选项显示。')}</p>
            </div>
          </div>
          <button type="button" id="btn-add-buyer" class="px-4 py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <span class="material-symbols-outlined text-[18px]">add</span>
            ${L('Tambah Buyer', '新增买家')}
          </button>
        </div>

        <div class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden">
          <div class="p-3 border-b border-border-crisp">
            <input id="buyer-search" type="text" placeholder="${L('Cari nama buyer atau kontak...', '搜索买家名称或联系方式...')}" class="w-full h-10 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none" />
          </div>
          <div id="buyer-table-wrap"></div>
        </div>
      </div>
    `;

    wrapDesktopShell('master-buyer', T('nav_master_buyer'), html);

    const openBuyerModal = (existing) => {
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <h3 class="font-bold text-base">${existing ? L('Edit Master Buyer', '编辑买家') : L('Tambah Master Buyer Baru', '新增买家')}</h3>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="buyer-form" class="p-4 flex flex-col gap-3">
          <div><label class="text-xs font-semibold block mb-1">${L('Nama Buyer *', '买家名称 *')}</label><input id="mb-nama" required value="${Fmt.esc((existing && existing.Nama_Buyer) || '')}" placeholder="${L('Contoh: PT Saudigo / Buyer ABC', '例如：PT Saudigo / Buyer ABC')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div><label class="text-xs font-semibold block mb-1">${L('Kontak / Telepon / PIC', '联系方式 / 联系人')}</label><input id="mb-kontak" value="${Fmt.esc((existing && existing.Kontak) || '')}" placeholder="${L('Opsional', '选填')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div><label class="text-xs font-semibold block mb-1">${L('Alamat / Keterangan', '地址 / 备注')}</label><input id="mb-alamat" value="${Fmt.esc((existing && existing.Alamat_Keterangan) || '')}" placeholder="${L('Opsional', '选填')}" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <button type="submit" id="mb-submit" class="h-11 rounded-xl bg-primary-container text-white font-bold text-sm">${L('Simpan Master Buyer', '保存买家信息')}</button>
        </form>
      `);
      document.getElementById('buyer-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('mb-submit');
        btn.disabled = true;
        btn.textContent = T('saving');
        const res = await Api.call('buyer.save', {
          ID_Buyer: existing ? existing.ID_Buyer : '',
          Nama_Buyer: document.getElementById('mb-nama').value.trim(),
          Kontak: document.getElementById('mb-kontak').value.trim(),
          Alamat_Keterangan: document.getElementById('mb-alamat').value.trim()
        });
        if (res.success) {
          Store.state.buyers = res.data;
          Store.saveCache();
          Toast.show(res.message, 'success');
          Modal.close();
          renderRows();
        } else {
          Toast.show(res.message || L('Gagal menyimpan buyer.', '保存买家失败。'), 'error');
          btn.disabled = false;
          btn.textContent = L('Simpan Master Buyer', '保存买家信息');
        }
      });
    };

    const renderRows = () => {
      const wrap = document.getElementById('buyer-table-wrap');
      if (!wrap) return;
      const q = search.toLowerCase();
      const rows = (Store.state.buyers || []).filter(b =>
        !q || (b.Nama_Buyer + ' ' + b.Kontak + ' ' + b.Alamat_Keterangan).toLowerCase().includes(q)
      );

      if (!rows.length) {
        wrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">${L('Belum ada Master Buyer. Klik <b>Tambah Buyer</b> untuk menambahkan.', '暂无买家数据，点击 <b>新增买家</b> 进行添加。')}</div>`;
        return;
      }

      wrap.innerHTML = `
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                <th class="py-3 px-4">${L('Nama Buyer', '买家名称')}</th><th class="py-3 px-3">${L('Kontak / PIC', '联系方式 / 联系人')}</th><th class="py-3 px-3">${L('Alamat / Keterangan', '地址 / 备注')}</th>
                <th class="py-3 px-3">${L('Status', '状态')}</th><th class="py-3 px-4 text-right">${T('aksi')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-crisp">
              ${rows.map(b => {
                const akt = String(b.Status_Aktif).toUpperCase() === 'AKTIF';
                return `
                  <tr class="hover:bg-surface-container-low/40">
                    <td class="py-3 px-4 font-bold text-on-surface">${Fmt.esc(b.Nama_Buyer)}</td>
                    <td class="py-3 px-3">${Fmt.esc(b.Kontak || '-')}</td>
                    <td class="py-3 px-3 text-text-secondary">${Fmt.esc(b.Alamat_Keterangan || '-')}</td>
                    <td class="py-3 px-3">
                      <button type="button" data-buy-toggle="${Fmt.esc(b.ID_Buyer)}"
                        class="px-2.5 py-0.5 rounded-full font-bold ${akt ? 'bg-inbound-badge-bg text-inbound-badge-text' : 'bg-surface-variant text-text-secondary'}">
                        ${akt ? T('active') : T('inactive')}
                      </button>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <button type="button" data-buy-edit="${Fmt.esc(b.ID_Buyer)}" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container font-bold">${T('edit')}</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;

      wrap.querySelectorAll('[data-buy-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          openBuyerModal((Store.state.buyers || []).find(x => x.ID_Buyer === btn.getAttribute('data-buy-edit')));
        });
      });
      wrap.querySelectorAll('[data-buy-toggle]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const res = await Api.call('buyer.toggle', { ID_Buyer: btn.getAttribute('data-buy-toggle') });
          if (res.success) {
            Store.state.buyers = res.data;
            Store.saveCache();
            Toast.show(res.message, 'success');
            renderRows();
          } else Toast.show(res.message || L('Gagal mengubah status buyer.', '修改买家状态失败。'), 'error');
        });
      });
    };

    renderRows();
    document.getElementById('buyer-search').addEventListener('input', (e) => { search = e.target.value; renderRows(); });
    document.getElementById('btn-add-buyer').addEventListener('click', () => openBuyerModal(null));
  }

  // --------------------------------------------------------------------------
  // 16. PO INTERNAL & DASHBOARD MONITORING ORDER BUYER (HARGA OWNER ONLY)
  // --------------------------------------------------------------------------
  function renderPoInternal() {
    const isOwn = Store.isOwner();
    const isMgr = Store.isManagerOrOwner();
    const filters = _poState;

    const allOrders = () => Store.state.poOrders || [];
    const brands = Store.getDistinctField(allOrders(), 'Brand');
    const poInts = Store.getDistinctField(allOrders(), 'PO_Internal');

    const html = `
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-surface-white p-4 rounded-xl border border-border-crisp shadow-sm">
          <div>
            <span class="font-mono text-xs text-primary-container font-bold uppercase tracking-wider">${L('Monitoring Order Buyer & Produksi', '买家订单与生产入库监控')}</span>
            <h2 class="text-xl font-bold text-on-surface">${T('nav_po_internal')} &amp; ${L('Dashboard Monitoring', '监控仪表盘')}</h2>
            <p class="text-xs text-text-secondary">${L('Input Qty Order per PO Internal. Saat Admin input Barang Masuk dari produksi, sisa Qty belum selesai otomatis berkurang.', '录入内部PO订单数量。仓库管理员录入生产入库后，未完成剩余数量将自动扣减。')}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="po-btn-excel" class="px-3 py-2 rounded-lg bg-white border border-inbound-green/40 text-inbound-green hover:bg-inbound-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[17px]">table_view</span>
              ${T('export_excel')}
            </button>
            <button type="button" id="po-btn-pdf" class="px-3 py-2 rounded-lg bg-white border border-danger-red/40 text-danger-red hover:bg-danger-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[17px]">picture_as_pdf</span>
              ${T('export_pdf')}
            </button>
            ${isMgr ? `
              <button type="button" id="po-btn-tpl" class="px-3 py-2 rounded-lg bg-white border border-border-crisp text-on-surface hover:bg-surface-container-low text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <span class="material-symbols-outlined text-[17px] text-primary-container">download</span>
                ${L('Template Excel', 'Excel 模板')}
              </button>
              <button type="button" id="po-btn-upload" class="px-3 py-2 rounded-lg bg-inbound-green hover:bg-inbound-badge-text text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <span class="material-symbols-outlined text-[17px]">upload_file</span>
                ${L('Upload Excel', '上传 Excel')}
              </button>
              <button type="button" id="po-btn-add" class="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <span class="material-symbols-outlined text-[18px]">add</span>
                ${L('Input PO Internal', '录入内部PO')}
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Dashboard KPI Monitoring PO -->
        <div id="po-kpi-wrap" class="flex flex-col gap-3"></div>

        <!-- Ringkasan per PO Internal -->
        <div id="po-group-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>

        <!-- Filter & Detail Tabel Varian -->
        <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
            <div class="sm:col-span-5 relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[18px]">search</span>
              <input id="po-search" type="text" value="${Fmt.esc(filters.q)}" placeholder="${L('Cari PO Internal, PO Buyer, Brand, Barang, Warna, Size...', '搜索内部PO、买家PO、品牌、品名、颜色、尺码...')}"
                class="w-full h-10 pl-9 pr-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container" />
            </div>
            <div class="sm:col-span-2">
              <select id="po-f-brand" class="w-full h-10 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
                <option value="">${T('brand')}: ${T('all')}</option>
                ${brands.map(x => `<option value="${Fmt.esc(x)}" ${filters.brand === x ? 'selected' : ''}>${Fmt.esc(x)}</option>`).join('')}
              </select>
            </div>
            <div class="sm:col-span-2">
              <select id="po-f-poi" class="w-full h-10 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold font-mono">
                <option value="">${T('po_internal')}: ${T('all')}</option>
                ${poInts.map(x => `<option value="${Fmt.esc(x)}" ${filters.poInternal === x ? 'selected' : ''}>${Fmt.esc(x)}</option>`).join('')}
              </select>
            </div>
            <div class="sm:col-span-2">
              <select id="po-f-status" class="w-full h-10 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
                <option value="">Status: ${T('all')}</option>
                <option value="OPEN" ${filters.status === 'OPEN' ? 'selected' : ''}>OPEN</option>
                <option value="SEBAGIAN" ${filters.status === 'SEBAGIAN' ? 'selected' : ''}>SEBAGIAN</option>
                <option value="SELESAI" ${filters.status === 'SELESAI' ? 'selected' : ''}>SELESAI</option>
                <option value="DITUTUP" ${filters.status === 'DITUTUP' ? 'selected' : ''}>DITUTUP</option>
              </select>
            </div>
            <div class="sm:col-span-1">
              <button type="button" id="po-f-reset" class="w-full h-10 rounded-lg text-primary-container font-bold hover:bg-primary-fixed/40">${L('Reset', '重置')}</button>
            </div>
          </div>
        </div>

        <div id="po-table-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>
      </div>
    `;

    wrapDesktopShell('po-internal', T('nav_po_internal'), html);

    const statusBadge = (st) => {
      const s = String(st || 'OPEN').toUpperCase();
      if (s === 'SELESAI') return `<span class="px-2 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text text-[11px] font-bold">SELESAI</span>`;
      if (s === 'SEBAGIAN') return `<span class="px-2 py-0.5 rounded-full bg-sto-badge-bg text-sto-badge-text text-[11px] font-bold">SEBAGIAN</span>`;
      if (s === 'DITUTUP') return `<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold">DITUTUP</span>`;
      return `<span class="px-2 py-0.5 rounded-full bg-primary-fixed text-primary-container text-[11px] font-bold">OPEN</span>`;
    };

    const getFiltered = () => {
      const q = filters.q.toLowerCase();
      return allOrders().filter(p => {
        if (filters.brand && p.Brand !== filters.brand) return false;
        if (filters.poInternal && p.PO_Internal !== filters.poInternal) return false;
        if (filters.status && String(p.Status || 'OPEN').toUpperCase() !== filters.status) return false;
        if (q && ![p.ID_PO, p.PO_Internal, p.PO_Buyer, p.Brand, p.Nama_Barang, p.Warna, p.Size, p.Keterangan].join(' ').toLowerCase().includes(q)) return false;
        return true;
      });
    };

    const openPoModal = (existing) => {
      const isEdit = Boolean(existing);
      let rows = isEdit ? [{
        Warna: existing.Warna || '',
        Size: existing.Size || '',
        Qty_Order: Number(existing.Qty_Order || 0),
        Kemasan_Order: Number(existing.Kemasan_Order || 0),
        Harga: isOwn ? Number(existing.Harga || 0) : '',
        Mata_Uang: isOwn ? (existing.Mata_Uang || 'IDR') : 'IDR'
      }] : [{ Warna: '', Size: '', Qty_Order: '', Kemasan_Order: 0, Harga: '', Mata_Uang: 'IDR' }];

      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <div>
            <span class="text-[11px] font-mono font-bold text-primary-container uppercase">${isEdit ? Fmt.esc(existing.ID_PO) : L('ORDER BARU', '新订单')}</span>
            <h3 class="font-bold text-base text-on-surface">${isEdit ? L('Edit Baris PO Internal', '编辑内部PO明细') : L('Input PO Internal (Order Buyer)', '录入内部PO（买家订单）')}</h3>
          </div>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="po-modal-form" class="p-4 flex flex-col gap-3 overflow-y-auto">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div><label class="text-xs font-semibold block mb-1">${T('po_internal')} *</label><input id="pm-poi" type="text" inputmode="text" autocomplete="off" spellcheck="false" required value="${Fmt.esc((existing && existing.PO_Internal) || '')}" placeholder="INT-2026-01" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" /></div>
            <div><label class="text-xs font-semibold block mb-1">${T('po_buyer')} *</label><input id="pm-pob" type="text" inputmode="text" autocomplete="off" spellcheck="false" required value="${Fmt.esc((existing && existing.PO_Buyer) || '')}" placeholder="Contoh: 0006695 / PO-BYR-001" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-xs" /></div>
            <div><label class="text-xs font-semibold block mb-1">${T('brand')} *</label><input id="pm-brand" required value="${Fmt.esc((existing && existing.Brand) || '')}" placeholder="Contoh: Saudigo / ZARA" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
            <div><label class="text-xs font-semibold block mb-1">${T('nama_barang')} (${L('Opsional', '可选')})</label><input id="pm-nama" value="${Fmt.esc((existing && existing.Nama_Barang) || '')}" placeholder="Contoh: Luggage / Kemeja" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label class="text-xs font-semibold block mb-1">${T('satuan')}</label>
              <select id="pm-sat" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                ${['Pcs', 'Lusin', 'Set', 'Karton'].map(u => `<option value="${u}" ${u === ((existing && existing.Satuan) || 'Pcs') ? 'selected' : ''}>${u}</option>`).join('')}
              </select>
            </div>
            ${isOwn ? `
              <div>
                <label class="text-xs font-semibold block mb-1">${L('Mata Uang Harga', '货币')}</label>
                <select id="pm-cur" class="w-full h-10 px-2 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                  ${['IDR', 'USD', 'RMB'].map(c => `<option value="${c}" ${c === ((existing && existing.Mata_Uang) || 'IDR') ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            <div class="${isOwn ? '' : 'sm:col-span-2'}">
              <label class="text-xs font-semibold block mb-1">${T('keterangan')}</label>
              <input id="pm-ket" value="${Fmt.esc((existing && existing.Keterangan) || '')}" placeholder="Catatan order..." class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" />
            </div>
          </div>

          <div class="border-t border-border-crisp pt-2 flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-on-surface uppercase tracking-wider">${L('Rincian Warna, Size, Qty Order & Kemasan', '颜色、尺码、订单数量与箱数明细')}</span>
              ${!isEdit ? `
                <button type="button" id="pm-add-row" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container text-xs font-bold flex items-center gap-1">
                  <span class="material-symbols-outlined text-[15px]">add</span>
                  ${L('Tambah Varian', '添加规格')}
                </button>
              ` : ''}
            </div>
            <div id="pm-rows-wrap" class="flex flex-col gap-2 max-h-60 overflow-y-auto pr-0.5"></div>
          </div>

          <div class="flex gap-2 pt-2">
            <button type="button" onclick="Modal.close()" class="flex-1 h-11 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary">${T('cancel')}</button>
            <button type="submit" id="pm-submit" class="flex-1 h-11 rounded-xl bg-primary-container text-white text-sm font-bold">${L('Simpan PO Internal', '保存内部PO')}</button>
          </div>
        </form>
      `, 'md:max-w-2xl');

      const syncRowsFromDom = () => {
        const cards = document.querySelectorAll('[data-pm-row]');
        cards.forEach((el, idx) => {
          if (!rows[idx]) return;
          rows[idx].Warna = el.querySelector('.pm-warna').value;
          rows[idx].Size = el.querySelector('.pm-size').value;
          rows[idx].Qty_Order = el.querySelector('.pm-qty').value;
          rows[idx].Kemasan_Order = el.querySelector('.pm-ktn').value;
          const hEl = el.querySelector('.pm-harga');
          if (hEl) rows[idx].Harga = hEl.value;
        });
      };

      const renderVariantRows = () => {
        const box = document.getElementById('pm-rows-wrap');
        box.innerHTML = rows.map((r, idx) => `
          <div data-pm-row="${idx}" class="p-2.5 rounded-xl bg-bg-canvas border border-border-crisp grid grid-cols-12 gap-2 items-end">
            <div class="col-span-6 sm:col-span-3">
              <label class="text-[11px] font-semibold block mb-0.5">${T('warna')} *</label>
              <input required value="${Fmt.esc(r.Warna)}" placeholder="Black" class="pm-warna w-full h-9 px-2 rounded-lg border border-border-crisp bg-white text-xs" />
            </div>
            <div class="col-span-6 sm:col-span-2">
              <label class="text-[11px] font-semibold block mb-0.5">${T('size')} *</label>
              <input required value="${Fmt.esc(r.Size)}" placeholder="M / 20" class="pm-size w-full h-9 px-2 rounded-lg border border-border-crisp bg-white text-xs" />
            </div>
            <div class="col-span-6 sm:col-span-2">
              <label class="text-[11px] font-semibold block mb-0.5">Qty Order *</label>
              <input type="number" min="1" required value="${Fmt.esc(r.Qty_Order)}" placeholder="100" class="pm-qty w-full h-9 px-2 rounded-lg border border-border-crisp bg-white font-mono text-xs font-bold text-center" />
            </div>
            <div class="col-span-6 sm:col-span-2">
              <label class="text-[11px] font-semibold block mb-0.5">${T('karton')}</label>
              <input type="number" min="0" value="${Fmt.esc(r.Kemasan_Order)}" placeholder="0" class="pm-ktn w-full h-9 px-2 rounded-lg border border-border-crisp bg-white font-mono text-xs font-bold text-center" />
            </div>
            ${isOwn ? `
              <div class="${!isEdit && rows.length > 1 ? 'col-span-10 sm:col-span-2' : 'col-span-12 sm:col-span-3'}">
                <label class="text-[11px] font-semibold block mb-0.5">${L('Harga/pcs', '单价')}</label>
                <input type="number" min="0" step="any" value="${Fmt.esc(r.Harga)}" placeholder="0" class="pm-harga w-full h-9 px-2 rounded-lg border border-border-crisp bg-white font-mono text-xs font-bold text-right" />
              </div>
            ` : ''}
            ${!isEdit && rows.length > 1 ? `
              <div class="col-span-2 sm:col-span-1 flex justify-end">
                <button type="button" data-pm-del="${idx}" class="w-9 h-9 rounded-lg bg-danger-badge-bg text-danger-red flex items-center justify-center">
                  <span class="material-symbols-outlined text-[17px]">delete</span>
                </button>
              </div>
            ` : ''}
          </div>
        `).join('');

        box.querySelectorAll('[data-pm-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            syncRowsFromDom();
            rows.splice(Number(btn.getAttribute('data-pm-del')), 1);
            renderVariantRows();
          });
        });
      };

      renderVariantRows();

      const addRowBtn = document.getElementById('pm-add-row');
      if (addRowBtn) {
        addRowBtn.addEventListener('click', () => {
          syncRowsFromDom();
          const prev = rows[rows.length - 1] || {};
          rows.push({
            Warna: prev.Warna || '',
            Size: '',
            Qty_Order: '',
            Kemasan_Order: 0,
            Harga: isOwn ? (prev.Harga || '') : '',
            Mata_Uang: 'IDR'
          });
          renderVariantRows();
        });
      }

      document.getElementById('po-modal-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        syncRowsFromDom();
        const poi = document.getElementById('pm-poi').value.trim();
        const pob = document.getElementById('pm-pob').value.trim();
        const brand = document.getElementById('pm-brand').value.trim();
        const nama = document.getElementById('pm-nama').value.trim();
        const sat = document.getElementById('pm-sat').value;
        const ket = document.getElementById('pm-ket').value.trim();
        const curEl = document.getElementById('pm-cur');
        const cur = curEl ? curEl.value : 'IDR';

        const payloadItems = rows.map(r => {
          const obj = {
            ID_PO: isEdit ? existing.ID_PO : '',
            PO_Internal: poi,
            PO_Buyer: pob,
            Brand: brand,
            Nama_Barang: nama,
            Satuan: sat,
            Keterangan: ket,
            Warna: String(r.Warna || '').trim(),
            Size: String(r.Size || '').trim(),
            Qty_Order: Number(r.Qty_Order || 0),
            Kemasan_Order: Number(r.Kemasan_Order || 0)
          };
          if (isOwn) {
            obj.Harga = Number(r.Harga || 0);
            obj.Mata_Uang = cur;
          }
          return obj;
        });

        const btn = document.getElementById('pm-submit');
        btn.disabled = true;
        btn.textContent = T('saving');
        const res = await Api.call('po.save', isEdit ? payloadItems[0] : { items: payloadItems });
        if (res.success) {
          Store.patchAfterWrite({ poOrders: res.data });
          Toast.show(res.message, 'success');
          Modal.close();
          renderBody();
        } else {
          Toast.show(res.message || L('Gagal menyimpan PO Internal.', '保存内部PO失败。'), 'error');
          btn.disabled = false;
          btn.textContent = L('Simpan PO Internal', '保存内部PO');
        }
      });
    };

    const renderBody = () => {
      const filtered = getFiltered();
      const kpiWrap = document.getElementById('po-kpi-wrap');
      const grpWrap = document.getElementById('po-group-wrap');
      const tblWrap = document.getElementById('po-table-wrap');
      if (!kpiWrap || !grpWrap || !tblWrap) return;

      const stats = Store.getPoDashboardStats(filtered);
      const pctDone = stats.totalOrderPcs > 0
        ? Math.min(100, Math.round((stats.totalMasukPcs / stats.totalOrderPcs) * 100))
        : 0;

      const curKeys = Object.keys(stats.byCurrency || {});
      const renderCurSum = (field) => {
        if (!curKeys.length) return Fmt.money(0, 'IDR');
        return curKeys.map(c => Fmt.money(stats.byCurrency[c][field] || 0, c)).join(' + ');
      };

      kpiWrap.innerHTML = `
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Jumlah PO Internal', '内部PO数量')}</div>
            <div class="font-mono text-2xl font-bold text-primary-container mt-1 tabular-nums">${Fmt.num(stats.uniquePoCount)} <span class="text-xs font-semibold text-text-secondary">PO</span></div>
            <div class="text-[11px] text-text-secondary mt-1">${Fmt.num(stats.rowCount)} ${L('baris varian warna/size', '个颜色/尺码明细')}</div>
          </div>
          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Total Qty Order', '总订单数量')}</div>
            <div class="font-mono text-2xl font-bold text-on-surface mt-1 tabular-nums">${Fmt.num(stats.totalOrderPcs)} <span class="text-xs font-normal text-text-secondary">pcs</span></div>
            <div class="text-[11px] font-mono text-text-secondary mt-1">${Fmt.num(stats.totalOrderKtn)} ${L('karton', '箱')}</div>
          </div>
          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Sudah Masuk Gudang', '已入库数量')}</div>
            <div class="font-mono text-2xl font-bold text-inbound-green mt-1 tabular-nums">${Fmt.num(stats.totalMasukPcs)} <span class="text-xs font-normal text-text-secondary">pcs</span></div>
            <div class="mt-1.5 flex items-center gap-2">
              <div class="flex-1 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full bg-inbound-green" style="width:${pctDone}%"></div></div>
              <span class="font-mono text-[11px] font-bold text-inbound-green">${pctDone}%</span>
            </div>
          </div>
          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm">
            <div class="text-[11px] font-bold uppercase text-text-secondary">${L('Belum Selesai (Sisa)', '未完成（剩余）')}</div>
            <div class="font-mono text-2xl font-bold text-outbound-orange mt-1 tabular-nums">${Fmt.num(stats.totalSisaPcs)} <span class="text-xs font-normal text-text-secondary">pcs</span></div>
            <div class="text-[11px] font-mono text-text-secondary mt-1">${Fmt.num(stats.totalSisaKtn)} ${L('karton sisa', '剩余箱数')}</div>
          </div>
        </div>
        ${isOwn ? `
          <div class="rounded-xl bg-sidebar-dark text-white p-4 shadow-md border border-slate-700 flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-amber-400 text-[20px]">payments</span>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-300">${L('Dashboard Nilai Harga PO (Khusus Owner)', 'PO 金额仪表盘（仅限老板可见）')}</span>
              </div>
              <span class="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-slate-200">OWNER ONLY</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="rounded-lg bg-white/10 p-3">
                <div class="text-[11px] text-slate-300 font-semibold">${L('Total Nilai Order PO', '订单总金额')}</div>
                <div class="font-mono text-lg font-extrabold text-white mt-0.5 tabular-nums">${Fmt.esc(renderCurSum('orderVal'))}</div>
              </div>
              <div class="rounded-lg bg-emerald-500/20 border border-emerald-400/30 p-3">
                <div class="text-[11px] text-emerald-200 font-semibold">${L('Nilai Barang Sudah Masuk', '已入库货值')}</div>
                <div class="font-mono text-lg font-extrabold text-emerald-300 mt-0.5 tabular-nums">${Fmt.esc(renderCurSum('masukVal'))}</div>
              </div>
              <div class="rounded-lg bg-orange-500/20 border border-orange-400/30 p-3">
                <div class="text-[11px] text-orange-200 font-semibold">${L('Nilai Belum Selesai (Sisa)', '未完成剩余货值')}</div>
                <div class="font-mono text-lg font-extrabold text-orange-300 mt-0.5 tabular-nums">${Fmt.esc(renderCurSum('sisaVal'))}</div>
              </div>
            </div>
          </div>
        ` : ''}
      `;

      // Group summary per PO_Internal
      const grpMap = {};
      filtered.forEach(p => {
        const key = String(p.PO_Internal || '-').trim();
        if (!grpMap[key]) {
          grpMap[key] = {
            PO_Internal: key,
            PO_Buyer: p.PO_Buyer,
            Brand: p.Brand,
            Nama_Barang: p.Nama_Barang,
            variants: 0,
            orderPcs: 0,
            masukPcs: 0,
            sisaPcs: 0,
            cur: p.Mata_Uang || 'IDR',
            orderVal: 0,
            masukVal: 0,
            sisaVal: 0
          };
        }
        const g = grpMap[key];
        const ord = Number(p.Qty_Order || 0);
        const msk = Number(p.Qty_Masuk || 0);
        const sisa = Math.max(0, ord - msk);
        g.variants++;
        g.orderPcs += ord;
        g.masukPcs += msk;
        g.sisaPcs += sisa;
        if (isOwn) {
          const h = Number(p.Harga || 0);
          g.orderVal += ord * h;
          g.masukVal += Math.min(msk, ord) * h;
          g.sisaVal += sisa * h;
        }
      });
      const groups = Object.values(grpMap);

      grpWrap.innerHTML = `
        <div class="px-4 py-3 bg-surface-container-low border-b border-border-crisp flex items-center justify-between">
          <span class="text-xs font-bold text-on-surface uppercase tracking-wider">${L('Ringkasan Monitoring per PO Internal', '按内部PO汇总监控')} (${groups.length})</span>
          <span class="text-[11px] text-text-secondary">${L('Klik baris PO untuk filter detail varian', '点击PO行可筛选明细')}</span>
        </div>
        ${!groups.length ? `<div class="p-6 text-center text-xs text-text-secondary">${L('Belum ada data PO Internal.', '暂无内部PO数据。')}</div>` : `
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <th class="py-2.5 px-3">${T('po_internal')}</th>
                  <th class="py-2.5 px-2">${T('po_buyer')} / ${T('brand')}</th>
                  <th class="py-2.5 px-2 text-center">${L('Varian', '规格数')}</th>
                  <th class="py-2.5 px-2 text-right">Qty Order</th>
                  <th class="py-2.5 px-2 text-right">${L('Sudah Masuk', '已入库')}</th>
                  <th class="py-2.5 px-2 text-right">${L('Belum Selesai', '未完成')}</th>
                  <th class="py-2.5 px-3">${L('Progres', '进度')}</th>
                  ${isOwn ? `<th class="py-2.5 px-3 text-right">${L('Nilai Order / Sisa', '订单/剩余金额')}</th>` : ''}
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${groups.map(g => {
                  const pct = g.orderPcs > 0 ? Math.min(100, Math.round((g.masukPcs / g.orderPcs) * 100)) : 0;
                  return `
                    <tr data-pick-po="${Fmt.esc(g.PO_Internal)}" class="cursor-pointer hover:bg-primary-fixed/30">
                      <td class="py-2.5 px-3 font-mono font-bold text-primary-container">${Fmt.esc(g.PO_Internal)}</td>
                      <td class="py-2.5 px-2"><span class="font-mono">${Fmt.esc(g.PO_Buyer)}</span> • <b>${Fmt.esc(g.Brand)}</b></td>
                      <td class="py-2.5 px-2 text-center font-mono">${g.variants}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(g.orderPcs)}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-bold text-inbound-green tabular-nums">${Fmt.num(g.masukPcs)}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-bold ${g.sisaPcs > 0 ? 'text-outbound-orange' : 'text-inbound-green'} tabular-nums">${Fmt.num(g.sisaPcs)}</td>
                      <td class="py-2.5 px-3 min-w-[120px]">
                        <div class="flex items-center gap-2">
                          <div class="flex-1 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full ${pct >= 100 ? 'bg-inbound-green' : 'bg-primary-container'}" style="width:${pct}%"></div></div>
                          <span class="font-mono text-[11px] font-bold">${pct}%</span>
                        </div>
                      </td>
                      ${isOwn ? `<td class="py-2.5 px-3 text-right font-mono tabular-nums"><div class="font-bold text-on-surface">${Fmt.money(g.orderVal, g.cur)}</div><div class="text-[11px] text-outbound-orange">${L('Sisa', '余')}: ${Fmt.money(g.sisaVal, g.cur)}</div></td>` : ''}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      `;

      grpWrap.querySelectorAll('[data-pick-po]').forEach(tr => {
        tr.addEventListener('click', () => {
          const val = tr.getAttribute('data-pick-po');
          filters.poInternal = filters.poInternal === val ? '' : val;
          const sel = document.getElementById('po-f-poi');
          if (sel) sel.value = filters.poInternal;
          renderBody();
        });
      });

      if (!filtered.length) {
        tblWrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">${L('Belum ada rincian PO Internal yang sesuai filter.', '暂无符合筛选条件的内部PO明细。')}</div>`;
        return;
      }

      tblWrap.innerHTML = `
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider border-b border-border-crisp">
                <th class="py-3 px-3">${T('po_internal')} / ${T('po_buyer')}</th>
                <th class="py-3 px-3">${T('brand')} / ${T('nama_barang')}</th>
                <th class="py-3 px-2">${T('warna')} / ${T('size')}</th>
                <th class="py-3 px-2 text-right">Qty Order</th>
                <th class="py-3 px-2 text-right">${L('Masuk', '已入库')}</th>
                <th class="py-3 px-2 text-right">${L('Sisa', '未完成')}</th>
                <th class="py-3 px-2">Status</th>
                ${isOwn ? `<th class="py-3 px-2 text-right">${L('Harga/pcs', '单价')}</th><th class="py-3 px-2 text-right">${L('Nilai Order', '订单金额')}</th>` : ''}
                <th class="py-3 px-3 text-right">${T('aksi')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-crisp">
              ${filtered.map(p => {
                const ord = Number(p.Qty_Order || 0);
                const msk = Number(p.Qty_Masuk || 0);
                const sisa = Math.max(0, ord - msk);
                const sisaKtn = Math.max(0, Number(p.Kemasan_Order || 0) - Number(p.Kemasan_Masuk || 0));
                const closed = String(p.Status || '').toUpperCase() === 'DITUTUP';
                return `
                  <tr class="hover:bg-surface-container-low/50">
                    <td class="py-2.5 px-3 font-mono"><div class="font-bold text-primary-container">${Fmt.esc(p.PO_Internal)}</div><div class="text-[11px] text-text-secondary">${Fmt.esc(p.PO_Buyer)}</div></td>
                    <td class="py-2.5 px-3"><div class="font-bold text-on-surface">${Fmt.esc(p.Brand)}</div><div class="text-text-secondary">${Fmt.esc(p.Nama_Barang || '-')}</div></td>
                    <td class="py-2.5 px-2 font-semibold">${Fmt.esc(p.Warna)} / <span class="font-mono">${Fmt.esc(p.Size)}</span></td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(ord)} ${Fmt.esc(p.Satuan)}<div class="font-normal text-[11px] text-text-secondary">${Fmt.num(p.Kemasan_Order)} ktn</div></td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold text-inbound-green tabular-nums">${Fmt.num(msk)}<div class="font-normal text-[11px] text-text-secondary">${Fmt.num(p.Kemasan_Masuk)} ktn</div></td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold ${sisa > 0 ? 'text-outbound-orange' : 'text-inbound-green'} tabular-nums">${Fmt.num(sisa)}<div class="font-normal text-[11px] text-text-secondary">${Fmt.num(sisaKtn)} ktn</div></td>
                    <td class="py-2.5 px-2">${statusBadge(p.Status)}</td>
                    ${isOwn ? `
                      <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.money(p.Harga, p.Mata_Uang)}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.money(ord * Number(p.Harga || 0), p.Mata_Uang)}</td>
                    ` : ''}
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">
                      ${!closed && sisa > 0 ? `<button type="button" onclick="App.go('masuk', { idPo: '${Fmt.esc(p.ID_PO)}' })" class="px-2 py-1 rounded bg-inbound-badge-bg text-inbound-badge-text font-bold mr-1">+ ${L('Masuk', '入库')}</button>` : ''}
                      ${isMgr ? `
                        <button type="button" data-po-edit="${Fmt.esc(p.ID_PO)}" class="px-2 py-1 rounded bg-primary-fixed text-primary-container font-bold mr-1">${T('edit')}</button>
                        <button type="button" data-po-tog="${Fmt.esc(p.ID_PO)}" class="px-2 py-1 rounded bg-surface-container text-on-surface font-bold mr-1">${closed ? L('Buka', '重开') : L('Tutup', '关闭')}</button>
                        <button type="button" data-po-del="${Fmt.esc(p.ID_PO)}" class="px-2 py-1 rounded bg-danger-badge-bg text-danger-red font-bold">${T('delete_btn')}</button>
                      ` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="md:hidden divide-y divide-border-crisp">
          ${filtered.map(p => {
            const ord = Number(p.Qty_Order || 0);
            const msk = Number(p.Qty_Masuk || 0);
            const sisa = Math.max(0, ord - msk);
            const closed = String(p.Status || '').toUpperCase() === 'DITUTUP';
            return `
              <div class="p-3.5 flex flex-col gap-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="font-mono font-bold text-sm text-primary-container">${Fmt.esc(p.PO_Internal)} • ${Fmt.esc(p.PO_Buyer)}</div>
                    <div class="text-xs font-semibold text-on-surface">${Fmt.esc(p.Brand)}${p.Nama_Barang ? ' — ' + Fmt.esc(p.Nama_Barang) : ''} (${Fmt.esc(p.Warna)}/${Fmt.esc(p.Size)})</div>
                  </div>
                  ${statusBadge(p.Status)}
                </div>
                <div class="grid grid-cols-3 gap-2 text-xs font-mono bg-bg-canvas rounded-lg p-2 tabular-nums">
                  <div><span class="text-[10px] text-text-secondary block">Order</span><b>${Fmt.num(ord)}</b></div>
                  <div><span class="text-[10px] text-text-secondary block">${L('Masuk', '入库')}</span><b class="text-inbound-green">${Fmt.num(msk)}</b></div>
                  <div><span class="text-[10px] text-text-secondary block">${L('Sisa', '剩余')}</span><b class="${sisa > 0 ? 'text-outbound-orange' : 'text-inbound-green'}">${Fmt.num(sisa)}</b></div>
                </div>
                ${isOwn ? `<div class="text-xs font-mono text-on-surface flex justify-between"><span>${L('Harga', '单价')}: <b>${Fmt.money(p.Harga, p.Mata_Uang)}</b></span><span>${L('Total', '总额')}: <b>${Fmt.money(ord * Number(p.Harga || 0), p.Mata_Uang)}</b></span></div>` : ''}
                <div class="flex flex-wrap justify-end gap-1.5">
                  ${!closed && sisa > 0 ? `<button type="button" onclick="App.go('masuk', { idPo: '${Fmt.esc(p.ID_PO)}' })" class="px-2.5 py-1.5 rounded-lg bg-inbound-badge-bg text-inbound-badge-text text-xs font-bold">+ ${L('Input Masuk', '录入入库')}</button>` : ''}
                  ${isMgr ? `
                    <button type="button" data-po-edit="${Fmt.esc(p.ID_PO)}" class="px-2.5 py-1.5 rounded-lg bg-primary-fixed text-primary-container text-xs font-bold">${T('edit')}</button>
                    <button type="button" data-po-del="${Fmt.esc(p.ID_PO)}" class="px-2.5 py-1.5 rounded-lg bg-danger-badge-bg text-danger-red text-xs font-bold">${T('delete_btn')}</button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      tblWrap.querySelectorAll('[data-po-edit]').forEach(btn => {
        btn.addEventListener('click', () => openPoModal(allOrders().find(x => x.ID_PO === btn.getAttribute('data-po-edit'))));
      });
      tblWrap.querySelectorAll('[data-po-tog]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const res = await Api.call('po.toggleStatus', { ID_PO: btn.getAttribute('data-po-tog') });
          if (res.success) {
            Store.patchAfterWrite({ poOrders: res.data });
            Toast.show(res.message, 'success');
            renderBody();
          } else Toast.show(res.message || 'Gagal mengubah status PO.', 'error');
        });
      });
      tblWrap.querySelectorAll('[data-po-del]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const po = allOrders().find(x => x.ID_PO === btn.getAttribute('data-po-del'));
          if (!po || !confirm(L(`Hapus baris PO "${po.PO_Internal} (${po.Warna}/${po.Size})"?`, `确定删除PO明细 "${po.PO_Internal} (${po.Warna}/${po.Size})"？`))) return;
          const res = await Api.call('po.hapus', { ID_PO: po.ID_PO });
          if (res.success) {
            Store.patchAfterWrite({ poOrders: res.data });
            Toast.show(res.message, 'success');
            renderBody();
          } else Toast.show(res.message || 'Gagal menghapus PO.', 'error');
        });
      });
    };

    _activeRefreshFn = () => renderBody();
    renderBody();

    const bind = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => { filters[key] = e.target.value; renderBody(); });
      el.addEventListener('change', (e) => { filters[key] = e.target.value; renderBody(); });
    };
    bind('po-search', 'q');
    bind('po-f-brand', 'brand');
    bind('po-f-poi', 'poInternal');
    bind('po-f-status', 'status');

    document.getElementById('po-f-reset').addEventListener('click', () => {
      Object.keys(filters).forEach(k => { filters[k] = ''; });
      ['po-search', 'po-f-brand', 'po-f-poi', 'po-f-status'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      renderBody();
    });

    const openUploadPoModal = () => {
      let parsed = null;
      Modal.open(`
        <div class="p-4 border-b border-border-crisp flex items-center justify-between">
          <div>
            <span class="text-[11px] font-mono font-bold text-inbound-green uppercase">${L('IMPORT MASSAL EXCEL', 'EXCEL 批量导入')}</span>
            <h3 class="font-bold text-base text-on-surface">${L('Upload Excel PO Internal', '上传内部PO Excel')}</h3>
          </div>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <div class="p-4 flex flex-col gap-3.5 overflow-y-auto">
          <div class="rounded-xl bg-primary-fixed/40 border border-primary-fixed-dim p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="text-on-surface">
              <b>${L('Langkah 1:', '第1步：')}</b> ${L('Gunakan template resmi agar urutan kolom sesuai.', '请使用官方模板以确保列名匹配。')}
            </div>
            <button type="button" id="pu-dl-tpl" class="px-3 py-1.5 rounded-lg bg-white border border-primary-container/40 text-primary-container font-bold flex items-center gap-1 shadow-xs">
              <span class="material-symbols-outlined text-[16px]">download</span>
              ${L('Unduh Template (.xlsx)', '下载模板 (.xlsx)')}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label class="font-bold text-on-surface block mb-1">${L('Langkah 2: Pilih File Excel (.xlsx / .xls / .csv)', '第2步：选择 Excel 文件')}</label>
              <input id="pu-file" type="file" accept=".xlsx,.xls,.csv"
                class="w-full p-2 rounded-lg border border-border-crisp bg-bg-canvas text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-primary-container file:text-white file:font-bold" />
            </div>
            <div>
              <label class="font-bold text-on-surface block mb-1">${L('Jika Data PO + Warna/Size Sudah Ada:', '若 PO + 颜色/尺码已存在：')}</label>
              <select id="pu-mode" class="w-full h-[42px] px-2.5 rounded-lg border border-border-crisp bg-bg-canvas text-xs font-semibold">
                <option value="skip">${L('Lewati baris yang sudah ada (Aman)', '跳过已存在行（安全）')}</option>
                <option value="upsert">${L('Perbarui Qty Order / Harga yang sudah ada', '更新已存在订单数量/单价')}</option>
              </select>
            </div>
          </div>

          <div id="pu-preview" class="hidden flex flex-col gap-2"></div>

          <div class="flex gap-2 pt-1">
            <button type="button" onclick="Modal.close()" class="flex-1 h-11 rounded-xl border border-border-crisp text-sm font-bold text-text-secondary">${T('cancel')}</button>
            <button type="button" id="pu-submit" disabled class="flex-1 h-11 rounded-xl bg-inbound-green disabled:opacity-40 text-white text-sm font-bold flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">cloud_upload</span>
              <span id="pu-submit-txt">${L('Import ke Sistem', '导入系统')}</span>
            </button>
          </div>
        </div>
      `, 'md:max-w-3xl');

      document.getElementById('pu-dl-tpl').addEventListener('click', () => DocExport.downloadPoTemplate(isOwn));

      const prevEl = document.getElementById('pu-preview');
      const subBtn = document.getElementById('pu-submit');
      const subTxt = document.getElementById('pu-submit-txt');

      document.getElementById('pu-file').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        prevEl.classList.remove('hidden');
        prevEl.innerHTML = `<div class="p-4 text-center text-xs text-text-secondary">${L('Membaca file Excel...', '正在解析 Excel 文件...')}</div>`;
        subBtn.disabled = true;
        try {
          parsed = await DocExport.parseExcelPoFile(file, isOwn);
          const showRows = parsed.validRows.slice(0, 50);
          prevEl.innerHTML = `
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-inbound-badge-bg text-inbound-badge-text font-bold">${parsed.validRows.length} ${L('Baris Valid', '有效行')}</span>
              ${parsed.errors.length ? `<span class="px-2.5 py-1 rounded-full bg-danger-badge-bg text-danger-badge-text font-bold">${parsed.errors.length} ${L('Baris Error', '错误行')}</span>` : ''}
            </div>
            ${parsed.errors.length ? `
              <div class="rounded-lg bg-danger-badge-bg/60 border border-danger-red/30 p-2.5 text-[11px] text-danger-badge-text max-h-28 overflow-y-auto">
                ${parsed.errors.slice(0, 20).map(err => `<div>• ${Fmt.esc(err)}</div>`).join('')}
                ${parsed.errors.length > 20 ? `<div>... dan ${parsed.errors.length - 20} error lainnya.</div>` : ''}
              </div>
            ` : ''}
            ${showRows.length ? `
              <div class="rounded-xl border border-border-crisp overflow-x-auto max-h-56">
                <table class="w-full text-left border-collapse text-[11px]">
                  <thead class="sticky top-0 bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                    <tr>
                      <th class="py-2 px-2">#</th><th class="py-2 px-2">${T('po_internal')}</th><th class="py-2 px-2">${T('po_buyer')}</th>
                      <th class="py-2 px-2">${T('brand')}</th><th class="py-2 px-2">${T('warna')}/${T('size')}</th>
                      <th class="py-2 px-2 text-right">Qty</th><th class="py-2 px-2 text-right">${T('karton')}</th>
                      ${isOwn ? `<th class="py-2 px-2 text-right">${L('Harga', '单价')}</th>` : ''}
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-border-crisp">
                    ${showRows.map(r => `
                      <tr>
                        <td class="py-1.5 px-2 text-text-secondary">${r._lineNo}</td>
                        <td class="py-1.5 px-2 font-mono font-bold text-primary-container">${Fmt.esc(r.PO_Internal)}</td>
                        <td class="py-1.5 px-2 font-mono">${Fmt.esc(r.PO_Buyer)}</td>
                        <td class="py-1.5 px-2">${Fmt.esc(r.Brand)}${r.Nama_Barang ? ' • ' + Fmt.esc(r.Nama_Barang) : ''}</td>
                        <td class="py-1.5 px-2">${Fmt.esc(r.Warna)} / <b>${Fmt.esc(r.Size)}</b></td>
                        <td class="py-1.5 px-2 text-right font-mono font-bold">${Fmt.num(r.Qty_Order)} ${Fmt.esc(r.Satuan)}</td>
                        <td class="py-1.5 px-2 text-right font-mono">${Fmt.num(r.Kemasan_Order)}</td>
                        ${isOwn ? `<td class="py-1.5 px-2 text-right font-mono">${Fmt.money(r.Harga, r.Mata_Uang)}</td>` : ''}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              ${parsed.validRows.length > 50 ? `<div class="text-[11px] text-text-secondary">Menampilkan 50 dari ${parsed.validRows.length} baris valid.</div>` : ''}
            ` : ''}
          `;
          subBtn.disabled = parsed.validRows.length === 0 || parsed.validRows.length > 2000;
          subTxt.textContent = parsed.validRows.length
            ? L(`Import ${parsed.validRows.length} Baris ke Sistem`, `导入 ${parsed.validRows.length} 行数据`)
            : L('Import ke Sistem', '导入系统');
        } catch (err) {
          parsed = null;
          prevEl.innerHTML = `<div class="p-3 rounded-lg bg-danger-badge-bg text-danger-badge-text text-xs font-semibold">${Fmt.esc(err.message || 'Gagal membaca file Excel.')}</div>`;
        }
      });

      subBtn.addEventListener('click', async () => {
        if (!parsed || !parsed.validRows.length) return;
        subBtn.disabled = true;
        subTxt.textContent = L('Mengimpor...', '正在导入...');
        const mode = document.getElementById('pu-mode').value;
        const cleanItems = parsed.validRows.map(({ _lineNo, ...rest }) => rest);
        const res = await Api.call('po.import', { items: cleanItems, mode });
        if (res.success && res.data) {
          Store.patchAfterWrite({ poOrders: res.data.poOrders });
          Toast.show(res.message, 'success');
          Modal.close();
          renderBody();
        } else {
          Toast.show((res && res.message) || L('Gagal mengimpor PO Internal.', '导入内部PO失败。'), 'error');
          subBtn.disabled = false;
          subTxt.textContent = L(`Import ${parsed.validRows.length} Baris ke Sistem`, `导入 ${parsed.validRows.length} 行数据`);
        }
      });
    };

    const addBtn = document.getElementById('po-btn-add');
    if (addBtn) addBtn.addEventListener('click', () => openPoModal(null));
    const tplBtn = document.getElementById('po-btn-tpl');
    if (tplBtn) tplBtn.addEventListener('click', () => DocExport.downloadPoTemplate(isOwn));
    const upBtn = document.getElementById('po-btn-upload');
    if (upBtn) upBtn.addEventListener('click', () => openUploadPoModal());

    document.getElementById('po-btn-excel').addEventListener('click', () => {
      const data = getFiltered();
      DocExport.exportExcel(data.map(p => {
        const ord = Number(p.Qty_Order || 0);
        const msk = Number(p.Qty_Masuk || 0);
        const sisa = Math.max(0, ord - msk);
        const row = {
          PO_Internal: p.PO_Internal,
          PO_Buyer: p.PO_Buyer,
          Brand: p.Brand,
          Nama_Barang: p.Nama_Barang || '-',
          Warna: p.Warna,
          Size: p.Size,
          Qty_Order: ord,
          Kemasan_Order: Number(p.Kemasan_Order || 0),
          Qty_Masuk: msk,
          Kemasan_Masuk: Number(p.Kemasan_Masuk || 0),
          Qty_Belum_Selesai: sisa,
          Satuan: p.Satuan || 'Pcs',
          Status: p.Status
        };
        if (isOwn) {
          row.Mata_Uang = p.Mata_Uang || 'IDR';
          row.Harga_Satuan = Number(p.Harga || 0);
          row.Total_Nilai_Order = ord * Number(p.Harga || 0);
          row.Nilai_Belum_Selesai = sisa * Number(p.Harga || 0);
        }
        return row;
      }), 'PO_Internal', 'Monitoring_PO_Internal_WMS.xlsx');
    });

    document.getElementById('po-btn-pdf').addEventListener('click', () => {
      const data = getFiltered();
      const head = ['PO Internal', 'PO Buyer', 'Brand', 'Warna/Size', 'Order', 'Masuk', 'Sisa', 'Ktn Order', 'Status'];
      if (isOwn) head.push('Harga', 'Nilai Order');
      DocExport.exportPdfTable(
        'Laporan Monitoring PO Internal — WMS Gudang',
        `Total Baris: ${data.length}`,
        head,
        data.map(p => {
          const ord = Number(p.Qty_Order || 0);
          const msk = Number(p.Qty_Masuk || 0);
          const sisa = Math.max(0, ord - msk);
          const r = [p.PO_Internal, p.PO_Buyer, p.Brand, `${p.Warna}/${p.Size}`, ord, msk, sisa, Number(p.Kemasan_Order || 0), p.Status];
          if (isOwn) r.push(Fmt.money(p.Harga, p.Mata_Uang), Fmt.money(ord * Number(p.Harga || 0), p.Mata_Uang));
          return r;
        }),
        'Monitoring_PO_Internal_WMS.pdf',
        true
      );
    });
  }

  return {
    wrapDesktopShell,
    refreshActiveView,
    renderDashboard,
    renderApprovalSto,
    renderLaporan,
    renderLaporanKeluar,
    renderKartuStok,
    renderPoInternal,
    renderMasterLokator,
    renderMasterBuyer,
    renderManajemenUser,
    renderPerbaikanData
  };
})();
