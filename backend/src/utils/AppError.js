// Error "yang kita sengaja": punya status HTTP dan kode yang jelas.
// Contoh: throw new AppError(404, 'PRODUK_TIDAK_DITEMUKAN', 'Produk tidak ditemukan');
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
