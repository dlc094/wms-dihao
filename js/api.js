/**
 * ============================================================================
 * API CLIENT TURBO (gas-pro-api + gas-scale-turbo)
 * ============================================================================
 * - Anti-CORS: POST wajib Content-Type: text/plain;charset=utf-8
 * - Token sesi dikirim lewat body POST (bukan URL query)
 * - In-flight request deduplication & _writeEpoch
 * ============================================================================
 */
window.Api = (function () {
  const _inflight = {};
  let _writeEpoch = 0;

  function getUrl() {
    return (window.WMS_CONFIG && window.WMS_CONFIG.GAS_URL) || '';
  }

  function isConfigured() {
    const u = getUrl();
    return Boolean(u && u.indexOf('GANTI_DENGAN_ID') === -1 && /^https:\/\/script\.google\.com\//.test(u));
  }

  async function postRaw(action, data, token) {
    if (!isConfigured()) {
      return {
        success: false,
        code: 'NOT_CONFIGURED',
        message: 'GAS_URL belum diisi di js/config.js. Deploy backend GAS lalu tempelkan URL /exec.'
      };
    }

    const res = await fetch(getUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: action,
        data: data || {},
        token: token || Store.getToken() || ''
      })
    });

    if (!res.ok) {
      throw new Error('HTTP ' + res.status + ' dari server GAS');
    }
    const json = await res.json();
    if (json && json.code === 'UNAUTHORIZED' && action !== 'auth.login') {
      Store.clearSession();
      Toast.show(json.message || 'Sesi berakhir. Silakan masuk kembali.', 'warning');
      App.go('login');
    }
    return json;
  }

  async function call(action, data) {
    const isRead = /^(boot|lokator\.list|buyer\.list|po\.list|stok\.list|log\.list|sto\.list|user\.list|audit\.list|de\.list|struk\.|printer\.get|rahasia\.)/i.test(action);
    if (!isRead) {
      _writeEpoch++;
      return postRaw(action, data);
    }

    const key = _writeEpoch + '|' + action + '|' + JSON.stringify(data || {});
    if (_inflight[key]) return _inflight[key];

    const p = postRaw(action, data).finally(() => {
      delete _inflight[key];
    });
    _inflight[key] = p;
    return p;
  }

  async function login(username, password) {
    return postRaw('auth.login', { username, password }, '');
  }

  async function verifyPublicDoc(kode) {
    return postRaw('doc.verify', { kode }, '');
  }

  return {
    isConfigured,
    call,
    login,
    verifyPublicDoc
  };
})();
