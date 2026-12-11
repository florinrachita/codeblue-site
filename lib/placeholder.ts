/** True for empty values and unfilled "[BRACKETED]" placeholders. */
export function isPlaceholder(value: string | undefined | null): boolean {
  if (!value) return true;
  return /^\[[^\]]*\]$/.test(value.trim());
}
