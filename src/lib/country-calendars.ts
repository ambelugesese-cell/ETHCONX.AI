// Country → default working calendar, IANA timezone and public-holiday presets.
// Used by the schedule importer so P6 / MS Project dates align with the destination country.

export type CountryCalendar = {
  code: string;             // ISO-2
  name: string;
  timezone: string;         // IANA
  workdays: string;         // 7-char mask, Mon..Sun, e.g. "MTWTF__"
  hours_per_day: number;
  holidays: string[];       // ISO YYYY-MM-DD, fixed public holidays (moving feasts handled separately)
};

// Compact preset — mask uses letters M T W T F S S with "_" for non-working days.
const H = (year: number, list: string[]) => list.map((d) => `${year}-${d}`);

const commonYears = [2024, 2025, 2026, 2027];

const expand = (map: Record<string, string[]>) =>
  commonYears.flatMap((y) => H(y, map[String(y)] ?? map["default"] ?? []));

export const COUNTRY_CALENDARS: CountryCalendar[] = [
  { code: "US", name: "United States", timezone: "America/New_York", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "07-04", "11-11", "12-25"] }) },
  { code: "GB", name: "United Kingdom", timezone: "Europe/London", workdays: "MTWTF__", hours_per_day: 7.5,
    holidays: expand({ default: ["01-01", "05-01", "12-25", "12-26"] }) },
  { code: "FR", name: "France", timezone: "Europe/Paris", workdays: "MTWTF__", hours_per_day: 7,
    holidays: expand({ default: ["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25"] }) },
  { code: "DE", name: "Germany", timezone: "Europe/Berlin", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "05-01", "10-03", "12-25", "12-26"] }) },
  { code: "AE", name: "United Arab Emirates", timezone: "Asia/Dubai", workdays: "MTWTF_S", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "12-02", "12-03"] }) },
  { code: "SA", name: "Saudi Arabia", timezone: "Asia/Riyadh", workdays: "_MTWTF_", hours_per_day: 8,
    holidays: expand({ default: ["09-23"] }) },
  { code: "ZA", name: "South Africa", timezone: "Africa/Johannesburg", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "03-21", "04-27", "05-01", "06-16", "08-09", "09-24", "12-16", "12-25", "12-26"] }) },
  { code: "NG", name: "Nigeria", timezone: "Africa/Lagos", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "05-01", "05-27", "06-12", "10-01", "12-25", "12-26"] }) },
  { code: "KE", name: "Kenya", timezone: "Africa/Nairobi", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "05-01", "06-01", "10-20", "12-12", "12-25", "12-26"] }) },
  { code: "EG", name: "Egypt", timezone: "Africa/Cairo", workdays: "_MTWTF_", hours_per_day: 8,
    holidays: expand({ default: ["01-07", "01-25", "04-25", "05-01", "07-23", "10-06"] }) },
  { code: "MA", name: "Morocco", timezone: "Africa/Casablanca", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "01-11", "05-01", "07-30", "08-14", "08-20", "08-21", "11-06", "11-18"] }) },
  { code: "BR", name: "Brazil", timezone: "America/Sao_Paulo", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "12-25"] }) },
  { code: "IN", name: "India", timezone: "Asia/Kolkata", workdays: "MTWTF_S", hours_per_day: 8,
    holidays: expand({ default: ["01-26", "08-15", "10-02", "12-25"] }) },
  { code: "CN", name: "China", timezone: "Asia/Shanghai", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "05-01", "10-01", "10-02", "10-03"] }) },
  { code: "JP", name: "Japan", timezone: "Asia/Tokyo", workdays: "MTWTF__", hours_per_day: 8,
    holidays: expand({ default: ["01-01", "02-11", "04-29", "05-03", "05-04", "05-05", "11-03", "11-23", "12-23"] }) },
  { code: "AU", name: "Australia", timezone: "Australia/Sydney", workdays: "MTWTF__", hours_per_day: 7.6,
    holidays: expand({ default: ["01-01", "01-26", "04-25", "12-25", "12-26"] }) },
  { code: "CA", name: "Canada", timezone: "America/Toronto", workdays: "MTWTF__", hours_per_day: 7.5,
    holidays: expand({ default: ["01-01", "07-01", "12-25", "12-26"] }) },
];

