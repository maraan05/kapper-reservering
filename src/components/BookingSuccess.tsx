import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarPlus, Check } from 'lucide-react';
import type { BookingConfirmation } from '../types/booking';
import { formatFullDateTime } from '../lib/dates';
import {
  downloadAppointmentIcs,
  getGoogleCalendarUrl,
  getOutlookCalendarUrl,
} from '../lib/ics';
import { useI18n } from '../lib/i18n';
import { SHOP_ADDRESS } from '../data/shop';

interface BookingSuccessProps {
  confirmation: BookingConfirmation;
}

export function BookingSuccess({ confirmation }: BookingSuccessProps) {
  const { lang, t } = useI18n();
  const googleCalUrl = getGoogleCalendarUrl(confirmation, lang, SHOP_ADDRESS);
  const outlookCalUrl = getOutlookCalendarUrl(confirmation, lang, SHOP_ADDRESS);

  return (
    <div className="mx-auto max-w-md py-12 text-center sm:py-16">
      <div
        className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
      >
        <Check className="h-7 w-7" strokeWidth={2.25} />
      </div>

      <h1
        className="text-3xl font-semibold tracking-tight"
        style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
      >
        {t.booking.successTitle}
      </h1>
      <p className="mt-2 text-base" style={{ color: 'var(--text-secondary)' }}>
        {t.booking.successSubtitle}
      </p>

      <div
        className="mt-8 rounded-3xl p-6 text-left"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
        }}
      >
        <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          {confirmation.firstName} {confirmation.lastName}
        </p>
        <p
          className="tabular-nums mt-1 text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          {formatFullDateTime(confirmation.startTime, confirmation.endTime, lang)}
        </p>

        <div
          className="mt-5 pt-5"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <p
            className="mb-3 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.booking.addToCalendarHeading}
          </p>

          <a
            href={googleCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>{t.booking.addToGoogleCalendar}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
          </a>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => downloadAppointmentIcs(confirmation, lang, SHOP_ADDRESS)}
              className="inline-flex min-h-[42px] items-center justify-center rounded-full px-3 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              {t.booking.addToAppleCalendar}
            </button>
            <a
              href={outlookCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full px-3 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              <span>{t.booking.addToOutlook}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <p className="mt-5 text-sm" style={{ color: 'var(--text-secondary)' }}>
        {t.booking.cancelReminder}
      </p>

      <div className="mt-7 flex justify-center">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
          }}
        >
          {t.booking.backHome}
        </Link>
      </div>
    </div>
  );
}
