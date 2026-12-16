import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  addDaysToDateKey,
  formatDateStripDay,
  getTodayDateInput,
} from '../lib/dates';
import { useI18n } from '../lib/i18n';

interface MultiDateCalendarProps {
  selectedDates: string[];
  onChange: (dates: string[]) => void;
  existingDateKeys?: ReadonlySet<string>;
}

const WEEKDAYS_NL = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];
const WEEKDAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getDateRange(startKey: string, endKey: string, minKey: string): string[] {
  const [a, b] = startKey <= endKey ? [startKey, endKey] : [endKey, startKey];
  const result: string[] = [];
  let cursor = a;
  let guard = 0;
  while (cursor <= b && guard < 90) {
    if (cursor >= minKey) {
      result.push(cursor);
    }
    cursor = addDaysToDateKey(cursor, 1);
    guard += 1;
  }
  return result;
}

export function MultiDateCalendar({
  selectedDates,
  onChange,
  existingDateKeys,
}: MultiDateCalendarProps) {
  const { lang, t } = useI18n();
  const todayKey = getTodayDateInput();
  const tomorrowKey = addDaysToDateKey(todayKey, 1);
  const [todayYear, todayMonth] = todayKey.split('-').map(Number);

  const [viewYear, setViewYear] = useState<number>(todayYear);
  const [viewMonth, setViewMonth] = useState<number>(todayMonth - 1); // 0-indexed
  const lastClickedRef = useRef<string | null>(selectedDates[0] ?? null);

  const selectedSet = useMemo(() => new Set(selectedDates), [selectedDates]);
  const sortedSelected = useMemo(
    () => Array.from(selectedSet).sort(),
    [selectedSet]
  );

  const isCurrentMonth = viewYear === todayYear && viewMonth === todayMonth - 1;
  const weekdays = lang === 'nl' ? WEEKDAYS_NL : WEEKDAYS_EN;

  const monthHeading = useMemo(() => {
    const label = new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1));
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [viewYear, viewMonth, lang]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    // Monday-first offset: Sun (0) -> 6, Mon (1) -> 0, ...
    const leadingEmpty = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{ key: string; day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < leadingEmpty; i++) {
      cells.push({ key: `empty-${i}`, day: null, dateKey: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = toDateKey(viewYear, viewMonth, day);
      cells.push({ key: dateKey, day, dateKey });
    }
    return cells;
  }, [viewYear, viewMonth]);

  function handlePrevMonth() {
    if (isCurrentMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleDayClick(dateKey: string, e: MouseEvent<HTMLButtonElement>) {
    if (dateKey < todayKey) return;

    if (e.shiftKey && lastClickedRef.current) {
      const range = getDateRange(lastClickedRef.current, dateKey, todayKey);
      const merged = new Set(selectedDates);
      for (const d of range) merged.add(d);
      onChange(Array.from(merged).sort());
      lastClickedRef.current = dateKey;
      return;
    }

    const next = new Set(selectedDates);
    if (next.has(dateKey)) {
      next.delete(dateKey);
    } else {
      next.add(dateKey);
    }
    onChange(Array.from(next).sort());
    lastClickedRef.current = dateKey;
  }

  function toggleQuickDate(dateKey: string) {
    const next = new Set(selectedDates);
    if (next.has(dateKey)) {
      next.delete(dateKey);
    } else {
      next.add(dateKey);
    }
    onChange(Array.from(next).sort());
    lastClickedRef.current = dateKey;
  }

  function removeDate(dateKey: string) {
    onChange(selectedDates.filter((d) => d !== dateKey));
  }

  const hasAnyExisting = existingDateKeys && existingDateKeys.size > 0;

  return (
    <div
      className="rounded-2xl p-3.5"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
      }}
    >
      {/* Month navigation & quick shortcuts */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className="tabular-nums pl-1 text-sm font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {monthHeading}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={isCurrentMonth}
            aria-label={t.admin.prevMonth}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-30"
            style={{
              backgroundColor: 'var(--bg)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label={t.admin.nextMonth}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors"
            style={{
              backgroundColor: 'var(--bg)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="mb-1 grid grid-cols-7 gap-1 text-center">
        {weekdays.map((day) => (
          <div
            key={day}
            className="py-1 text-[11px] font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar days */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell) => {
          if (!cell.dateKey || cell.day === null) {
            return <div key={cell.key} className="h-10" aria-hidden="true" />;
          }

          const isPast = cell.dateKey < todayKey;
          const isToday = cell.dateKey === todayKey;
          const isSelected = selectedSet.has(cell.dateKey);
          const hasExisting = existingDateKeys?.has(cell.dateKey) ?? false;

          return (
            <button
              key={cell.key}
              type="button"
              disabled={isPast}
              aria-pressed={isSelected}
              onClick={(e) => handleDayClick(cell.dateKey!, e)}
              className="tabular-nums relative flex h-10 flex-col items-center justify-center rounded-xl text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-30"
              style={{
                backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                color: isSelected ? '#ffffff' : 'var(--text-primary)',
                border:
                  isToday && !isSelected
                    ? '1px solid var(--accent)'
                    : '1px solid transparent',
              }}
            >
              <span className="leading-none">{cell.day}</span>
              {hasExisting ? (
                <span
                  className="mt-1 h-1 w-1 rounded-full"
                  style={{
                    backgroundColor: isSelected ? '#ffffff' : 'var(--accent)',
                  }}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Quick shortcuts + legend */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleQuickDate(todayKey)}
            className="min-h-[32px] rounded-full px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: selectedSet.has(todayKey)
                ? 'var(--accent-soft)'
                : 'var(--bg)',
              color: selectedSet.has(todayKey)
                ? 'var(--accent)'
                : 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            {t.admin.todayShortcut}
          </button>
          <button
            type="button"
            onClick={() => toggleQuickDate(tomorrowKey)}
            className="min-h-[32px] rounded-full px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: selectedSet.has(tomorrowKey)
                ? 'var(--accent-soft)'
                : 'var(--bg)',
              color: selectedSet.has(tomorrowKey)
                ? 'var(--accent)'
                : 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            {t.admin.tomorrowShortcut}
          </button>
          {sortedSelected.length > 1 ? (
            <button
              type="button"
              onClick={() => onChange([])}
              className="min-h-[32px] rounded-full px-3 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.admin.clearDates}
            </button>
          ) : null}
        </div>

        {hasAnyExisting ? (
          <span
            className="inline-flex items-center gap-1.5 text-[11px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
              aria-hidden="true"
            />
            <span>{t.admin.existingSlotsHint}</span>
          </span>
        ) : null}
      </div>

      {/* Selected date pills */}
      {sortedSelected.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {sortedSelected.map((dateKey) => {
            const { weekday, dayNumber, month } = formatDateStripDay(dateKey, lang);
            return (
              <span
                key={dateKey}
                className="tabular-nums inline-flex items-center gap-1 rounded-full py-1 pr-1.5 pl-2.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                }}
              >
                <span>
                  {weekday} {dayNumber} {month}
                </span>
                <button
                  type="button"
                  onClick={() => removeDate(dateKey)}
                  aria-label={`${t.admin.deleteSlot} ${dateKey}`}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full transition-colors hover:opacity-70"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