export const findCountry = (code?: string | null) =>
  COUNTRY_CALENDARS.find((c) => c.code.toLowerCase() === (code ?? "").toLowerCase());

// Common IANA zones to allow manual override.
export const COMMON_TIMEZONES = [
  "UTC",
  "Africa/Cairo", "Africa/Casablanca", "Africa/Johannesburg", "Africa/Lagos", "Africa/Nairobi",
  "America/New_York", "America/Chicago", "America/Los_Angeles", "America/Sao_Paulo", "America/Toronto",
  "Asia/Dubai", "Asia/Kolkata", "Asia/Riyadh", "Asia/Shanghai", "Asia/Singapore", "Asia/Tokyo",
  "Australia/Sydney",
  "Europe/Berlin", "Europe/London", "Europe/Paris", "Europe/Madrid", "Europe/Moscow",
];

const WEEK = ["M", "T", "W", "T", "F", "S", "S"]; // Mon..Sun labels
export const WORKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const isWorkday = (isoDate: string, workdays: string): boolean => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  // getUTCDay: 0=Sun..6=Sat  → convert to Mon..Sun index
  const idx = (d.getUTCDay() + 6) % 7;
  const ch = workdays[idx] ?? "_";
  return ch !== "_" && ch === WEEK[idx];
};

export const isHoliday = (isoDate: string, holidays: string[]) => holidays.includes(isoDate);

const addDays = (isoDate: string, n: number) => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// Snap a date forward to the next working (non-holiday) day.
export const snapForward = (isoDate: string, workdays: string, holidays: string[]): string => {
  let d = isoDate;
  for (let i = 0; i < 30; i++) {
    if (isWorkday(d, workdays) && !isHoliday(d, holidays)) return d;
    d = addDays(d, 1);
  }
  return isoDate;
};

// Snap a date backward to the previous working (non-holiday) day.
export const snapBackward = (isoDate: string, workdays: string, holidays: string[]): string => {
  let d = isoDate;
  for (let i = 0; i < 30; i++) {
    if (isWorkday(d, workdays) && !isHoliday(d, holidays)) return d;
    d = addDays(d, -1);
  }
  return isoDate;
};

// Convert an ISO datetime string in `sourceTz` to a YYYY-MM-DD calendar date in `targetTz`.
export const convertDate = (raw: string | null, sourceTz: string, targetTz: string): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // If it's already a bare date (no time component), keep the calendar date unless timezones differ meaningfully — bare dates have no time to shift.
  const bareDate = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const iso = bareDate ? `${trimmed}T00:00:00` : trimmed;
  // Interpret the parsed time as being wall-clock in sourceTz. Use Intl to find UTC by iterating small offset window.
  const utc = wallClockToUtc(iso, sourceTz);
  if (!utc) return null;
  // Format in targetTz to get the local calendar date.
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: targetTz, year: "numeric", month: "2-digit", day: "2-digit" });
  return fmt.format(utc); // en-CA gives YYYY-MM-DD
};

// Approximate wall-clock → UTC by trying the JS Date and correcting with the tz offset.
function wallClockToUtc(isoLocal: string, tz: string): Date | null {
  const guess = new Date(isoLocal + "Z"); // treat as UTC first
  if (isNaN(guess.getTime())) return null;
  // Compute what "guess" reads as in tz, and shift back by the delta.
  const asTz = new Date(guess.toLocaleString("en-US", { timeZone: tz }));
  const asUtc = new Date(guess.toLocaleString("en-US", { timeZone: "UTC" }));
  const offsetMs = asTz.getTime() - asUtc.getTime();
  return new Date(guess.getTime() - offsetMs);
}
