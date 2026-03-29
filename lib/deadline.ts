/**
 * Minutes-until-deadline from form fields or JSON.
 * Prevents NaN/negative values from reaching `Date` arithmetic.
 */
export function parseDeadlineMinutes(
  raw: unknown,
  fallbackDefault = 1440,
): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n) || n <= 0) {
    return fallbackDefault;
  }
  return Math.floor(n);
}
