/**
 * Masks a 10-digit Thai phone number as `08X-XXX-1234`.
 */
export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length !== 10) {
    return phone;
  }
  return `${digits.slice(0, 2)}X-XXX-${digits.slice(6)}`;
}

/**
 * Formats a 10-digit Thai phone number as `081-234-5678` for staff/admin display.
 */
export function formatPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length !== 10) {
    return phone;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/**
 * Formats an integer with Thai thousand separators.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("th-TH").format(value);
}

/**
 * Formats an ISO timestamp into a readable Thai date & time in Asia/Bangkok.
 */
export function formatThaiDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    day: "numeric",
    month: "short",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Formats an ISO timestamp into a Thai short date in Asia/Bangkok.
 */
export function formatThaiDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    day: "numeric",
    month: "short",
    year: "2-digit",
  }).format(date);
}

/**
 * Returns the ISO string for today's 00:00:00 in Asia/Bangkok (+07:00).
 */
export function getBangkokStartOfDayIso(now: Date = new Date()): string {
  const bangkokDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  return new Date(`${bangkokDate}T00:00:00+07:00`).toISOString();
}
