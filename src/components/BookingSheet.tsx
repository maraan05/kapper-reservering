import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { BookingConfirmation, PublicTimeslot } from '../types/booking';
import { bookTimeslot } from '../lib/api';
import { formatFullDateTime } from '../lib/dates';
import { useI18n } from '../lib/i18n';

interface BookingSheetProps {
  slot: PublicTimeslot | null;
  onClose: () => void;
  onSuccess: (confirmation: BookingConfirmation) => void;
  onSlotConflict: () => void;
}

export function BookingSheet({
  slot,
  onClose,
  onSuccess,
  onSlotConflict,
}: BookingSheetProps) {
  const { lang, t } = useI18n();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slot) return;
    setErrorMsg(null);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slot, submitting, onClose]);

  if (!slot) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!slot) return;

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedFirst || !trimmedLast || !trimmedPhone) {
      setErrorMsg(t.booking.errRequired);
      return;
    }

    if (trimmedPhone.length < 6) {
      setErrorMsg(t.booking.errPhone);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const confirmation = await bookTimeslot({
        timeslotId: slot.id,
        firstName: trimmedFirst,
        lastName: trimmedLast,
        phone: trimmedPhone,
        note: note.trim() || undefined,
      });
      setFirstName('');
      setLastName('');
      setPhone('');
      setNote('');
      onSuccess(confirmation);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('SLOT_ALREADY_BOOKED')) {
        setErrorMsg(t.booking.errSlotTaken);
        onSlotConflict();
      } else if (message.includes('SLOT_IN_PAST')) {
        setErrorMsg(t.booking.errSlotPast);
        onSlotConflict();
      } else if (message.includes('INVALID_PHONE')) {
        setErrorMsg(t.booking.errPhone);
      } else {
        setErrorMsg(t.booking.errGeneric);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-sheet-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        className="animate-sheet-up w-full max-w-md rounded-t-3xl p-6 sm:rounded-3xl"
        style={{
          backgroundColor: 'var(--bg)',
          border: '1px solid var(--border-strong)',
        }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="booking-sheet-title"
              className="text-xl font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.booking.sheetTitle}
            </h2>
            <p
              className="tabular-nums mt-1 text-sm font-medium"
              style={{ color: 'var(--accent)' }}
            >
              {formatFullDateTime(slot.start_time, slot.end_time, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={t.booking.cancel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="first-name"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.booking.firstName}
              </label>
              <input
                id="first-name"
                type="text"
                autoComplete="given-name"
                required
                maxLength={80}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl px-3.5 text-[15px]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="last-name"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.booking.lastName}
              </label>
              <input
                id="last-name"
                type="text"
                autoComplete="family-name"
                required
                maxLength={80}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl px-3.5 text-[15px]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.booking.phone}
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={30}
              placeholder="06 1234 5678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="tabular-nums min-h-[44px] w-full rounded-xl px-3.5 text-[15px]"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            />
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.booking.phoneHint}
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="note"
                className="text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.booking.note}
              </label>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {t.booking.noteOptional}
              </span>
            </div>
            <textarea
              id="note"
              rows={2}
              maxLength={500}
              placeholder={t.booking.notePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full resize-none rounded-xl px-3.5 py-2.5 text-[15px]"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            />
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-xl px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--danger-soft)',
                color: 'var(--danger)',
              }}
            >
              {errorMsg}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[46px] rounded-full px-5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              {t.booking.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] rounded-full px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {submitting ? t.booking.bookingInProgress : t.booking.confirmBooking}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
