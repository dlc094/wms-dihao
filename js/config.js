/**
 * ============================================================================
 * KONFIGURASI PUBLIK FRONTEND (gas-rahasia-script-properties R11)
 * ============================================================================
 * PENTING:
 * - File ini HANYA boleh memuat URL Web App Google Apps Script (/exec).
 * - JANGAN PERNAH menaruh password, token, API key, atau rahasia apa pun di sini.
 * ============================================================================
 */
window.WMS_CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/AKfycbwYb1DbEp5uNqu343MlYdDcKGw-tiI-gTJhdg37iK-dqRSRXqdVbftA2v2eWltBouQ4lg/exec',
  APP_NAME: 'WMS Gudang',
  APP_SUBTITLE: 'Sistem Manajemen Gudang Barang Jadi',
  CACHE_TTL_MS: 120000 // 2 menit SWR cache lokal agar klik antar menu instan 0ms
};
