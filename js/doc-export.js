/**
 * ============================================================================
 * EKSPOR EXCEL, PDF KLIEN & INTEGRASI GAS DOC ENGINE (gas-doc-engine)
 * ============================================================================
 */
window.DocExport = (function () {
  function exportExcel(rows, sheetName, fileName) {
    if (!rows || !rows.length) {
      Toast.show('Tidak ada data untuk diekspor.', 'warning');
      return;
    }
    if (typeof XLSX !== 'undefined') {
      const ws = XLSX.utils.json_to_sheet(rows);
      const headers = Object.keys(rows[0] || {});
      const textCols = ['PO_Buyer', 'PO_Internal', 'Kode_Lokator', 'Kode_Barcode', 'ID_PO', 'ID_Stok', 'ID_Transaksi'];
      headers.forEach((h, cIdx) => {
        if (!textCols.includes(h)) return;
        for (let rIdx = 1; rIdx <= rows.length; rIdx++) {
          const addr = XLSX.utils.encode_cell({ r: rIdx, c: cIdx });
          if (ws[addr]) {
            ws[addr].t = 's';
            ws[addr].v = String(ws[addr].v === undefined || ws[addr].v === null ? '' : ws[addr].v);
            ws[addr].z = '@';
          }
        }
      });
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, (sheetName || 'Data').slice(0, 30));
      XLSX.writeFile(wb, fileName || 'WMS_Gudang_Export.xlsx');
      Toast.show('File Excel (.xlsx) berhasil diunduh.', 'success');
      return;
    }

    // Fallback CSV jika library XLSX belum termuat
    const headers = Object.keys(rows[0]);
    const csvLines = [headers.join(',')].concat(
      rows.map(r => headers.map(h => '"' + String(r[h] ?? '').replace(/"/g, '""') + '"').join(','))
    );
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (fileName || 'WMS_Gudang_Export').replace(/\.xlsx$/i, '') + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    Toast.show('File CSV berhasil diunduh.', 'success');
  }

  function exportPdfTable(title, subtitle, head, bodyRows, fileName, landscape) {
    if (!bodyRows || !bodyRows.length) {
      Toast.show('Tidak ada data untuk diekspor ke PDF.', 'warning');
      return;
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
      Toast.show('Pustaka PDF sedang dimuat, coba sesaat lagi.', 'warning');
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });

    doc.setFontSize(14);
    doc.setTextColor(19, 27, 46);
    doc.text(title || 'Laporan WMS Gudang', 14, 16);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text((subtitle || '') + ' • Dicetak: ' + new Date().toLocaleString('id-ID'), 14, 22);

    doc.autoTable({
      head: [head],
      body: bodyRows,
      startY: 27,
      styles: { fontSize: 7.5, cellPadding: 2.2 },
      headStyles: { fillColor: [29, 78, 216], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save(fileName || 'Laporan_WMS_Gudang.pdf');
    Toast.show('Dokumen PDF berhasil diunduh.', 'success');
  }

  function generateQrSvgString(text, cellSize) {
    if (typeof qrcode === 'undefined') return '';
    try {
      const qr = qrcode(0, 'M');
      qr.addData(String(text));
      qr.make();
      return qr.createSvgTag(cellSize || 3, 2);
    } catch (e) {
      return '';
    }
  }

  function printA4BarcodeLabels(locators) {
    const list = (locators || []).filter(l => String(l.Status_Aktif || 'AKTIF').toUpperCase() === 'AKTIF');
    if (!list.length) {
      Toast.show('Tidak ada lokator aktif untuk dicetak.', 'warning');
      return;
    }
    const printArea = document.getElementById('print-area');
    if (!printArea) return;

    printArea.innerHTML = `
      <div class="label-grid-a4">
        ${list.map((l, idx) => `
          <div class="label-card-print rounded-lg flex flex-col items-center justify-between gap-1 bg-white">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500">WMS GUDANG • ${Fmt.esc(l.Zona_Area)}</div>
            <div class="text-2xl font-extrabold font-mono text-slate-900 tracking-tight">${Fmt.esc(l.Kode_Lokator)}</div>
            <div class="my-1 flex items-center justify-center">${generateQrSvgString(l.Kode_Barcode || l.Kode_Lokator, 3)}</div>
            <svg class="jsbarcode-a4" data-bc="${Fmt.esc(l.Kode_Barcode || l.Kode_Lokator)}" id="bc-a4-${idx}"></svg>
            <div class="text-[9px] text-slate-500">Scan untuk cek stok & transaksi</div>
          </div>
        `).join('')}
      </div>
    `;

    if (typeof JsBarcode !== 'undefined') {
      printArea.querySelectorAll('.jsbarcode-a4').forEach(svg => {
        try {
          JsBarcode(svg, svg.getAttribute('data-bc'), {
            format: 'CODE128',
            width: 1.3,
            height: 28,
            displayValue: true,
            fontSize: 10,
            margin: 2
          });
        } catch (e) {}
      });
    }

    setTimeout(() => window.print(), 180);
  }

  async function terbitkanDokumenStoResmi(idSto) {
    Toast.show('Menerbitkan Berita Acara STO PDF ber-QR via DocEngine...', 'info');
    try {
      const res = await Api.call('de.terbitSto', {
        ID_STO: idSto,
        appOrigin: window.location.origin + window.location.pathname
      });
      if (!res.success) {
        Toast.show(res.message || 'Gagal menerbitkan dokumen STO.', 'error');
        return;
      }
      const d = res.data;
      const qrSvg = generateQrSvgString(window.location.origin + window.location.pathname + '#verify=' + d.kodeVerifikasi, 3);
      Modal.open(`
        <div class="p-5 border-b border-border-crisp flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-inbound-green">verified</span>
            <h3 class="font-bold text-base text-on-surface">Dokumen Resmi STO Terbit</h3>
          </div>
          <button type="button" onclick="Modal.close()" class="w-8 h-8 rounded-full hover:bg-bg-canvas flex items-center justify-center">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div class="p-5 flex flex-col gap-4 overflow-y-auto">
          <div class="rounded-xl bg-inbound-badge-bg/60 p-3 text-inbound-badge-text text-sm font-semibold">
            ${Fmt.esc(res.message)}
          </div>
          <div class="grid grid-cols-2 gap-3 text-xs bg-bg-canvas p-3 rounded-xl border border-border-crisp">
            <div><span class="text-text-secondary block">Nomor Surat</span><span class="font-mono font-bold text-on-surface">${Fmt.esc(d.nomor)}</span></div>
            <div><span class="text-text-secondary block">Kode Verifikasi</span><span class="font-mono font-bold text-primary-container">${Fmt.esc(d.kodeVerifikasi)}</span></div>
            <div class="col-span-2"><span class="text-text-secondary block">Hash Integritas PDF (SHA-256)</span><span class="font-mono text-[11px] break-all text-on-surface">${Fmt.esc(d.hashPdf)}</span></div>
          </div>
          ${qrSvg ? `<div class="flex flex-col items-center gap-1 py-2">${qrSvg}<span class="text-[11px] text-text-secondary">QR Verifikasi Keaslian HMAC</span></div>` : ''}
          <div class="flex flex-wrap gap-2 justify-end pt-2">
            <a href="${Fmt.esc(d.pdfUrl)}" target="_blank" rel="noopener" class="px-4 py-2.5 rounded-lg bg-surface-container-low text-primary-container font-semibold text-sm hover:bg-primary-fixed transition-colors">
              Lihat di Drive
            </a>
            <a href="${Fmt.esc(d.pdfDownloadUrl)}" target="_blank" rel="noopener" class="px-4 py-2.5 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-primary-hover transition-colors flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">download</span>
              Unduh PDF Resmi
            </a>
          </div>
        </div>
      `);
    } catch (err) {
      Toast.show(err.message || 'Gagal menghubungi DocEngine.', 'error');
    }
  }

  // Cache sementara riwayat lengkap untuk Kartu Stok agar tidak berulang memanggil server
  let _fullLogsMemo = null;
  let _fullLogsAt = 0;

  async function ensureFullLogsForKartuStok(force) {
    const bootLogs = (window.Store && Store.state && Store.state.logs) || [];
    // Jika total log di boot < 550, artinya seluruh riwayat memang sudah ada di cache lokal
    if (!force && bootLogs.length < 550) {
      return bootLogs;
    }
    const freshAge = Date.now() - _fullLogsAt;
    if (!force && _fullLogsMemo && freshAge < 120000) {
      return _fullLogsMemo;
    }
    try {
      const res = await Api.call('log.list', { limit: 10000 });
      if (res && res.success && Array.isArray(res.data)) {
        _fullLogsMemo = res.data;
        _fullLogsAt = Date.now();
        return _fullLogsMemo;
      }
    } catch (e) {}
    return _fullLogsMemo || bootLogs;
  }

  function safeFileToken(s) {
    return String(s || 'LOKATOR').replace(/[^A-Za-z0-9_-]+/g, '_');
  }

  function appendKartuStokPagesToPdf(doc, kartu, isFirstPage, opts) {
    opts = opts || {};
    if (!isFirstPage) doc.addPage('a4', 'landscape');
    const L = (id, zh) => (window.I18n && I18n.isZh() ? zh : id);
    const loc = kartu.locator || {};
    const kode = String(loc.Kode_Lokator || '-');
    const pageW = doc.internal.pageSize.getWidth();
    const periodeLabel = (opts.from || opts.to)
      ? `${opts.from || '...'} s/d ${opts.to || '...'}`
      : L('Semua Periode', '全部期间');

    // Header Banner
    doc.setFillColor(29, 78, 216);
    doc.rect(14, 12, pageW - 28, 16, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(`KARTU STOK LOKATOR — ${kode}`, 18, 20);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`WMS GUDANG • ${L('Dicetak', '打印时间')}: ${new Date().toLocaleString('id-ID')}`, 18, 25);
    doc.text(`Barcode: ${loc.Kode_Barcode || ('LOC-' + kode)}`, pageW - 18, 20, { align: 'right' });
    doc.text(`Status: ${loc.Status_Aktif || 'AKTIF'}`, pageW - 18, 25, { align: 'right' });

    // Info Lokator & Ringkasan Saldo
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, 31, pageW - 28, 16, 'FD');
    doc.setTextColor(19, 27, 46);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${L('Zona / Area', '区域')}: ${loc.Zona_Area || '-'}`, 18, 37);
    doc.text(`${L('Periode', '期间')}: ${periodeLabel}`, 18, 43);

    doc.text(`${L('Stok Saat Ini', '当前库存')}: ${Fmt.num(kartu.totalStockPcs)} pcs (${Fmt.num(kartu.totalStockKtn)} ${L('ktn', '箱')})`, pageW * 0.42, 37);
    doc.text(`SKU / PO: ${kartu.skuCount} item / ${kartu.poCount} PO`, pageW * 0.42, 43);

    doc.text(`${L('Total Masuk', '总入库')}: +${Fmt.num(kartu.totalMasukPcs)} pcs`, pageW - 18, 37, { align: 'right' });
    doc.text(`${L('Total Keluar', '总出库')}: -${Fmt.num(kartu.totalKeluarPcs)} pcs`, pageW - 18, 43, { align: 'right' });

    let y = 53;

    // Bagian 1: Saldo Stok Saat Ini di Lokator
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(19, 27, 46);
    doc.text(`1. ${L('Saldo Stok Saat Ini di Lokator', '库位当前库存明细')} ${kode}`, 14, y);
    y += 2.5;

    const stockRows = kartu.currentStock.length
      ? kartu.currentStock.map((s, idx) => [
          idx + 1,
          Fmt.dateShort(Fmt.ymd(s.Tanggal_Masuk) || Fmt.ymd(s.Last_Updated)),
          s.Nama_Barang || '-',
          s.Brand || '-',
          s.PO_Buyer || '-',
          s.PO_Internal || '-',
          `${s.Warna || '-'} / ${s.Size || '-'}`,
          Fmt.num(s.Qty_Pcs),
          Fmt.num(s.Kemasan_Karton),
          s.Satuan || 'Pcs',
          s.Keterangan || '-'
        ])
      : [['-', '-', L('Lokator kosong (tidak ada stok aktif)', '库位为空（暂无当前库存）'), '-', '-', '-', '-', '0', '0', '-', '-']];

    if (kartu.currentStock.length) {
      stockRows.push([
        '', '', L('TOTAL STOK SAAT INI', '当前库存总计'), '', '', '', '',
        Fmt.num(kartu.totalStockPcs), Fmt.num(kartu.totalStockKtn), 'Pcs', `${kartu.skuCount} SKU`
      ]);
    }

    doc.autoTable({
      head: [[
        'No', L('Tgl Masuk', '入库日期'), L('Nama Barang', '货品名称'), 'Brand',
        'PO Buyer', 'PO Internal', `${L('Warna', '颜色')}/${L('Size', '尺码')}`,
        'Qty (Pcs)', L('Karton', '箱数'), L('Satuan', '单位'), L('Keterangan', '备注')
      ]],
      body: stockRows,
      startY: y,
      margin: { left: 14, right: 14 },
      styles: { fontSize: 7, cellPadding: 1.8 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 8 },
        7: { halign: 'right', fontStyle: 'bold' },
        8: { halign: 'right' }
      }
    });

    y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : y + 20) + 7;

    // Bagian 2: Kartu Mutasi / Pergerakan Stok
    if (y > doc.internal.pageSize.getHeight() - 35) {
      doc.addPage('a4', 'landscape');
      y = 16;
    }
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(19, 27, 46);
    doc.text(
      `2. ${L('Riwayat Mutasi Kartu Stok', '库位出入库流水卡')} ${kode} (${L('Saldo Awal', '期初余额')}: ${Fmt.num(kartu.saldoAwalPcs)} pcs • ${L('Saldo Akhir', '期末余额')}: ${Fmt.num(kartu.saldoAkhirPcs)} pcs)`,
      14, y
    );
    y += 2.5;

    const mutRows = kartu.mutations.length
      ? kartu.mutations.map((m, idx) => {
          const l = m.raw;
          return [
            idx + 1,
            Fmt.dateTime(l.Timestamp),
            l.ID_Transaksi || '-',
            m.arah,
            `${l.Nama_Barang || '-'} (${l.Brand || '-'})`,
            `${l.PO_Buyer || '-'} / ${l.Warna || '-'}/${l.Size || '-'}`,
            m.pihak,
            m.masukPcs ? `+${Fmt.num(m.masukPcs)}` : '-',
            m.keluarPcs ? `-${Fmt.num(m.keluarPcs)}` : '-',
            Fmt.num(m.saldoPcs),
            l.Petugas_Nama || '-',
            l.Keterangan || '-'
          ];
        })
      : [['-', '-', '-', '-', L('Belum ada mutasi transaksi pada periode ini', '该期间暂无库存变动记录'), '-', '-', '0', '0', Fmt.num(kartu.saldoAkhirPcs), '-', '-']];

    if (kartu.mutations.length) {
      mutRows.push([
        '', '', '', L('TOTAL', '合计'), '', '', '',
        `+${Fmt.num(kartu.totalMasukPcs)}`,
        `-${Fmt.num(kartu.totalKeluarPcs)}`,
        Fmt.num(kartu.saldoAkhirPcs),
        '', `${kartu.mutations.length} ${L('mutasi', '笔变动')}`
      ]);
    }

    doc.autoTable({
      head: [[
        'No', L('Tgl / Waktu', '日期 / 时间'), 'ID Trx', L('Jenis', '类型'),
        L('Barang / Brand', '货品 / 品牌'), 'PO / Warna / Size', L('Asal / Tujuan', '来源 / 去向'),
        L('Masuk', '入库'), L('Keluar', '出库'), L('Saldo', '结余'), L('Petugas', '操作员'), L('Keterangan', '备注')
      ]],
      body: mutRows,
      startY: y,
      margin: { left: 14, right: 14 },
      styles: { fontSize: 6.8, cellPadding: 1.7 },
      headStyles: { fillColor: [29, 78, 216], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 8 },
        7: { halign: 'right', textColor: [22, 163, 74], fontStyle: 'bold' },
        8: { halign: 'right', textColor: [220, 38, 38], fontStyle: 'bold' },
        9: { halign: 'right', fontStyle: 'bold' }
      }
    });
  }

  async function exportKartuStokPdf(kodeLokator, opts) {
    opts = opts || {};
    if (!window.jspdf || !window.jspdf.jsPDF) {
      Toast.show('Pustaka PDF sedang dimuat, coba sesaat lagi.', 'warning');
      return;
    }
    const logs = opts.logsSource || await ensureFullLogsForKartuStok(false);
    const kartu = Store.buildKartuStok(kodeLokator, Object.assign({}, opts, { logsSource: logs }));
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    appendKartuStokPagesToPdf(doc, kartu, true, opts);
    const fileName = `Kartu_Stok_Lokator_${safeFileToken(kartu.locator.Kode_Lokator)}_${Fmt.todayYmd()}.pdf`;
    doc.save(fileName);
    Toast.show(`Kartu Stok PDF lokator ${kartu.locator.Kode_Lokator} berhasil diunduh.`, 'success');
  }

  function buildKartuStokSheetRows(kartu, opts) {
    const loc = kartu.locator || {};
    const periode = (opts && (opts.from || opts.to)) ? `${opts.from || '...'} s/d ${opts.to || '...'}` : 'Semua Periode';
    const summaryRows = [{
      Kode_Lokator: loc.Kode_Lokator || '-',
      Zona_Area: loc.Zona_Area || '-',
      Kode_Barcode: loc.Kode_Barcode || '-',
      Status: loc.Status_Aktif || 'AKTIF',
      Periode: periode,
      Stok_Saat_Ini_Pcs: kartu.totalStockPcs,
      Stok_Saat_Ini_Karton: kartu.totalStockKtn,
      Jumlah_SKU_Aktif: kartu.skuCount,
      Jumlah_PO_Aktif: kartu.poCount,
      Saldo_Awal_Periode_Pcs: kartu.saldoAwalPcs,
      Total_Masuk_Pcs: kartu.totalMasukPcs,
      Total_Keluar_Pcs: kartu.totalKeluarPcs,
      Saldo_Akhir_Periode_Pcs: kartu.saldoAkhirPcs,
      Jumlah_Mutasi: kartu.mutations.length,
      Dicetak_Pada: new Date().toLocaleString('id-ID')
    }];

    const stockRows = kartu.currentStock.map((s, idx) => ({
      No: idx + 1,
      Lokator: loc.Kode_Lokator,
      Tanggal_Masuk: Fmt.ymd(s.Tanggal_Masuk) || Fmt.ymd(s.Last_Updated),
      ID_Stok: s.ID_Stok,
      Nama_Barang: s.Nama_Barang,
      Brand: s.Brand,
      PO_Buyer: s.PO_Buyer,
      PO_Internal: s.PO_Internal,
      Warna: s.Warna,
      Size: s.Size,
      Qty_Pcs: Number(s.Qty_Pcs || 0),
      Kemasan_Karton: Number(s.Kemasan_Karton || 0),
      Satuan: s.Satuan || 'Pcs',
      Keterangan: s.Keterangan || '-'
    }));

    const mutationRows = kartu.mutations.map((m, idx) => {
      const l = m.raw;
      return {
        No: idx + 1,
        Lokator: loc.Kode_Lokator,
        Waktu_Input: Fmt.dateTime(l.Timestamp),
        Tanggal_Dokumen: m.tglDoc,
        ID_Transaksi: l.ID_Transaksi,
        Jenis: m.arah,
        Nama_Barang: l.Nama_Barang,
        Brand: l.Brand,
        PO_Buyer: l.PO_Buyer,
        PO_Internal: l.PO_Internal,
        Warna: l.Warna,
        Size: l.Size,
        Asal_Tujuan: m.pihak,
        Masuk_Pcs: m.masukPcs,
        Keluar_Pcs: m.keluarPcs,
        Saldo_Pcs: m.saldoPcs,
        Masuk_Karton: m.masukKtn,
        Keluar_Karton: m.keluarKtn,
        Saldo_Karton: m.saldoKtn,
        Petugas: l.Petugas_Nama || '-',
        Keterangan: l.Keterangan || '-'
      };
    });

    return { summaryRows, stockRows, mutationRows };
  }

  async function exportKartuStokExcel(kodeLokator, opts) {
    opts = opts || {};
    const logs = opts.logsSource || await ensureFullLogsForKartuStok(false);
    const kartu = Store.buildKartuStok(kodeLokator, Object.assign({}, opts, { logsSource: logs }));
    const kode = kartu.locator.Kode_Lokator || kodeLokator;
    const { summaryRows, stockRows, mutationRows } = buildKartuStokSheetRows(kartu, opts);
    const fileName = `Kartu_Stok_Lokator_${safeFileToken(kode)}_${Fmt.todayYmd()}.xlsx`;

    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Ringkasan');
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(stockRows.length ? stockRows : [{ Info: 'Lokator kosong (0 pcs)' }]),
        'Stok_Saat_Ini'
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(mutationRows.length ? mutationRows : [{ Info: 'Belum ada mutasi pada periode ini' }]),
        'Mutasi_Kartu_Stok'
      );
      XLSX.writeFile(wb, fileName);
      Toast.show(`Kartu Stok Excel (.xlsx) lokator ${kode} berhasil diunduh.`, 'success');
      return;
    }

    // Fallback CSV jika XLSX belum termuat
    const fallbackRows = mutationRows.length ? mutationRows : (stockRows.length ? stockRows : summaryRows);
    exportExcel(fallbackRows, 'Kartu_Stok', fileName);
  }

  async function exportAllKartuStokPdf(locatorCodes, opts) {
    opts = opts || {};
    if (!window.jspdf || !window.jspdf.jsPDF) {
      Toast.show('Pustaka PDF sedang dimuat, coba sesaat lagi.', 'warning');
      return;
    }
    const logs = opts.logsSource || await ensureFullLogsForKartuStok(false);
    const allList = Store.buildAllKartuStok(Object.assign({}, opts, { logsSource: logs }));
    const codeSet = Array.isArray(locatorCodes) && locatorCodes.length
      ? new Set(locatorCodes.map(c => String(c || '').trim().toUpperCase()))
      : null;
    const targets = codeSet
      ? allList.filter(k => codeSet.has(String(k.locator.Kode_Lokator || '').trim().toUpperCase()))
      : allList;

    if (!targets.length) {
      Toast.show('Tidak ada lokator yang sesuai untuk diunduh.', 'warning');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    targets.forEach((kartu, idx) => {
      appendKartuStokPagesToPdf(doc, kartu, idx === 0, opts);
    });
    doc.save(`Kartu_Stok_Semua_Lokator_${Fmt.todayYmd()}.pdf`);
    Toast.show(`PDF Kartu Stok untuk ${targets.length} lokator berhasil diunduh.`, 'success');
  }

  async function exportAllKartuStokExcel(locatorCodes, opts) {
    opts = opts || {};
    const logs = opts.logsSource || await ensureFullLogsForKartuStok(false);
    const allList = Store.buildAllKartuStok(Object.assign({}, opts, { logsSource: logs }));
    const codeSet = Array.isArray(locatorCodes) && locatorCodes.length
      ? new Set(locatorCodes.map(c => String(c || '').trim().toUpperCase()))
      : null;
    const targets = codeSet
      ? allList.filter(k => codeSet.has(String(k.locator.Kode_Lokator || '').trim().toUpperCase()))
      : allList;

    if (!targets.length) {
      Toast.show('Tidak ada lokator yang sesuai untuk diunduh.', 'warning');
      return;
    }

    const rekapAll = [];
    const stokAll = [];
    const mutasiAll = [];
    targets.forEach(k => {
      const s = buildKartuStokSheetRows(k, opts);
      rekapAll.push(...s.summaryRows);
      stokAll.push(...s.stockRows);
      mutasiAll.push(...s.mutationRows);
    });

    const fileName = `Kartu_Stok_Semua_Lokator_${Fmt.todayYmd()}.xlsx`;
    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rekapAll), 'Rekap_Per_Lokator');
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(stokAll.length ? stokAll : [{ Info: 'Tidak ada stok aktif' }]),
        'Stok_Semua_Lokator'
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(mutasiAll.length ? mutasiAll : [{ Info: 'Belum ada mutasi' }]),
        'Mutasi_Semua_Lokator'
      );
      XLSX.writeFile(wb, fileName);
      Toast.show(`Excel Kartu Stok (${targets.length} lokator) berhasil diunduh.`, 'success');
      return;
    }

    exportExcel(rekapAll, 'Rekap_Lokator', fileName);
  }

  async function terbitkanDokumenBarcodeResmi(codes) {
    Toast.show('Membuat dokumen PDF Barcode Lokator di Google Drive...', 'info');
    try {
      const res = await Api.call('de.terbitBarcodeLokator', {
        codes: codes || [],
        appOrigin: window.location.origin + window.location.pathname
      });
      if (!res.success) {
        Toast.show(res.message || 'Gagal menerbitkan dokumen barcode.', 'error');
        return;
      }
      const d = res.data;
      Toast.show(res.message, 'success');
      window.open(d.pdfUrl, '_blank', 'noopener');
    } catch (err) {
      Toast.show(err.message || 'Gagal menerbitkan dokumen barcode.', 'error');
    }
  }

  function downloadPoTemplate(isOwner) {
    const headers = ['PO_Internal', 'PO_Buyer', 'Brand', 'Nama_Barang', 'Warna', 'Size', 'Qty_Order', 'Kemasan_Order', 'Satuan'];
    if (isOwner) {
      headers.push('Harga', 'Mata_Uang');
    }
    headers.push('Keterangan');

    const sample1 = ['QH-2609101', '0006695', 'AMERICAN TOURISTER', 'Luggage', 'IVORY', '3 IN 1', 1485, 495, 'Pcs'];
    const sample2 = ['QH-2609101', 'NA01532931', 'AMERICAN TOURISTER', 'Luggage', 'BLACK', '24 INCH', 500, 125, 'Pcs'];
    if (isOwner) {
      sample1.push(150000, 'IDR');
      sample2.push(185000, 'IDR');
    }
    sample1.push('Contoh baris 1 (hapus/ganti sebelum upload)');
    sample2.push('Contoh baris 2 (hapus/ganti sebelum upload)');

    const sheetAoa = [headers, sample1, sample2];

    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(sheetAoa);
      // Format kolom PO_Internal (A) & PO_Buyer (B) sebagai Teks agar angka nol di depan (mis: 0006695) tidak hilang
      [0, 1].forEach(cIdx => {
        for (let rIdx = 1; rIdx <= 200; rIdx++) {
          const addr = XLSX.utils.encode_cell({ r: rIdx, c: cIdx });
          if (ws[addr]) {
            ws[addr].t = 's';
            ws[addr].v = String(ws[addr].v);
            ws[addr].z = '@';
          } else {
            ws[addr] = { t: 's', v: '', z: '@' };
          }
        }
      });
      ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: 200, c: headers.length - 1 } });
      ws['!cols'] = headers.map(h => ({ wch: Math.max(14, h.length + 4) }));
      XLSX.utils.book_append_sheet(wb, ws, 'Template_PO_Internal');

      const guideRows = [
        ['Kolom', 'Wajib?', 'Keterangan / Contoh'],
        ['PO_Internal', 'WAJIB', 'Nomor PO Internal produksi (teks), misal: QH-2609101'],
        ['PO_Buyer', 'WAJIB', 'Nomor PO dari Buyer (teks, nol di depan terjaga), misal: 0006695 atau NA01532931'],
        ['Brand', 'WAJIB', 'Nama Brand, misal: AMERICAN TOURISTER'],
        ['Nama_Barang', 'Opsional', 'Nama item/style barang, misal: Luggage'],
        ['Warna', 'WAJIB', 'Warna barang, misal: IVORY'],
        ['Size', 'WAJIB', 'Ukuran barang, misal: 3 IN 1 / M / 24'],
        ['Qty_Order', 'WAJIB', 'Jumlah order dalam angka (> 0), misal: 1485'],
        ['Kemasan_Order', 'Opsional', 'Jumlah kemasan karton (>= 0), misal: 495'],
        ['Satuan', 'Opsional', 'Pcs / Lusin / Set / Karton (default: Pcs)'],
        ...(isOwner ? [
          ['Harga', 'Opsional', 'Harga satuan per pcs (angka tanpa Rp/titik), misal: 150000'],
          ['Mata_Uang', 'Opsional', 'IDR / USD / RMB (default: IDR)']
        ] : []),
        ['Keterangan', 'Opsional', 'Catatan tambahan order']
      ];
      const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
      wsGuide['!cols'] = [{ wch: 18 }, { wch: 12 }, { wch: 52 }];
      XLSX.utils.book_append_sheet(wb, wsGuide, 'Panduan');

      XLSX.writeFile(wb, 'Template_Upload_PO_Internal_WMS.xlsx');
      Toast.show('Template Excel PO Internal (.xlsx) berhasil diunduh.', 'success');
      return;
    }

    // Fallback CSV jika pustaka XLSX belum termuat
    const csvLines = sheetAoa.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(','));
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Template_Upload_PO_Internal_WMS.csv';
    a.click();
    URL.revokeObjectURL(url);
    Toast.show('Template CSV PO Internal berhasil diunduh.', 'success');
  }

  function parseFlexibleNumber(val) {
    if (typeof val === 'number') return isFinite(val) ? val : NaN;
    let s = String(val === undefined || val === null ? '' : val).trim();
    if (!s) return 0;
    s = s.replace(/^(RP|IDR|USD|RMB|CNY|\$|¥)\s*/i, '').replace(/\s+/g, '');
    // Format angka ribuan titik (mis: 1.485 atau 150.000) vs desimal
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    } else if (/^\d{1,3}(,\d{3})+$/.test(s)) {
      s = s.replace(/,/g, '');
    } else {
      s = s.replace(/,/g, '.');
    }
    const n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  function mapPoHeaderKey(rawHeader) {
    const k = String(rawHeader || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (['pointernal', 'internalpo', 'nopo', 'nopointernal'].includes(k)) return 'PO_Internal';
    if (['pobuyer', 'buyerpo', 'nopobuyer'].includes(k)) return 'PO_Buyer';
    if (['brand', 'merek', 'merk'].includes(k)) return 'Brand';
    if (['namabarang', 'barang', 'item', 'style', 'artikel', 'namaitem'].includes(k)) return 'Nama_Barang';
    if (['warna', 'color', 'colour'].includes(k)) return 'Warna';
    if (['size', 'ukuran'].includes(k)) return 'Size';
    if (['qtyorder', 'qty', 'jumlah', 'qtypcs', 'orderqty', 'qtyorderpcs'].includes(k)) return 'Qty_Order';
    if (['kemasanorder', 'kemasan', 'karton', 'ktn', 'ctn', 'qtykarton'].includes(k)) return 'Kemasan_Order';
    if (['satuan', 'unit', 'uom'].includes(k)) return 'Satuan';
    if (['harga', 'hargapcs', 'hargasatuan', 'price', 'unitprice'].includes(k)) return 'Harga';
    if (['matauang', 'currency', 'curr', 'kurs'].includes(k)) return 'Mata_Uang';
    if (['keterangan', 'ket', 'catatan', 'note', 'notes'].includes(k)) return 'Keterangan';
    return null;
  }

  async function parseExcelPoFile(file, isOwner) {
    if (!file) throw new Error('Pilih file Excel (.xlsx / .xls / .csv) terlebih dahulu.');
    if (typeof XLSX === 'undefined') {
      throw new Error('Pustaka pembaca Excel sedang dimuat, coba sesaat lagi.');
    }
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const firstSheetName = wb.SheetNames[0];
    if (!firstSheetName) throw new Error('File Excel tidak memiliki worksheet.');
    const ws = wb.Sheets[firstSheetName];
    const rawMatrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
    const dispMatrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false });
    if (!rawMatrix || rawMatrix.length < 2) {
      throw new Error('File Excel kosong atau hanya berisi header.');
    }

    const headerRow = rawMatrix[0].map(mapPoHeaderKey);
    const hasCore = ['PO_Internal', 'PO_Buyer', 'Brand', 'Warna', 'Size', 'Qty_Order'].every(req => headerRow.includes(req));
    if (!hasCore) {
      throw new Error('Kolom header wajib tidak lengkap. Gunakan Template Excel (PO_Internal, PO_Buyer, Brand, Warna, Size, Qty_Order).');
    }

    const validRows = [];
    const errors = [];
    const seenKeys = {};

    for (let r = 1; r < rawMatrix.length; r++) {
      const rowArr = rawMatrix[r];
      const dispArr = dispMatrix[r] || rowArr;
      if (!rowArr || rowArr.every(c => String(c || '').trim() === '')) continue;

      const obj = { Satuan: 'Pcs', Kemasan_Order: 0, Nama_Barang: '', Keterangan: '' };
      if (isOwner) {
        obj.Harga = 0;
        obj.Mata_Uang = 'IDR';
      }

      headerRow.forEach((field, idx) => {
        if (!field) return;
        if ((field === 'Harga' || field === 'Mata_Uang') && !isOwner) return;
        const rawVal = rowArr[idx];
        const dispVal = dispArr[idx];
        if (field === 'Qty_Order' || field === 'Kemasan_Order' || field === 'Harga') {
          obj[field] = parseFlexibleNumber(rawVal);
        } else {
          // Gunakan teks tampilan Excel (raw: false) agar nol di depan seperti 0006695 tetap terjaga
          const strVal = (dispVal !== undefined && dispVal !== null && String(dispVal).trim() !== '') ? dispVal : rawVal;
          obj[field] = String(strVal === undefined || strVal === null ? '' : strVal).trim();
        }
      });

      const lineNo = r + 1;
      const missing = ['PO_Internal', 'PO_Buyer', 'Brand', 'Warna', 'Size'].filter(f => !obj[f]);
      if (missing.length) {
        errors.push(`Baris ${lineNo}: Field wajib kosong (${missing.join(', ')})`);
        continue;
      }
      if (!(obj.Qty_Order > 0) || isNaN(obj.Qty_Order)) {
        errors.push(`Baris ${lineNo}: Qty_Order harus angka lebih dari 0`);
        continue;
      }
      if (isNaN(obj.Kemasan_Order) || obj.Kemasan_Order < 0) {
        errors.push(`Baris ${lineNo}: Kemasan_Order tidak valid`);
        continue;
      }
      if (isOwner && (isNaN(obj.Harga) || obj.Harga < 0)) {
        errors.push(`Baris ${lineNo}: Harga tidak valid`);
        continue;
      }
      if (!obj.Satuan) obj.Satuan = 'Pcs';
      if (isOwner) obj.Mata_Uang = (obj.Mata_Uang || 'IDR').toUpperCase();

      const dupKey = [obj.PO_Internal, obj.PO_Buyer, obj.Brand, obj.Warna, obj.Size]
        .map(x => String(x || '').trim().toUpperCase()).join('||');
      if (seenKeys[dupKey]) {
        errors.push(`Baris ${lineNo}: Duplikat dengan baris ${seenKeys[dupKey]} di file Excel (${obj.PO_Internal} • ${obj.Warna}/${obj.Size})`);
        continue;
      }
      seenKeys[dupKey] = lineNo;
      obj._lineNo = lineNo;
      validRows.push(obj);
    }

    return {
      validRows,
      errors,
      totalRows: validRows.length + errors.length
    };
  }

  return {
    exportExcel,
    exportPdfTable,
    generateQrSvgString,
    printA4BarcodeLabels,
    ensureFullLogsForKartuStok,
    exportKartuStokPdf,
    exportKartuStokExcel,
    exportAllKartuStokPdf,
    exportAllKartuStokExcel,
    terbitkanDokumenStoResmi,
    terbitkanDokumenBarcodeResmi,
    downloadPoTemplate,
    parseExcelPoFile
  };
})();
