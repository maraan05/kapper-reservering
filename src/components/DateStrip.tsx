import { Lock } from 'lucide-react';
import { formatDateStripDay } from '../lib/dates';
import { useI18n } from '../lib/i18n';

export interface DateStripItem {
  dateKey: string;
  openCount: number;
  totalCount: number;
}

interface DateStripProps {
  items: DateStripItem[];
  selectedDate: string;
  onSelect: (dateKey: string) => void;
}

export function DateStrip({ items, selectedDate, onSelect }: DateStripProps) {
  const { lang, t } = useI18n();

  return (
    <div
      className="snap-strip -mx-4 flex gap-2.5 overflow-x-auto px-4 py-1 scroll-pl-4 scroll-pr-4 sm:mx-0 sm:px-0 sm:scroll-pl-0 sm:scroll-pr-0"
      role="tablist"
      aria-label={lang === 'nl' ? 'Beschikbare dagen' : 'Available dates'}
    >
      {items.map((item) => {
        const { weekday, dayNumber, month } = formatDateStripDay(item.dateKey, lang);
        const hasOpen = item.openCount > 0;
        const isSelected = item.dateKey === selectedDate;
        const isActiveOpen = isSelected && hasOpen;
        const isSelectedBooked = isSelected && !hasOpen;

        return (
          <button
            key={item.dateKey}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelect(item.dateKey)}
            className={`group flex min-h-[92px] w-[82px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl px-1.5 py-2.5 transition-all ${
              hasOpen ? '' : isSelectedBooked ? 'opacity-90' : 'opacity-60 hover:opacity-80'
            }`}
            style={{
              backgroundColor: isActiveOpen
                ? 'var(--accent)'
                : hasOpen
                  ? 'var(--bg)'
                  : 'var(--bg-secondary)',
              color: isActiveOpen
                ? '#ffffff'
                : hasOpen
                  ? 'var(--text-primary)'
                  : 'var(--text-secondary)',
              border: isActiveOpen
                ? '1px solid var(--accent)'
                : hasOpen
                  ? '1px solid var(--border-strong)'
                  : isSelectedBooked
                    ? '1px solid var(--text-secondary)'
                    : '1px solid var(--border)',
              boxShadow: isSelectedBooked ? '0 0 0 1px var(--text-secondary)' : undefined,
            }}
          >
            <span
              className="text-[11px] font-medium"
              style={{
                color: isActiveOpen ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)',
              }}
            >
              {weekday}
            </span>
            <span
              className={`tabular-nums mt-0.5 text-xl leading-tight transition-colors ${
                hasOpen ? 'font-semibold' : 'font-medium line-through'
              } ${hasOpen && !isActiveOpen ? 'group-hover:text-[var(--accent)]' : ''}`}
            >
              {dayNumber}
            </span>
            <span
              className="text-[11px]"
              style={{
                color: isActiveOpen ? 'rgba(255,255,255,0.82)' : 'var(--text-secondary)',
              }}
            >
              {month}
            </span>
            <span className="mt-1.5 flex h-[18px] items-center justify-center">
              {hasOpen ? (
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: isActiveOpen ? '#ffffff' : 'var(--accent)',
                  }}
                  aria-hidden="true"
                />
              ) : (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none"
                  style={{
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span>{t.booking.booked}</span>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
