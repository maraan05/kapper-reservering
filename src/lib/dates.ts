import type { Lang } from './i18n';

export interface TimeRow {
  id: string;
  start: string; // HH:mm
  end: string; // HH:mm
}

export function getLocalDateKey(iso: string): string {
  const d = new Date(iso);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateInput(): string {
  return getLocalDateKey(new Date().toISOString());
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function groupSlotsByDate<T extends { start_time: string }>(
  slots: T[]
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();
  for (const slot of slots) {
    const key = getLocalDateKey(slot.start_time);
    const list = grouped.get(key);
    if (list) {
      list.push(slot);
    } else {
      grouped.set(key, [slot]);
    }
  }
  return grouped;
}

export function formatDateHeading(dateKey: string, lang: Lang): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const locale = lang === 'nl' ? 'nl-NL' : 'en-GB';
  const formatted = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dt);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatDateStripDay(dateKey: string, lang: Lang) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const locale = lang === 'nl' ? 'nl-NL' : 'en-GB';
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' })
    .format(dt)
    .replace('.', '');
  const month = new Intl.DateTimeFormat(locale, { month: 'short' })
    .format(dt)
    .replace('.', '');
  return {
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    dayNumber: String(d),
    month,
  };
}

export function formatTimeRange(startIso: string, endIso: string, lang: Lang): string {
  const locale = lang === 'nl' ? 'nl-NL' : 'en-GB';
  const fmt = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${fmt.format(new Date(startIso))} – ${fmt.format(new Date(endIso))}`;
}

export function formatFullDateTime(startIso: string, endIso: string, lang: Lang): string {
  const dateKey = getLocalDateKey(startIso);
  return `${formatDateHeading(dateKey, lang)}, ${formatTimeRange(startIso, endIso, lang)}`;
}

export function formatDurationMinutes(startIso: string, endIso: string): string {
  const diffMin = Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000
  );
  if (diffMin <= 0) return '';
  return `${diffMin} min`;
}

export function parseHHMM(hhmm: string): number | null {
  const parts = hhmm.split(':');
  if (parts.length !== 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const clamped = Math.min(Math.max(totalMinutes, 0), 23 * 60 + 59);
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateRangeSlots(
  fromHHMM: string,
  toHHMM: string,
  durationMin: number,
  breakMin: number
): TimeRow[] {
  const startTotal = parseHHMM(fromHHMM);
  const endTotal = parseHHMM(toHHMM);
  if (startTotal === null || endTotal === null || durationMin <= 0 || startTotal >= endTotal) {
    return [];
  }

  const rows: TimeRow[] = [];
  let cursor = startTotal;
  let index = 0;

  while (cursor + durationMin <= endTotal && index < 40) {
    rows.push({
      id: `gen-${Date.now()}-${index}`,
      start: formatMinutesToHHMM(cursor),
      end: formatMinutesToHHMM(cursor + durationMin),
    });
    cursor += durationMin + breakMin;
    index += 1;
  }

  return rows;
}

export function buildIsoFromDateAndTime(dateKey: string, hhmm: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [h, min] = hhmm.split(':').map(Number);
  return new Date(y, m - 1, d, h, min, 0, 0).toISOString();
}

export function hasClientSideOverlap(rows: TimeRow[]): boolean {
  const intervals: Array<[number, number]> = [];
  for (const row of rows) {
    const s = parseHHMM(row.start);
    const e = parseHHMM(row.end);
    if (s === null || e === null || s >= e) continue;
    intervals.push([s, e]);
  }
  intervals.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < intervals.length; i++) {
    if (intervals[i][0] < intervals[i - 1][1]) {
      return true;
    }
  }
  return false;
}

/**
 * Normalizes a customer phone number into a wa.me link for Andrea's private dashboard.
 * Converts Dutch local numbers starting with "06" to "316".
 */
export function normalizeWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  let normalized = digits.replace(/^\+/, '');
  if (normalized.startsWith('00')) {
    normalized = normalized.slice(2);
  } else if (normalized.startsWith('0') && normalized.length >= 9) {
    normalized = `31${normalized.slice(1)}`;
  }
  return `https://wa.me/${normalized}`;
}
