import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { NewTimeslotInput } from '../types/booking';
import { addTimeslots } from '../lib/api';
import {
  addDaysToDateKey,
  buildIsoFromDateAndTime,
  formatMinutesToHHMM,
  generateRangeSlots,
  getTodayDateInput,
  hasClientSideOverlap,
  parseHHMM,
  type TimeRow,
} from '../lib/dates';
import { useI18n } from '../lib/i18n';

interface AddTimeslotsSheetProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const DURATION_PRESETS = [30, 45, 60, 90];
const BREAK_PRESETS = [0, 5, 10, 15];

export function AddTimeslotsSheet({ open, onClose, onSaved }: AddTimeslotsSheetProps) {
  const { t } = useI18n();
  const [dates, setDates] = useState<string[]>(() => [addDaysToDateKey(getTodayDateInput(), 1)]);
  const [rows, setRows] = useState<TimeRow[]>([
    { id: 'row-1', start: '19:00', end: '20:00' },
    { id: 'row-2', start: '20:00', end: '20:45' },
  ]);

  const [showQuickFill, setShowQuickFill] = useState(false);
  const [rangeFrom, setRangeFrom] = useState('12:00');
  const [rangeTo, setRangeTo] = useState('17:00');
  const [durationMin, setDurationMin] = useState(45);
  const [breakMin, setBreakMin] = useState(0);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const uniqueDates = Array.from(new Set(dates.filter(Boolean)));
  const totalSlots = uniqueDates.length * rows.length;

  function handleAddDate() {
    const last = dates[dates.length - 1] || getTodayDateInput();
    setDates((prev) => [...prev, addDaysToDateKey(last, 1)]);
  }

  function handleUpdateDate(index: number, value: string) {
    setDates((prev) => prev.map((d, i) => (i === index ? value : d)));
  }

  function handleRemoveDate(index: number) {
    setDates((prev) => prev.filter((_, i) => i !== index));
  }

  function handleAddRow() {
    const last = rows[rows.length - 1];
    let nextStart = '19:00';
    let nextEnd = '19:45';
    if (last) {
      const prevEnd = parseHHMM(last.end);
      if (prevEnd !== null && prevEnd + 45 <= 23 * 60 + 59) {
        nextStart = formatMinutesToHHMM(prevEnd);
        nextEnd = formatMinutesToHHMM(prevEnd + 45);
      }
    }
    setRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}-${prev.length}`, start: nextStart, end: nextEnd },
    ]);
  }

  function handleUpdateRow(id: string, field: 'start' | 'end', value: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }

  function handleRemoveRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  function handleApplyQuickFill() {
    const generated = generateRangeSlots(rangeFrom, rangeTo, durationMin, breakMin);
    if (generated.length === 0) {
      setErrorMsg(t.admin.errInvalidRange);
      return;
    }
    setErrorMsg(null);
    setRows(generated);
    setShowQuickFill(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (uniqueDates.length === 0) {
      setErrorMsg(t.admin.errNoDates);
      return;
    }
    if (rows.length === 0) {
      setErrorMsg(t.admin.errNoSlots);
      return;
    }

    for (const row of rows) {
      const s = parseHHMM(row.start);
      const en = parseHHMM(row.end);
      if (s === null || en === null || en <= s || en - s > 240) {
        setErrorMsg(t.admin.errInvalidRange);
        return;
      }
    }

    if (hasClientSideOverlap(rows)) {
      setErrorMsg(t.admin.errOverlapInForm);
      return;
    }

    const payload: NewTimeslotInput[] = [];
    for (const dateKey of uniqueDates) {
      for (const row of rows) {
        payload.push({
          start_time: buildIsoFromDateAndTime(dateKey, row.start),
          end_time: buildIsoFromDateAndTime(dateKey, row.end),
        });
      }
    }

    setSaving(true);
    try {
      await addTimeslots(payload);
      onSaved();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('OVERLAP_ERROR')) {
        setErrorMsg(t.admin.errOverlapInDb);
      } else {
        setErrorMsg(t.booking.errGeneric);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-slots-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        className="animate-sheet-up max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl"
        style={{
          backgroundColor: 'var(--bg)',
          border: '1px solid var(--border-strong)',
        }}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2
            id="add-slots-title"
            className="text-xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.admin.addSheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label={t.booking.cancel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Multi-date selector */}
          <div>
            <label
              className="mb-2 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.admin.datesLabel}
            </label>
            <div className="space-y-2">
              {dates.map((dateVal, index) => (
                <div key={`${index}-${dateVal}`} className="flex items-center gap-2">
                  <input
                    type="date"
                    required
                    value={dateVal}
                    onChange={(e) => handleUpdateDate(index, e.target.value)}
                    className="tabular-nums min-h-[44px] flex-1 rounded-xl px-3.5 text-sm"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                  />
                  {dates.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveDate(index)}
                      aria-label={t.admin.deleteSlot}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddDate}
              className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.admin.addAnotherDate}</span>
            </button>
          </div>

          {/* Section 2: Optional Quick-fill range generator */}
          <div
            className="rounded-2xl p-4"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            <button
              type="button"
              onClick={() => setShowQuickFill((v) => !v)}
              className="flex w-full items-center justify-between text-left text-sm font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <span>{t.admin.quickFillTitle}</span>
              </span>
              <span className="text-xs" style={{ color: 'var(--accent)' }}>
                {showQuickFill ? '−' : '+'}
              </span>
            </button>

            {showQuickFill ? (
              <div className="mt-4 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      className="mb-1 block text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.admin.quickFillFrom}
                    </label>
                    <input
                      type="time"
                      value={rangeFrom}
                      onChange={(e) => setRangeFrom(e.target.value)}
                      className="tabular-nums min-h-[42px] w-full rounded-xl px-3 text-sm"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-1 block text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.admin.quickFillTo}
                    </label>
                    <input
                      type="time"
                      value={rangeTo}
                      onChange={(e) => setRangeTo(e.target.value)}
                      className="tabular-nums min-h-[42px] w-full rounded-xl px-3 text-sm"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <span
                    className="mb-1.5 block text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.admin.quickFillDuration}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDurationMin(mins)}
                        className="tabular-nums min-h-[36px] rounded-full px-3 text-xs font-medium transition-colors"
                        style={{
                          backgroundColor:
                            durationMin === mins ? 'var(--accent)' : 'var(--bg)',
                          color: durationMin === mins ? '#ffffff' : 'var(--text-primary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span
                    className="mb-1.5 block text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.admin.quickFillBreak}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {BREAK_PRESETS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setBreakMin(mins)}
                        className="tabular-nums min-h-[36px] rounded-full px-3 text-xs font-medium transition-colors"
                        style={{
                          backgroundColor: breakMin === mins ? 'var(--accent)' : 'var(--bg)',
                          color: breakMin === mins ? '#ffffff' : 'var(--text-primary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyQuickFill}
                  className="min-h-[40px] w-full rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {t.admin.quickFillApply}
                </button>
              </div>
            ) : null}
          </div>

          {/* Section 3: Editable Start-End rows */}
          <div>
            <label
              className="mb-2 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.admin.slotsLabel}
            </label>
            <div className="space-y-2.5">
              {rows.map((row) => {
                const s = parseHHMM(row.start);
                const en = parseHHMM(row.end);
                const diff = s !== null && en !== null && en > s ? en - s : null;
                return (
                  <div key={row.id} className="flex items-center gap-2">
                    <input
                      type="time"
                      required
                      aria-label={t.admin.startLabel}
                      value={row.start}
                      onChange={(e) => handleUpdateRow(row.id, 'start', e.target.value)}
                      className="tabular-nums min-h-[44px] flex-1 rounded-xl px-3 text-sm"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                      }}
                    />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      –
                    </span>
                    <input
                      type="time"
                      required
                      aria-label={t.admin.endLabel}
                      value={row.end}
                      onChange={(e) => handleUpdateRow(row.id, 'end', e.target.value)}
                      className="tabular-nums min-h-[44px] flex-1 rounded-xl px-3 text-sm"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                      }}
                    />
                    <span
                      className="tabular-nums hidden w-12 text-right text-xs sm:inline"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {diff ? `${diff}m` : ''}
                    </span>
                    {rows.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(row.id)}
                        aria-label={t.admin.deleteSlot}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: 'var(--bg-secondary)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleAddRow}
              className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.admin.addAnotherSlot}</span>
            </button>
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
              disabled={saving}
              className="min-h-[46px] rounded-full px-5 text-sm font-medium"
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
              disabled={saving || totalSlots === 0}
              className="min-h-[46px] rounded-full px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {saving ? t.admin.saving : t.admin.saveSlots(totalSlots)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
