import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Clock, Lock, RefreshCw } from 'lucide-react';
import type { BookingConfirmation, PublicTimeslot } from '../types/booking';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { DateStrip, type DateStripItem } from '../components/DateStrip';
import { BookingSheet } from '../components/BookingSheet';
import { BookingSuccess } from '../components/BookingSuccess';
import { getPublicTimeslots, isDemoMode } from '../lib/api';
import {
  formatDateHeading,
  formatDurationMinutes,
  formatTimeRange,
  groupSlotsByDate,
} from '../lib/dates';
import { useI18n } from '../lib/i18n';

export function BookingPage() {
  const { lang, t } = useI18n();
  const [slots, setSlots] = useState<PublicTimeslot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [activeSlot, setActiveSlot] = useState<PublicTimeslot | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  const loadSlots = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPublicTimeslots();
      setSlots(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'SUPABASE_NOT_CONFIGURED') {
        setError(t.admin.configMissingBody);
      } else {
        setError(t.booking.errGeneric);
      }
    } finally {
      setLoading(false);
    }
  }, [t.admin.configMissingBody, t.booking.errGeneric]);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  const grouped = useMemo(() => groupSlotsByDate(slots), [slots]);

  const dateItems: DateStripItem[] = useMemo(() => {
    const list: DateStripItem[] = [];
    grouped.forEach((daySlots, dateKey) => {
      const openCount = daySlots.filter((s) => s.is_available).length;
      list.push({ dateKey, openCount, totalCount: daySlots.length });
    });
    return list;
  }, [grouped]);

  const effectiveSelectedDate = useMemo(() => {
    if (selectedDate && grouped.has(selectedDate)) return selectedDate;
    const firstWithOpen = dateItems.find((d) => d.openCount > 0);
    return firstWithOpen?.dateKey ?? dateItems[0]?.dateKey ?? '';
  }, [selectedDate, grouped, dateItems]);

  const daySlots = effectiveSelectedDate ? (grouped.get(effectiveSelectedDate) ?? []) : [];
  const openCountForDay = daySlots.filter((s) => s.is_available).length;

  function handleBookingSuccess(result: BookingConfirmation) {
    setActiveSlot(null);
    setConfirmation(result);
    void loadSlots();
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      {isDemoMode ? (
        <div
          className="px-4 py-2 text-center text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {t.admin.demoBanner}
        </div>
      ) : null}

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {confirmation ? (
          <BookingSuccess confirmation={confirmation} />
        ) : (
          <div>
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <h1
                  className="text-3xl font-semibold tracking-tight sm:text-4xl"
                  style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
                >
                  {t.booking.pageTitle}
                </h1>
                <p
                  className="mt-2 max-w-xl text-sm leading-relaxed sm:text-[15px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.booking.backToBackTip}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadSlots()}
                aria-label={t.booking.refresh}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {loading ? (
              <div className="space-y-6" aria-busy="true">
                <div className="flex gap-2.5 overflow-hidden">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-[78px] w-[68px] shrink-0 animate-pulse rounded-2xl"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-2xl"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}
                    />
                  ))}
                </div>
                <span className="sr-only">{t.booking.loading}</span>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-3xl p-6 text-sm"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                }}
              >
                {error}
              </div>
            ) : dateItems.length === 0 ? (
              <div
                className="rounded-3xl px-6 py-14 text-center"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                <Clock
                  className="mx-auto mb-3 h-6 w-6"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-hidden="true"
                />
                <h2
                  className="text-lg font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t.booking.emptyTitle}
                </h2>
                <p
                  className="mx-auto mt-1.5 max-w-sm text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.booking.emptyDescription}
                </p>
              </div>
            ) : (
              <div>
                <DateStrip
                  items={dateItems}
                  selectedDate={effectiveSelectedDate}
                  onSelect={setSelectedDate}
                />

                <div className="mt-8">
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2
                      className="text-lg font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {formatDateHeading(effectiveSelectedDate, lang)}
                    </h2>
                    <span
                      className="tabular-nums text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {openCountForDay > 0
                        ? t.booking.openCount(openCountForDay)
                        : t.booking.allBookedForDay}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {daySlots.map((slot) => {
                      const timeLabel = formatTimeRange(slot.start_time, slot.end_time, lang);
                      const durationLabel = formatDurationMinutes(
                        slot.start_time,
                        slot.end_time
                      );

                      if (!slot.is_available) {
                        return (
                          <div
                            key={slot.id}
                            aria-disabled="true"
                            className="flex min-h-[64px] items-center justify-between rounded-2xl px-4 py-3 opacity-60"
                            style={{
                              backgroundColor: 'var(--bg-secondary)',
                              border: '1px solid var(--border)',
                            }}
                          >
                            <div>
                              <p
                                className="tabular-nums text-[15px] font-medium line-through"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {timeLabel}
                              </p>
                              <p
                                className="tabular-nums text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {durationLabel}
                              </p>
                            </div>
                            <span
                              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                              style={{
                                backgroundColor: 'var(--bg)',
                                color: 'var(--text-secondary)',
                                border: '1px solid var(--border)',
                              }}
                            >
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>{t.booking.booked}</span>
                            </span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setActiveSlot(slot)}
                          className="group flex min-h-[64px] items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors"
                          style={{
                            backgroundColor: 'var(--bg)',
                            border: '1px solid var(--border-strong)',
                          }}
                        >
                          <div>
                            <p
                              className="tabular-nums text-[15px] font-semibold transition-colors group-hover:text-[var(--accent)]"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {timeLabel}
                            </p>
                            <p
                              className="tabular-nums text-xs"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {durationLabel}
                            </p>
                          </div>
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>{t.booking.available}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />

      <BookingSheet
        slot={activeSlot}
        onClose={() => setActiveSlot(null)}
        onSuccess={handleBookingSuccess}
        onSlotConflict={() => void loadSlots()}
      />
    </div>
  );
}
