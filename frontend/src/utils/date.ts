const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

/**
 * Memformat tanggal kejadian (ISO timestamp atau YYYY-MM-DD) menjadi YYYY-MM-DD.
 */
export function formatEventDate(value: string | null | undefined): string {
  if (!value) return '-';
  return value.length >= 10 ? value.slice(0, 10) : value;
}

/**
 * Memformat tanggal menjadi format ringkas Indonesia (mis. "02 Des 2026").
 */
export function formatDisplayDate(value: string | null | undefined): string {
  if (!value) return '-';
  const isoDate = value.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return value;

  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = match[3];
  const monthLabel = SHORT_MONTHS_ID[monthIdx];
  if (!monthLabel) return isoDate;

  return `${day} ${monthLabel} ${year}`;
}
