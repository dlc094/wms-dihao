/**
 * ============================================================================
 * STRUK ENGINE (gas-struk-resi-printer)
 * ============================================================================
 * Satu mesin render untuk:
 * 1. Pratinjau HTML 1:1 (58mm / 80mm) lengkap dengan Barcode Code128 & QR
 * 2. Byte ESC/POS (Web Bluetooth & RawBT Android)
 * 3. Ringkasan Teks WhatsApp
 * ============================================================================
 */
window.StrukEngine = (function () {
  function resolveVars(str, data) {
    return String(str || '').replace(/\{\{([^{}]+)\}\}/g, function (_, expr) {
      const parts = expr.split('|').map(s => s.trim());
      const key = parts[0];
      let val = (data && data[key] !== undefined && data[key] !== null) ? data[key] : '';
      for (let i = 1; i < parts.length; i++) {
        const mod = parts[i].toLowerCase();
        if (mod === 'kapital') val = String(val).toUpperCase();
        else if (mod === 'kecil') val = String(val).toLowerCase();
        else if (mod === 'angka') val = Number(val || 0).toLocaleString('id-ID');
        else if (mod === 'tgl') {
          const dt = new Date(val);
          val = isNaN(dt.getTime()) ? String(val) : dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        }
      }
      return String(val);
    });
  }

  function expandLoops(tplText, data) {
    let out = String(tplText || '');
    // Blok kondisional {{?KEY}}...{{/KEY}}
    out = out.replace(/\{\{\?(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, function (_, k, inner) {
      return (data && data[k]) ? inner : '';
    });
    // Blok loop {{#ITEM}}...{{/ITEM}}
    out = out.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, function (_, k, inner) {
      const arr = (data && Array.isArray(data[k])) ? data[k] : [];
      return arr.map(item => resolveVars(inner, Object.assign({}, data, item))).join('\n');
    });
    return resolveVars(out, data);
  }

  function parseLines(tplText, data, widthMm) {
    const cols = Number(widthMm) === 80 ? 48 : 32;
    const expanded = expandLoops(tplText, data);
    const rawLines = expanded.split(/\r?\n/);
    const parsed = [];

    rawLines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.indexOf('//') === 0) return;

      if (trimmed === '[-]') {
        parsed.push({ type: 'hr', char: '-', cols });
        return;
      }
      if (trimmed === '[=]') {
        parsed.push({ type: 'hr', char: '=', cols });
        return;
      }
      if (trimmed === '[FEED]') {
        parsed.push({ type: 'feed' });
        return;
      }
      if (trimmed === '[CUT]') {
        parsed.push({ type: 'cut' });
        return;
      }
      if (trimmed.indexOf('[QR]') === 0) {
        const val = trimmed.slice(4).trim() || (data && data.URL_VERIFIKASI) || (data && data.KODE_BARCODE) || '';
        if (val) parsed.push({ type: 'qr', value: val });
        return;
      }
      if (trimmed.indexOf('[BAR]') === 0) {
        const val = trimmed.slice(5).trim() || (data && data.KODE_BARCODE) || '';
        if (val) parsed.push({ type: 'bar', value: val });
        return;
      }

      let align = 'left';
      let bold = false;
      let dbl = false;
      let high = false;
      let box = false;
      let text = trimmed;

      while (/^\[(C|L|R|B|2|H|BOX|LR)\]/.test(text)) {
        const tag = RegExp.$1;
        text = text.slice(tag.length + 2);
        if (tag === 'C') align = 'center';
        else if (tag === 'L') align = 'left';
        else if (tag === 'R') align = 'right';
        else if (tag === 'B') bold = true;
        else if (tag === '2') dbl = true;
        else if (tag === 'H') high = true;
        else if (tag === 'BOX') { box = true; align = 'center'; bold = true; }
        else if (tag === 'LR') {
          const idx = text.indexOf('||');
          const leftTxt = (idx > -1 ? text.slice(0, idx) : text).replace(/\[B\]/g, '').trim();
          const rightTxt = (idx > -1 ? text.slice(idx + 2) : '').replace(/\[B\]/g, '').trim();
          parsed.push({ type: 'lr', left: leftTxt, right: rightTxt, cols, bold: text.indexOf('[B]') > -1 || bold });
          return;
        }
      }

      parsed.push({ type: 'text', text: text.trim(), align, bold, dbl, high, box, cols });
    });

    return parsed;
  }

  function renderHtml(lines, widthMm) {
    const clsPaper = Number(widthMm) === 80 ? 'thermal-paper-80' : 'thermal-paper-58';
    const uid = 'st-' + Math.random().toString(36).slice(2, 8);
    const htmlRows = lines.map((ln, idx) => {
      if (ln.type === 'hr') {
        return `<div class="my-1 tracking-tighter overflow-hidden whitespace-nowrap">${ln.char.repeat(ln.cols)}</div>`;
      }
      if (ln.type === 'feed') return `<div class="h-3"></div>`;
      if (ln.type === 'cut') return `<div class="mt-2 pt-1 border-t border-dashed border-slate-400 text-center text-[9px] text-slate-400">✂ POTONG KERTAS</div>`;
      if (ln.type === 'lr') {
        return `<div class="flex justify-between gap-2 ${ln.bold ? 'font-bold' : ''}"><span>${Fmt.esc(ln.left)}</span><span class="text-right">${Fmt.esc(ln.right)}</span></div>`;
      }
      if (ln.type === 'qr') {
        const svg = DocExport.generateQrSvgString(ln.value, 3);
        return `<div class="my-2 flex justify-center">${svg || `<span class="text-[10px]">[QR: ${Fmt.esc(ln.value)}]</span>`}</div>`;
      }
      if (ln.type === 'bar') {
        return `<div class="my-1.5 flex justify-center"><svg class="st-barcode" id="${uid}-bc-${idx}" data-bc="${Fmt.esc(ln.value)}"></svg></div>`;
      }
      if (ln.type === 'text') {
        const alignCls = ln.align === 'center' ? 'text-center' : ln.align === 'right' ? 'text-right' : 'text-left';
        const sizeCls = ln.dbl ? 'text-lg leading-tight my-0.5' : ln.high ? 'text-sm' : '';
        const boxCls = ln.box ? 'bg-black text-white px-2 py-0.5 my-1 font-bold' : '';
        return `<div class="${alignCls} ${ln.bold ? 'font-bold' : ''} ${sizeCls} ${boxCls} break-words">${Fmt.esc(ln.text)}</div>`;
      }
      return '';
    }).join('');

    return {
      html: `<div class="${clsPaper} mx-auto rounded-sm">${htmlRows}</div>`,
      mountBarcodes(container) {
        if (!container || typeof JsBarcode === 'undefined') return;
        container.querySelectorAll('.st-barcode').forEach(svg => {
          try {
            JsBarcode(svg, svg.getAttribute('data-bc'), {
              format: 'CODE128',
              width: 1.4,
              height: 36,
              displayValue: false,
              margin: 2
            });
          } catch (e) {}
        });
      }
    };
  }

  function toEscPosBytes(lines, opts) {
    opts = opts || {};
    const out = [];
    const pushStr = (s) => {
      for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        out.push(c < 128 ? c : 63);
      }
    };
    // ESC @ (Initialize)
    out.push(0x1B, 0x40);

    lines.forEach(ln => {
      if (ln.type === 'hr') {
        out.push(0x1B, 0x61, 0x00);
        pushStr(ln.char.repeat(ln.cols) + '\n');
      } else if (ln.type === 'feed') {
        out.push(0x0A);
      } else if (ln.type === 'lr') {
        out.push(0x1B, 0x61, 0x00);
        out.push(0x1B, 0x45, ln.bold ? 1 : 0);
        const space = Math.max(1, ln.cols - ln.left.length - ln.right.length);
        pushStr(ln.left + ' '.repeat(space) + ln.right + '\n');
        out.push(0x1B, 0x45, 0);
      } else if (ln.type === 'text') {
        out.push(0x1B, 0x61, ln.align === 'center' ? 1 : ln.align === 'right' ? 2 : 0);
        out.push(0x1B, 0x45, ln.bold ? 1 : 0);
        out.push(0x1D, 0x21, ln.dbl ? 0x11 : ln.high ? 0x01 : 0x00);
        pushStr(ln.text + '\n');
        out.push(0x1D, 0x21, 0x00);
        out.push(0x1B, 0x45, 0);
      } else if (ln.type === 'bar') {
        // ESC/POS Barcode Code128 (GS k 73 len data)
        const val = String(ln.value || '');
        const bData = [0x7B, 0x42]; // Code B prefix
        for (let i = 0; i < val.length; i++) bData.push(val.charCodeAt(i) & 0x7F);
        out.push(0x1B, 0x61, 1); // center
        out.push(0x1D, 0x68, 56); // height
        out.push(0x1D, 0x77, 2); // width
        out.push(0x1D, 0x6B, 73, bData.length, ...bData);
        out.push(0x0A);
      } else if (ln.type === 'qr') {
        const val = String(ln.value || '');
        const len = val.length + 3;
        out.push(0x1B, 0x61, 1);
        out.push(0x1D, 0x28, 0x6B, 4, 0, 49, 65, 50, 0); // Model 2
        out.push(0x1D, 0x28, 0x6B, 3, 0, 49, 67, 5);     // Size 5
        out.push(0x1D, 0x28, 0x6B, len & 0xFF, (len >> 8) & 0xFF, 49, 80, 48);
        pushStr(val);
        out.push(0x1D, 0x28, 0x6B, 3, 0, 49, 81, 48);    // Print QR
        out.push(0x0A);
      } else if (ln.type === 'cut' && opts.potong !== false) {
        out.push(0x0A, 0x0A, 0x0A);
        out.push(0x1D, 0x56, 66, 0); // Partial cut
      }
    });

    out.push(0x0A, 0x0A);
    return new Uint8Array(out);
  }

  function toPlainText(lines) {
    return lines.map(ln => {
      if (ln.type === 'hr') return ln.char.repeat(28);
      if (ln.type === 'lr') return ln.left + ' ' + ln.right;
      if (ln.type === 'text') return ln.text;
      if (ln.type === 'bar') return '[BARCODE] ' + ln.value;
      if (ln.type === 'qr') return '[QR] ' + ln.value;
      return '';
    }).filter(Boolean).join('\n');
  }

  return {
    parseLines,
    renderHtml,
    toEscPosBytes,
    toPlainText
  };
})();
