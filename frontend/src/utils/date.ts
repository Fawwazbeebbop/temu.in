/**
 * Memformat tanggal kejadian (ISO timestamp atau YYYY-MM-DD) menjadi YYYY-MM-DD.
 */
export function formatEventDate(value: string | null | undefined): string {
  if (!value) return '-';
  return value.length >= 10 ? value.slice(0, 10) : value;
}
