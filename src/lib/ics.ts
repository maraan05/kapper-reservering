import type { BookingConfirmation } from '../types/booking';
import type { Lang } from './i18n';
import { getLocalDateKey } from './dates';

function toIcsUtc(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function getEventCopy(lang: Lang) {
  return {
    summary:
      lang === 'nl'
        ? "Afspraak bij Andrea's Barbershop"
        : "Appointment at Andrea's Barbershop",
    description:
      lang === 'nl'
        ? 'Kun je toch niet? Laat het Andrea even weten.'
        : 'Need to cancel? Send Andrea a message.',
  };
}

/**
 * 1-tap direct Google Calendar link (opens Google Calendar app on mobile or web on desktop).
 */
export function getGoogleCalendarUrl(
  confirmation: BookingConfirmation,
  lang: Lang,
  location?: string
): string {
  const { summary, description } = getEventCopy(lang);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: summary,
    dates: `${toIcsUtc(confirmation.startTime)}/${toIcsUtc(confirmation.endTime)}`,
    details: description,
  });
  if (location?.trim()) {
    params.set('location', location.trim());
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * 1-tap direct Outlook Web calendar link.
 */
export function getOutlookCalendarUrl(
  confirmation: BookingConfirmation,
  lang: Lang,
  location?: string
): string {
  const { summary, description } = getEventCopy(lang);
  const params = new URLSearchParams({
    rru: 'addevent',
    subject: summary,
    startdt: new Date(confirmation.startTime).toISOString(),
    enddt: new Date(confirmation.endTime).toISOString(),
    body: description,
  });
  if (location?.trim()) {
    params.set('location', location.trim());
  }
  return `https://outlook.live.com/calendar/0/action/compose?${params.toString()}`;
}

/**
 * Generates and downloads an RFC 5545 .ics file (native import for Apple Calendar on iOS/macOS).
 */
export function downloadAppointmentIcs(
  confirmation: BookingConfirmation,
  lang: Lang,
  location?: string
): void {
  const { summary, description } = getEventCopy(lang);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Andrea Barbershop//Booking//NL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${confirmation.reservationId}@andrea-barbershop`,
    `DTSTAMP:${toIcsUtc(new Date().toISOString())}`,
    `DTSTART:${toIcsUtc(confirmation.startTime)}`,
    `DTEND:${toIcsUtc(confirmation.endTime)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
  ];

  if (location && location.trim().length > 0) {
    lines.push(`LOCATION:${escapeIcsText(location.trim())}`);
  }

  lines.push(
    'BEGIN:VALARM',
    'TRIGGER:-PT60M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  );

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `afspraak-andrea-${getLocalDateKey(confirmation.startTime)}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
