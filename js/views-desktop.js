/**
 * ============================================================================
 * VIEWS DESKTOP & ANALYTICS (Pages 8–12 — Industrial Precision Stitch UI)
 * ============================================================================
 */
window.ViewsDesktop = (function () {
  function wrapDesktopShell(activeRoute, pageTitle, contentHtml) {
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
      <aside class="fixed left-0 top-0 h-full w-[228px] bg-sidebar-dark text-white z-40 flex flex-col justify-between py-6 px-3.5">
        <div class="flex flex-col gap-6">
          <div class="flex items-center gap-2.5 px-2">
            <div class="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
              ${ViewsMobile.logoSvg('w-5 h-5 text-white')}
            </div>
            <div class="min-w-0">
              <div class="font-bold text-sm tracking-tight text-white uppercase leading-tight">WMS GUDANG</div>
              <div class="text-[11px] text-slate-400 truncate">${Fmt.esc(Store.roleLabel(u.role))}</div>
            </div>
          </div>

          <nav class="flex flex-col gap-1">
            ${navBtn('dashboard', 'dashboard', 'Dashboard')}
            ${navBtn('scan', 'qr_code_scanner', 'Scan Barcode')}
            ${navBtn('beranda', 'smartphone', 'Mode Operasi HP')}
            ${navBtn('approval-sto', 'fact_check', 'Approval STO', pendingSto > 0 ? pendingSto : '')}
            ${navBtn('perbaikan-data', 'edit_square', 'Perbaikan Data')}
            ${navBtn('laporan', 'assignment', 'Laporan Stok & Log')}
            ${navBtn('master-lokator', 'qr_code_2', 'Master Lokator & Label')}
            ${isOwn ? navBtn('manajemen-user', 'manage_accounts', 'Akun, Audit & Sistem') : ''}
          </nav>
        </div>

        <div class="pt-4 border-t border-white/10 flex flex-col gap-1">
          <button type="button" id="desk-sync" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white">
            <span class="material-symbols-outlined text-[18px]">sync</span>
            <span>Sinkronkan Data</span>
          </button>
          <button type="button" id="desk-logout" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-red-400 hover:bg-red-500/15">
            <span class="material-symbols-outlined text-[20px]">logout</span>
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div class="pl-[228px] min-h-screen bg-bg-canvas">
        <header class="fixed top-0 left-[228px] right-0 h-16 bg-surface-white/95 backdrop-blur-md border-b border-border-crisp z-30 px-6 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <h1 class="font-bold text-lg text-on-surface">${Fmt.esc(pageTitle)}</h1>
            ${Store.state.syncing ? `<span class="px-2.5 py-0.5 rounded-full bg-sto-badge-bg text-sto-badge-text text-xs font-semibold">Menyinkronkan...</span>` : ''}
          </div>
          <div class="flex items-center gap-3">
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
          <title>${d.label} Masuk: ${Fmt.num(d.inPcs)} pcs</title>
        </rect>
        <rect x="${xBase + barW + 3}" y="${190 - hOut}" width="${barW}" height="${hOut}" rx="3" fill="#EA580C" opacity="0.88">
          <title>${d.label} Keluar: ${Fmt.num(d.outPcs)} pcs</title>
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
            <div class="text-xs font-mono text-primary-container uppercase tracking-wider">Ringkasan Eksekutif • Real-time</div>
            <h2 class="text-xl font-bold text-on-surface">Dashboard Gudang Barang Jadi</h2>
          </div>
          <div class="flex items-center gap-2">
            <select id="dash-days" class="h-10 px-3 rounded-lg bg-surface-white border border-border-crisp text-sm font-semibold">
              <option value="1" ${days === 1 ? 'selected' : ''}>Hari Ini</option>
              <option value="7" ${days === 7 ? 'selected' : ''}>7 Hari Terakhir</option>
              <option value="30" ${days === 30 ? 'selected' : ''}>30 Hari Terakhir</option>
            </select>
            <button type="button" id="dash-pdf-btn" class="h-10 px-4 rounded-lg bg-surface-white border border-border-crisp text-primary-container text-sm font-bold hover:bg-primary-fixed/30 flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              Unduh Ringkasan PDF
            </button>
          </div>
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">Total Stok Aktif</span>
                <div class="text-2xl font-bold text-on-surface tabular-nums mt-1">${Fmt.num(stats.totalPcs)} <span class="text-sm font-normal text-text-secondary">pcs</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-primary-container">
                <span class="material-symbols-outlined">inventory_2</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono text-text-secondary tabular-nums">${Fmt.num(stats.totalKtn)} karton</span>
              <span class="px-2 py-0.5 rounded-full bg-primary-fixed text-primary-container font-semibold">${Store.state.stock.length} SKU</span>
            </div>
          </div>

          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">PO Buyer Aktif</span>
                <div class="text-2xl font-bold text-on-surface tabular-nums mt-1">${Fmt.num(stats.activePoCount)} <span class="text-sm font-normal text-text-secondary">PO</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-secondary-fixed flex items-center justify-center text-secondary">
                <span class="material-symbols-outlined">assignment_turned_in</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-text-secondary">${topBrands.length} Brand Aktif</span>
              <span class="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">${locs.length} Lokator</span>
            </div>
          </div>

          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">Masuk Hari Ini</span>
                <div class="text-2xl font-bold text-inbound-green tabular-nums mt-1">+${Fmt.num(stats.todayInPcs)} <span class="text-sm font-normal text-text-secondary">pcs</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-inbound-badge-bg flex items-center justify-center text-inbound-green">
                <span class="material-symbols-outlined">south_west</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono text-text-secondary tabular-nums">${Fmt.num(stats.todayInKtn)} ktn</span>
              <span class="px-2 py-0.5 rounded-full bg-inbound-badge-bg text-inbound-badge-text font-semibold">Dari Produksi</span>
            </div>
          </div>

          <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-xs font-semibold uppercase text-text-secondary">Keluar Hari Ini</span>
                <div class="text-2xl font-bold text-outbound-orange tabular-nums mt-1">-${Fmt.num(stats.todayOutPcs)} <span class="text-sm font-normal text-text-secondary">pcs</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-danger-badge-bg flex items-center justify-center text-outbound-orange">
                <span class="material-symbols-outlined">north_east</span>
              </div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="font-mono text-text-secondary tabular-nums">${Fmt.num(stats.todayOutKtn)} ktn</span>
              <span class="px-2 py-0.5 rounded-full bg-danger-badge-bg text-outbound-orange font-semibold">Ke Buyer</span>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bg-surface-white rounded-xl p-5 border border-border-crisp shadow-sm flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-bold text-base text-on-surface">Arus Barang Masuk vs Keluar</h3>
                <p class="text-xs text-text-secondary">Volume harian (pcs) selama ${days} hari terakhir</p>
              </div>
              <div class="flex items-center gap-3 text-xs font-semibold">
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-inbound-green"></span>Masuk</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-outbound-orange"></span>Keluar</span>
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
              <h3 class="font-bold text-base text-on-surface">Komposisi Stok per Brand</h3>
              <p class="text-xs text-text-secondary">Distribusi total ${Fmt.num(stats.totalPcs)} pcs</p>
            </div>
            <div class="flex flex-col sm:flex-row items-center gap-5 my-auto">
              <div class="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 120 120" class="w-full h-full -rotate-90">${donutSegs}</svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span class="font-bold text-lg text-on-surface tabular-nums">${Fmt.num(stats.totalPcs)}</span>
                  <span class="text-[11px] text-text-secondary">Total Pcs</span>
                </div>
              </div>
              <div class="flex flex-col gap-2 w-full min-w-0">
                ${!topBrands.length ? `<p class="text-xs text-text-secondary">Belum ada data stok.</p>` : topBrands.map((b, i) => `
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
                <h3 class="font-bold text-base text-on-surface">Utilisasi ${locs.length} Lokator Gudang</h3>
                <p id="dash-loc-info" class="text-xs text-text-secondary">Klik lokator untuk langsung melihat isi stoknya</p>
              </div>
              <div class="flex items-center gap-2 text-[11px] text-text-secondary">
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-surface-container-low border border-border-crisp"></span>Kosong</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-secondary-fixed"></span>Terisi</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-primary-container"></span>Padat</span>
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
                <h3 class="font-bold text-base text-on-surface">Aktivitas Terbaru</h3>
                <p class="text-xs text-text-secondary">5 transaksi pergerakan stok terakhir</p>
              </div>
              <button type="button" data-go="riwayat" class="text-xs font-bold text-primary-container hover:underline">Lihat Semua →</button>
            </div>
            <div class="flex flex-col gap-2">
              ${!recentLogs.length ? `<p class="text-xs text-text-secondary py-6 text-center">Belum ada transaksi tercatat.</p>` : recentLogs.map(l => `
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

    wrapDesktopShell('dashboard', 'Dashboard Eksekutif', html);

    document.getElementById('dash-days').addEventListener('change', (e) => renderDashboard({ days: e.target.value }));
    document.getElementById('dash-pdf-btn').addEventListener('click', () => {
      DocExport.exportPdfTable(
        'Ringkasan Stok Gudang Barang Jadi',
        `Total: ${Fmt.num(stats.totalPcs)} pcs (${Fmt.num(stats.totalKtn)} ktn) • ${stats.activePoCount} PO Aktif`,
        ['Lokator', 'Nama Barang', 'Brand', 'PO Buyer', 'Warna/Size', 'Qty (pcs)', 'Karton'],
        Store.state.stock.map(s => [s.Lokator, s.Nama_Barang, s.Brand, s.PO_Buyer, `${s.Warna}/${s.Size}`, s.Qty_Pcs, s.Kemasan_Karton]),
        'Ringkasan_Dashboard_WMS.pdf',
        false
      );
    });
    document.querySelectorAll('[data-dash-loc]').forEach(b => {
      b.addEventListener('mouseenter', () => {
        document.getElementById('dash-loc-info').textContent = `Lokator ${b.getAttribute('data-dash-loc')}: ${Fmt.num(b.getAttribute('data-qty'))} pcs tersimpan`;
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
            <button type="button" data-sto-tab="MENUNGGU_APPROVAL" class="flex-1 py-2 px-2 rounded-lg ${tab === 'MENUNGGU_APPROVAL' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">Menunggu (${cPend})</button>
            <button type="button" data-sto-tab="DISETUJUI" class="flex-1 py-2 px-2 rounded-lg ${tab === 'DISETUJUI' ? 'bg-white text-inbound-green shadow-sm' : 'text-text-secondary'}">Disetujui (${cAppr})</button>
            <button type="button" data-sto-tab="DITOLAK" class="flex-1 py-2 px-2 rounded-lg ${tab === 'DITOLAK' ? 'bg-white text-danger-red shadow-sm' : 'text-text-secondary'}">Ditolak (${cRej})</button>
          </div>

          <div class="flex flex-col gap-2.5">
            ${!filtered.length ? `
              <div class="bg-surface-white rounded-xl p-8 border border-border-crisp text-center text-xs text-text-secondary">
                Tidak ada dokumen STO pada status ini.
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
                  <div class="text-xs text-on-surface font-medium">Lokator <b>${Fmt.esc(d.Lokator)}</b> • Petugas: ${Fmt.esc(d.Petugas_STO)} • ${Fmt.dateTime(d.Tanggal_STO)}</div>
                  <div class="flex items-center gap-2 text-xs font-mono">
                    <span class="px-2 py-0.5 rounded bg-bg-canvas">${d.items.length} Item</span>
                    <span class="px-2 py-0.5 rounded ${netDiff === 0 ? 'bg-inbound-badge-bg text-inbound-badge-text' : 'bg-danger-badge-bg text-danger-badge-text'}">Net Selisih: ${netDiff > 0 ? '+' : ''}${netDiff} pcs</span>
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
              <p class="font-semibold text-on-surface">Semua antrean STO telah ditinjau</p>
              <p class="text-xs">Pilih tab Disetujui / Ditolak atau terbitkan PDF Berita Acara STO.</p>
            </div>
          ` : `
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-border-crisp pb-3">
              <div>
                <h3 class="font-bold text-lg text-on-surface">Detail ${Fmt.esc(activeDoc.ID_STO)} — Lokator ${Fmt.esc(activeDoc.Lokator)}</h3>
                <p class="text-xs text-text-secondary">Petugas: ${Fmt.esc(activeDoc.Petugas_STO)} • ${Fmt.dateTime(activeDoc.Tanggal_STO)}</p>
              </div>
              <button type="button" id="btn-doc-sto-pdf" class="px-3.5 py-2 rounded-lg bg-primary-fixed text-primary-container hover:bg-primary-fixed-dim text-xs font-bold flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[16px]">qr_code_2</span>
                Terbitkan Berita Acara PDF Ber-QR
              </button>
            </div>

            <div class="overflow-x-auto rounded-xl border border-border-crisp">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider">
                    <th class="py-2.5 px-3">Barang / Brand</th>
                    <th class="py-2.5 px-2">PO / Warna / Size</th>
                    <th class="py-2.5 px-2 text-right">Sistem</th>
                    <th class="py-2.5 px-2 text-right">Fisik</th>
                    <th class="py-2.5 px-2 text-right">Selisih</th>
                    <th class="py-2.5 px-3">Keterangan</th>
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
                <label class="text-xs font-bold text-on-surface block mb-1">Catatan Validator (wajib jika tolak)</label>
                <textarea id="sto-val-note" rows="2" placeholder="Tambahkan catatan audit atau alasan hitung ulang..."
                  class="w-full p-3 rounded-xl bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"></textarea>
              </div>
              <div class="flex flex-wrap justify-end gap-2.5 pt-1">
                <button type="button" id="btn-sto-reject" class="px-4 py-2.5 rounded-lg bg-danger-badge-bg text-danger-red hover:bg-danger-red hover:text-white text-sm font-bold flex items-center gap-1.5 transition-colors">
                  <span class="material-symbols-outlined text-[18px]">replay</span>
                  TOLAK &amp; HITUNG ULANG
                </button>
                <button type="button" id="btn-sto-approve" class="px-5 py-2.5 rounded-lg bg-inbound-green hover:bg-inbound-badge-text text-white text-sm font-bold flex items-center gap-1.5 shadow-sm transition-colors">
                  <span class="material-symbols-outlined text-[18px]">check_circle</span>
                  SETUJUI &amp; SESUAIKAN STOK
                </button>
              </div>
            ` : `
              <div class="rounded-xl bg-bg-canvas p-3 text-xs text-text-secondary">
                Divalidasi oleh <b>${Fmt.esc(activeDoc.Validator || '-')}</b> pada ${Fmt.dateTime(activeDoc.Waktu_Validasi)}.
              </div>
            `}
          `}
        </div>
      </div>
    `;

    wrapDesktopShell('approval-sto', 'Approval Stock Opname (STO)', html);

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
          btnApp.textContent = 'Memproses...';
          const res = await Api.call('sto.approve', { ID_STO: activeDoc.ID_STO, catatan: document.getElementById('sto-val-note').value.trim() });
          if (res.success) {
            Store.patchAfterWrite(res.data);
            Toast.show(res.message, 'success');
            renderApprovalSto({ tab: 'DISETUJUI', idSto: activeDoc.ID_STO });
          } else {
            Toast.show(res.message, 'error');
            btnApp.disabled = false;
            btnApp.textContent = 'SETUJUI & SESUAIKAN STOK';
          }
        });
      }
      if (btnRej) {
        btnRej.addEventListener('click', async () => {
          const cat = document.getElementById('sto-val-note').value.trim();
          if (!cat) return Toast.show('Catatan alasan penolakan wajib diisi.', 'warning');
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
  function renderLaporan(defaultTab) {
    let activeTab = defaultTab === 'riwayat' ? 'riwayat' : 'stok';
    const filters = { q: '', lokator: '', brand: '', warna: '', size: '', jenis: '', from: '', to: '' };
    let page = 1;
    const pageSize = 25;

    const locs = Store.getDistinctField(Store.state.locators, 'Kode_Lokator');
    const brands = Store.getDistinctField(Store.state.stock.concat(Store.state.logs), 'Brand');
    const warnas = Store.getDistinctField(Store.state.stock.concat(Store.state.logs), 'Warna');
    const sizes = Store.getDistinctField(Store.state.stock.concat(Store.state.logs), 'Size');

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="inline-flex p-1 rounded-xl bg-surface-container-low">
            <button type="button" id="rep-tab-stok" class="px-4 py-2 rounded-lg text-sm font-bold transition-all">Stok Saat Ini</button>
            <button type="button" id="rep-tab-log" class="px-4 py-2 rounded-lg text-sm font-bold transition-all">Riwayat Transaksi</button>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="rep-btn-excel" class="px-3.5 py-2 rounded-lg bg-white border border-inbound-green/40 text-inbound-green hover:bg-inbound-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">table_view</span>
              UNDUH EXCEL
            </button>
            <button type="button" id="rep-btn-pdf" class="px-3.5 py-2 rounded-lg bg-white border border-danger-red/40 text-danger-red hover:bg-danger-badge-bg text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              UNDUH PDF
            </button>
          </div>
        </div>

        <!-- Multi-Filter Bar -->
        <div class="bg-surface-white rounded-xl p-4 border border-border-crisp shadow-sm flex flex-col gap-3">
          <div class="relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[20px]">search</span>
            <input id="rep-search" type="text" placeholder="Cari Nama Barang, PO Buyer, PO Internal, atau Keterangan..."
              class="w-full h-10 pl-10 pr-4 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container" />
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            <select id="f-lok" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              <option value="">Lokator: Semua</option>
              ${locs.map(x => `<option value="${Fmt.esc(x)}">${Fmt.esc(x)}</option>`).join('')}
            </select>
            <select id="f-brand" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              <option value="">Brand: Semua</option>
              ${brands.map(x => `<option value="${Fmt.esc(x)}">${Fmt.esc(x)}</option>`).join('')}
            </select>
            <select id="f-warna" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              <option value="">Warna: Semua</option>
              ${warnas.map(x => `<option value="${Fmt.esc(x)}">${Fmt.esc(x)}</option>`).join('')}
            </select>
            <select id="f-size" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              <option value="">Size: Semua</option>
              ${sizes.map(x => `<option value="${Fmt.esc(x)}">${Fmt.esc(x)}</option>`).join('')}
            </select>
            <select id="f-jenis" class="h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp font-semibold">
              <option value="">Jenis: Semua</option>
              <option value="MASUK_PRODUKSI">MASUK PRODUKSI</option>
              <option value="KELUAR_BUYER">KELUAR BUYER</option>
              <option value="PINDAH_LOKASI">PINDAH LOKASI</option>
              <option value="PENYESUAIAN_STO">PENYESUAIAN STO</option>
              <option value="KOREKSI_DATA">KOREKSI DATA</option>
              <option value="BATAL_TRANSAKSI">BATAL TRANSAKSI</option>
            </select>
            <button type="button" id="rep-reset" class="h-9 px-2 rounded-lg text-primary-container font-bold hover:bg-primary-fixed/40">Reset Filter</button>
          </div>
          <div id="rep-date-row" class="hidden grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div><label class="text-[11px] text-text-secondary">Dari Tanggal</label><input id="f-from" type="date" class="w-full h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" /></div>
            <div><label class="text-[11px] text-text-secondary">Sampai Tanggal</label><input id="f-to" type="date" class="w-full h-9 px-2 rounded-lg bg-bg-canvas border border-border-crisp" /></div>
          </div>
        </div>

        <div id="rep-table-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>
      </div>
    `;

    wrapDesktopShell(activeTab === 'riwayat' ? 'riwayat' : 'laporan', 'Stok & Laporan Gudang', html);

    const getFiltered = () => {
      const q = filters.q.toLowerCase();
      if (activeTab === 'stok') {
        return Store.state.stock.filter(s => {
          if (filters.lokator && s.Lokator !== filters.lokator) return false;
          if (filters.brand && s.Brand !== filters.brand) return false;
          if (filters.warna && s.Warna !== filters.warna) return false;
          if (filters.size && s.Size !== filters.size) return false;
          if (q && ![s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Lokator, s.Warna, s.Size, s.Keterangan].join(' ').toLowerCase().includes(q)) return false;
          return true;
        });
      }
      return Store.state.logs.filter(l => {
        if (filters.lokator && l.Lokator_Asal !== filters.lokator && l.Lokator_Tujuan !== filters.lokator) return false;
        if (filters.brand && l.Brand !== filters.brand) return false;
        if (filters.warna && l.Warna !== filters.warna) return false;
        if (filters.size && l.Size !== filters.size) return false;
        if (filters.jenis && l.Jenis_Transaksi !== filters.jenis) return false;
        const dStr = String(l.Timestamp || '').slice(0, 10);
        if (filters.from && dStr < filters.from) return false;
        if (filters.to && dStr > filters.to) return false;
        if (q && ![l.ID_Transaksi, l.Nama_Barang, l.Brand, l.PO_Buyer, l.PO_Internal, l.Lokator_Asal, l.Lokator_Tujuan, l.Petugas_Nama, l.Keterangan].join(' ').toLowerCase().includes(q)) return false;
        return true;
      });
    };

    const renderTable = () => {
      const btnStok = document.getElementById('rep-tab-stok');
      const btnLog = document.getElementById('rep-tab-log');
      const dateRow = document.getElementById('rep-date-row');
      const jenisEl = document.getElementById('f-jenis');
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
      if (page > totalPages) page = totalPages;
      const slice = rows.slice((page - 1) * pageSize, page * pageSize);
      const wrap = document.getElementById('rep-table-wrap');

      if (!rows.length) {
        wrap.innerHTML = `<div class="p-10 text-center text-sm text-text-secondary">Tidak ada data sesuai filter pencarian.</div>`;
        return;
      }

      const isMgr = Store.isManagerOrOwner();

      if (activeTab === 'stok') {
        wrap.innerHTML = `
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase tracking-wider border-b border-border-crisp">
                  <th class="py-3 px-3">Lokator</th><th class="py-3 px-3">Nama Barang</th><th class="py-3 px-2">Brand</th>
                  <th class="py-3 px-2">PO Buyer</th><th class="py-3 px-2">PO Internal</th><th class="py-3 px-2">Warna</th>
                  <th class="py-3 px-2">Size</th><th class="py-3 px-2 text-right">Qty (pcs)</th><th class="py-3 px-2 text-right">Karton</th>
                  <th class="py-3 px-2">Satuan</th><th class="py-3 px-3">Keterangan</th>
                  ${isMgr ? `<th class="py-3 px-2 text-right">Aksi</th>` : ''}
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${slice.map(s => `
                  <tr class="hover:bg-surface-container-low/50">
                    <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono font-bold">${Fmt.esc(s.Lokator)}</span></td>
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
                    ${isMgr ? `<td class="py-2.5 px-2 text-right"><button type="button" onclick="App.go('perbaikan-data', { tab: 'stok', idStok: '${Fmt.esc(s.ID_Stok)}' })" class="px-2 py-1 rounded bg-primary-fixed text-primary-container font-bold">Perbaiki</button></td>` : ''}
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
                <div class="text-xs font-mono text-text-secondary">${Fmt.esc(s.PO_Buyer)} • ${Fmt.esc(s.PO_Internal)} • ${Fmt.esc(s.Warna)}/${Fmt.esc(s.Size)}</div>
                <div class="flex items-center justify-between text-xs pt-1">
                  <span class="font-bold text-on-surface tabular-nums">${Fmt.num(s.Qty_Pcs)} ${Fmt.esc(s.Satuan)} • ${Fmt.num(s.Kemasan_Karton)} ktn</span>
                  ${isMgr ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'stok', idStok: '${Fmt.esc(s.ID_Stok)}' })" class="px-2.5 py-1 rounded bg-primary-fixed text-primary-container font-bold">Perbaiki</button>` : `<span class="text-text-secondary truncate max-w-[160px]">${Fmt.esc(s.Keterangan || '')}</span>`}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="px-4 py-3 bg-bg-canvas border-t border-border-crisp flex items-center justify-between text-xs">
            <span class="text-text-secondary">Menampilkan ${slice.length} dari ${rows.length} data</span>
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
                  <th class="py-3 px-3">Waktu</th><th class="py-3 px-2">Jenis</th><th class="py-3 px-3">Nama Barang</th>
                  <th class="py-3 px-2">PO Buyer</th><th class="py-3 px-2">Rute Lokator</th><th class="py-3 px-2 text-right">Qty</th>
                  <th class="py-3 px-2 text-right">Karton</th><th class="py-3 px-2">Petugas</th><th class="py-3 px-3">Keterangan</th><th class="py-3 px-2 text-right">Struk</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-crisp">
                ${slice.map((l, idx) => {
                  const canFix = isMgr && ['MASUK_PRODUKSI', 'KELUAR_BUYER', 'PINDAH_LOKASI'].includes(l.Jenis_Transaksi) && String(l.Keterangan || '').indexOf('[DIBATALKAN') === -1;
                  return `
                  <tr class="hover:bg-surface-container-low/50">
                    <td class="py-2.5 px-3 whitespace-nowrap text-text-secondary">${Fmt.dateTime(l.Timestamp)}</td>
                    <td class="py-2.5 px-2">${Fmt.trxBadge(l.Jenis_Transaksi)}</td>
                    <td class="py-2.5 px-3 font-semibold text-on-surface">${Fmt.esc(l.Nama_Barang)} <span class="text-text-secondary font-normal">(${Fmt.esc(l.Brand)} • ${Fmt.esc(l.Warna)}/${Fmt.esc(l.Size)})</span></td>
                    <td class="py-2.5 px-2 font-mono">${Fmt.esc(l.PO_Buyer)}</td>
                    <td class="py-2.5 px-2 font-mono">${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)}</td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)}</td>
                    <td class="py-2.5 px-2 text-right font-mono tabular-nums">${Fmt.num(l.Kemasan_Karton)}</td>
                    <td class="py-2.5 px-2">${Fmt.esc(l.Petugas_Nama)}</td>
                    <td class="py-2.5 px-3 text-text-secondary">${Fmt.esc(l.Keterangan || '-')}</td>
                    <td class="py-2.5 px-2 text-right whitespace-nowrap">
                      <button type="button" data-print-trx="${idx}" class="px-2 py-1 rounded bg-surface-container-low text-primary-container font-bold">Cetak</button>
                      ${canFix ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'transaksi', idTrx: '${Fmt.esc(l.ID_Transaksi)}' })" class="px-2 py-1 rounded bg-primary-fixed text-primary-container font-bold ml-1">Perbaiki</button>` : ''}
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
                  <span class="text-[11px] text-text-secondary">${Fmt.dateTime(l.Timestamp)}</span>
                </div>
                <div class="font-bold text-sm text-on-surface">${Fmt.esc(l.Nama_Barang)} (${Fmt.esc(l.Brand)})</div>
                <div class="text-xs font-mono text-text-secondary">${Fmt.esc(l.Lokator_Asal)} → ${Fmt.esc(l.Lokator_Tujuan)} • ${Fmt.esc(l.PO_Buyer)}</div>
                <div class="flex items-center justify-between text-xs pt-1">
                  <span class="font-bold tabular-nums">${Fmt.num(l.Qty_Pcs)} ${Fmt.esc(l.Satuan)} (${Fmt.num(l.Kemasan_Karton)} ktn) • ${Fmt.esc(l.Petugas_Nama)}</span>
                  <div class="flex gap-1.5">
                    <button type="button" data-print-trx="${idx}" class="px-2.5 py-1 rounded bg-surface-container-low text-primary-container font-bold">Struk</button>
                    ${canFix ? `<button type="button" onclick="App.go('perbaikan-data', { tab: 'transaksi', idTrx: '${Fmt.esc(l.ID_Transaksi)}' })" class="px-2.5 py-1 rounded bg-primary-fixed text-primary-container font-bold">Perbaiki</button>` : ''}
                  </div>
                </div>
              </div>
            `; }).join('')}
          </div>
          <div class="px-4 py-3 bg-bg-canvas border-t border-border-crisp flex items-center justify-between text-xs">
            <span class="text-text-secondary">Menampilkan ${slice.length} dari ${rows.length} log</span>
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
                TANGGAL: Fmt.dateTime(tr.Timestamp),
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
                KETERANGAN: tr.Keterangan || '-',
                URL_VERIFIKASI: window.location.origin + '#trx=' + tr.ID_Transaksi
              }
            });
          });
        });
      }

      document.getElementById('pg-prev').addEventListener('click', () => { if (page > 1) { page--; renderTable(); } });
      document.getElementById('pg-next').addEventListener('click', () => { if (page < totalPages) { page++; renderTable(); } });
    };

    renderTable();

    document.getElementById('rep-tab-stok').addEventListener('click', () => { activeTab = 'stok'; page = 1; renderTable(); });
    document.getElementById('rep-tab-log').addEventListener('click', () => { activeTab = 'riwayat'; page = 1; renderTable(); });

    const bind = (id, key) => {
      document.getElementById(id).addEventListener('input', (e) => { filters[key] = e.target.value; page = 1; renderTable(); });
      document.getElementById(id).addEventListener('change', (e) => { filters[key] = e.target.value; page = 1; renderTable(); });
    };
    bind('rep-search', 'q');
    bind('f-lok', 'lokator');
    bind('f-brand', 'brand');
    bind('f-warna', 'warna');
    bind('f-size', 'size');
    bind('f-jenis', 'jenis');
    bind('f-from', 'from');
    bind('f-to', 'to');

    document.getElementById('rep-reset').addEventListener('click', () => {
      Object.keys(filters).forEach(k => filters[k] = '');
      ['rep-search', 'f-lok', 'f-brand', 'f-warna', 'f-size', 'f-jenis', 'f-from', 'f-to'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      page = 1;
      renderTable();
    });

    document.getElementById('rep-btn-excel').addEventListener('click', () => {
      const data = getFiltered();
      if (activeTab === 'stok') {
        DocExport.exportExcel(data.map(s => ({
          Lokator: s.Lokator, Nama_Barang: s.Nama_Barang, Brand: s.Brand, PO_Buyer: s.PO_Buyer,
          PO_Internal: s.PO_Internal, Warna: s.Warna, Size: s.Size, Qty_Pcs: s.Qty_Pcs,
          Kemasan_Karton: s.Kemasan_Karton, Satuan: s.Satuan, Keterangan: s.Keterangan
        })), 'Stok_Gudang', 'Laporan_Stok_WMS_Gudang.xlsx');
      } else {
        DocExport.exportExcel(data, 'Log_Transaksi', 'Laporan_Transaksi_WMS_Gudang.xlsx');
      }
    });

    document.getElementById('rep-btn-pdf').addEventListener('click', () => {
      const data = getFiltered();
      if (activeTab === 'stok') {
        DocExport.exportPdfTable(
          'Laporan Stok Barang Jadi — WMS Gudang',
          `Total Baris: ${data.length}`,
          ['Lokator', 'Nama Barang', 'Brand', 'PO Buyer', 'PO Int', 'Warna', 'Size', 'Pcs', 'Ktn', 'Sat', 'Ket'],
          data.map(s => [s.Lokator, s.Nama_Barang, s.Brand, s.PO_Buyer, s.PO_Internal, s.Warna, s.Size, s.Qty_Pcs, s.Kemasan_Karton, s.Satuan, s.Keterangan || '-']),
          'Laporan_Stok_WMS_Gudang.pdf',
          true
        );
      } else {
        DocExport.exportPdfTable(
          'Laporan Riwayat Transaksi — WMS Gudang',
          `Total Baris: ${data.length}`,
          ['Waktu', 'Jenis', 'Barang', 'PO Buyer', 'Asal → Tujuan', 'Pcs', 'Ktn', 'Petugas', 'Ket'],
          data.map(l => [Fmt.dateTime(l.Timestamp), l.Jenis_Transaksi, `${l.Nama_Barang} (${l.Brand})`, l.PO_Buyer, `${l.Lokator_Asal} -> ${l.Lokator_Tujuan}`, l.Qty_Pcs, l.Kemasan_Karton, l.Petugas_Nama, l.Keterangan || '-']),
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
            <span class="font-mono text-xs text-primary-container uppercase tracking-wider">Master Data • ${locs.length} Lokator</span>
            <h2 class="text-xl font-bold text-on-surface">Master Lokator &amp; Label Barcode</h2>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-doc-bc-pdf" class="px-3.5 py-2 rounded-lg bg-white border border-border-crisp text-on-surface text-xs font-bold hover:bg-surface-container-low flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px] text-danger-red">picture_as_pdf</span>
              PDF Dokumen (DocEngine)
            </button>
            <button type="button" id="btn-print-all-a4" class="px-3.5 py-2 rounded-lg bg-white border border-primary-container/30 text-primary-container text-xs font-bold hover:bg-primary-fixed/40 flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">print</span>
              Cetak Semua Label A4 (${Store.getActiveLocators().length})
            </button>
            <button type="button" id="btn-add-loc" class="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">add</span>
              Tambah Lokator
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div class="xl:col-span-7 bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden flex flex-col">
            <div class="p-3 border-b border-border-crisp">
              <input id="loc-search" type="text" placeholder="Cari kode lokator atau zona..." class="w-full h-10 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none" />
            </div>
            <div class="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="sticky top-0 bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <tr>
                    <th class="py-3 px-3">Lokator</th><th class="py-3 px-2">Zona / Area</th><th class="py-3 px-2">Barcode</th>
                    <th class="py-3 px-2 text-right">Stok</th><th class="py-3 px-2">Status</th><th class="py-3 px-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody id="loc-tbody" class="divide-y divide-border-crisp"></tbody>
              </table>
            </div>
          </div>

          <div class="xl:col-span-5 bg-surface-white rounded-xl border border-border-crisp shadow-sm p-5 flex flex-col gap-4">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[11px] font-bold text-primary-container uppercase tracking-wider">Pratinjau Label Barcode</span>
                <h3 class="font-bold text-base text-on-surface">Kartu Rak &amp; Printer Thermal</h3>
              </div>
              <span id="loc-prev-badge" class="px-2.5 py-1 rounded-full bg-primary-fixed text-primary-container font-mono text-xs font-bold">${Fmt.esc(selectedLoc.Kode_Lokator)}</span>
            </div>

            <div id="loc-preview-card" class="rounded-xl border-2 border-dashed border-slate-300 bg-bg-canvas p-5 flex flex-col items-center text-center gap-2"></div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="btn-prev-thermal" class="h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">receipt_long</span>
                Cetak Thermal (58/80mm)
              </button>
              <button type="button" id="btn-prev-a4-one" class="h-11 rounded-lg border border-border-crisp bg-white hover:bg-bg-canvas text-on-surface text-xs font-bold flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">print</span>
                Cetak Kartu Ini
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    wrapDesktopShell('master-lokator', 'Master Lokator & Label Barcode', html);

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
        <div class="text-[11px] text-text-secondary">Scan untuk melihat isi barang &amp; input cepat</div>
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
              <button type="button" data-loc-pick="${Fmt.esc(l.Kode_Lokator)}" class="px-2.5 py-1 rounded-lg bg-primary-fixed text-primary-container font-bold">Label</button>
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
          <h3 class="font-bold text-base">Tambah Lokator Baru</h3>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form id="add-loc-form" class="p-4 flex flex-col gap-3">
          <div><label class="text-xs font-semibold block mb-1">Kode Lokator *</label><input id="nl-kode" required placeholder="Contoh: C1 atau Rak Ekspor 3" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas font-mono text-sm" /></div>
          <div><label class="text-xs font-semibold block mb-1">Zona / Area *</label><input id="nl-zona" required placeholder="Contoh: Zona C • Area Tambahan" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <div><label class="text-xs font-semibold block mb-1">Keterangan Kapasitas</label><input id="nl-ket" placeholder="Opsional" class="w-full h-11 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm" /></div>
          <button type="submit" class="h-11 rounded-xl bg-primary-container text-white font-bold text-sm">Simpan Lokator</button>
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
              <span class="material-symbols-outlined text-[14px]">verified_user</span> OWNER ONLY
            </span>
            <div class="flex gap-1 bg-surface-container-low p-1 rounded-lg text-xs font-bold">
              <button type="button" data-u-tab="accounts" class="px-3 py-1.5 rounded-md ${tab === 'accounts' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">Manajemen Akun</button>
              <button type="button" data-u-tab="audit" class="px-3 py-1.5 rounded-md ${tab === 'audit' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">Audit Log</button>
              <button type="button" data-u-tab="sistem" class="px-3 py-1.5 rounded-md ${tab === 'sistem' ? 'bg-white text-primary-container shadow-sm' : 'text-text-secondary'}">Migrasi, Printer &amp; DocEngine</button>
            </div>
          </div>
          ${tab === 'accounts' ? `
            <button type="button" id="btn-new-user" class="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-[18px]">person_add</span>
              + Terbitkan Akun Baru
            </button>
          ` : ''}
        </div>

        <div id="owner-panel-body"></div>
      </div>
    `;

    wrapDesktopShell('manajemen-user', 'Manajemen Akun, Audit & Sistem', html);

    const body = document.getElementById('owner-panel-body');

    if (tab === 'accounts') {
      const users = Store.state.users || [];
      body.innerHTML = `
        <div class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-bg-canvas text-text-secondary uppercase border-b border-border-crisp">
                  <th class="py-3 px-4">Nama Lengkap</th><th class="py-3 px-3">Username</th><th class="py-3 px-3">Peran</th>
                  <th class="py-3 px-3">Status</th><th class="py-3 px-3">Login Terakhir</th><th class="py-3 px-4 text-right">Aksi</th>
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
                        <button type="button" data-u-reset="${Fmt.esc(u.Username)}" class="px-2.5 py-1 rounded-lg text-primary-container hover:bg-primary-fixed font-bold mr-1">Reset Sandi</button>
                        <button type="button" data-u-toggle="${Fmt.esc(u.Username)}" class="px-2.5 py-1 rounded-lg ${akt ? 'bg-danger-badge-bg text-danger-red' : 'bg-inbound-badge-bg text-inbound-green'} font-bold">${akt ? 'Nonaktifkan' : 'Aktifkan'}</button>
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
    let tab = params.tab === 'transaksi' ? 'transaksi' : 'stok';
    let search = '';
    let filterLok = '';
    const locs = Store.getActiveLocators();

    const html = `
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-surface-white p-4 rounded-xl border border-border-crisp shadow-sm">
          <div>
            <span class="font-mono text-xs text-danger-red font-bold uppercase tracking-wider">Manager &amp; Owner • Audit Tercatat</span>
            <h2 class="text-lg font-bold text-on-surface">Perbaikan Data yang Sudah Diinput</h2>
            <p class="text-xs text-text-secondary">Koreksi salah ketik identitas barang, lokator, qty/karton, atau batalkan transaksi yang keliru. Setiap perubahan tercatat di Log &amp; Audit.</p>
          </div>
          <div class="inline-flex p-1 rounded-xl bg-surface-container-low text-xs font-bold">
            <button type="button" id="fix-tab-stok" class="px-3.5 py-2 rounded-lg transition-all">Koreksi Data Stok</button>
            <button type="button" id="fix-tab-trx" class="px-3.5 py-2 rounded-lg transition-all">Koreksi / Batal Transaksi</button>
          </div>
        </div>

        <div class="bg-surface-white rounded-xl p-3.5 border border-border-crisp shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div class="sm:col-span-8 relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[19px]">search</span>
            <input id="fix-search" type="text" placeholder="Cari Nama Barang, Brand, PO Buyer, PO Internal, ID..."
              class="w-full h-10 pl-9 pr-3 rounded-lg bg-bg-canvas border border-border-crisp text-sm focus:outline-none focus:ring-2 focus:ring-primary-container" />
          </div>
          <div class="sm:col-span-4">
            <select id="fix-lok" class="w-full h-10 px-3 rounded-lg bg-bg-canvas border border-border-crisp text-xs font-semibold">
              <option value="">Semua Lokator</option>
              ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}">${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="fix-list-wrap" class="bg-surface-white rounded-xl border border-border-crisp shadow-sm overflow-hidden"></div>
      </div>
    `;

    wrapDesktopShell('perbaikan-data', 'Perbaikan Data', html);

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
          <div>
            <label class="text-xs font-semibold block mb-1">Lokator *</label>
            <select id="fs-lok" required class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
              ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === item.Lokator ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)} — ${Fmt.esc(l.Zona_Area)}</option>`).join('')}
            </select>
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
              <label class="text-xs font-semibold block mb-1">Lokator Tujuan</label>
              ${lockTujuan ? `<input value="BUYER" disabled class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-slate-100 font-mono text-xs" />` : `
                <select id="ft-tujuan" class="w-full h-10 px-3 rounded-lg border border-border-crisp bg-bg-canvas text-sm font-semibold">
                  ${locs.map(l => `<option value="${Fmt.esc(l.Kode_Lokator)}" ${l.Kode_Lokator === tr.Lokator_Tujuan ? 'selected' : ''}>${Fmt.esc(l.Kode_Lokator)}</option>`).join('')}
                </select>
              `}
            </div>
          </div>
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
        const res = await Api.call('trx.koreksi', {
          ID_Transaksi: tr.ID_Transaksi,
          Lokator_Asal: lockAsal ? 'PRODUKSI' : document.getElementById('ft-asal').value,
          Lokator_Tujuan: lockTujuan ? 'BUYER' : document.getElementById('ft-tujuan').value,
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

    renderBody();

    document.getElementById('fix-tab-stok').addEventListener('click', () => { tab = 'stok'; renderBody(); });
    document.getElementById('fix-tab-trx').addEventListener('click', () => { tab = 'transaksi'; renderBody(); });
    document.getElementById('fix-search').addEventListener('input', (e) => { search = e.target.value; renderBody(); });
    document.getElementById('fix-lok').addEventListener('change', (e) => { filterLok = e.target.value; renderBody(); });

    if (params.idStok) {
      const target = Store.state.stock.find(s => s.ID_Stok === params.idStok);
      if (target) openEditStockModal(target);
    } else if (params.idTrx) {
      const targetTr = Store.state.logs.find(l => l.ID_Transaksi === params.idTrx);
      if (targetTr) openEditTrxModal(targetTr);
    }
  }

  return {
    wrapDesktopShell,
    renderDashboard,
    renderApprovalSto,
    renderLaporan,
    renderMasterLokator,
    renderManajemenUser,
    renderPerbaikanData
  };
})();
