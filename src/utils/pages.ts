export const PAGE_COUNT = 604;

export function parsePageNumber(value: string | string[] | undefined): number | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim()
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0));
  if (!/^\d{1,3}$/.test(normalized)) return null;
  const page = Number(normalized);
  return page >= 1 && page <= PAGE_COUNT ? page : null;
}
