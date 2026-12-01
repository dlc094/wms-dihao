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

  return {
    exportExcel,
    exportPdfTable,
    generateQrSvgString,
    printA4BarcodeLabels,
    terbitkanDokumenStoResmi,
    terbitkanDokumenBarcodeResmi
  };
})();
