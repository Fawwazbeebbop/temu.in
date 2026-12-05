const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequired(value: string, label: string): string | undefined {
  if (!value.trim()) {
    return `${label} wajib diisi.`;
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Email wajib diisi.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Format email tidak valid.';
  }
  return undefined;
}
