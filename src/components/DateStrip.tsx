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
  const { lang } = useI18n();

  return (
    <div
      className="snap-strip -mx-4 flex gap-2.5 overflow-x-auto px-4 py-1 scroll-pl-4 scroll-pr-4 sm:mx-0 sm:px-0 sm:scroll-pl-0 sm:scroll-pr-0"
      role="tablist"
      aria-label={lang === 'nl' ? 'Beschikbare dagen' : 'Available dates'}
    >
      {items.map((item) => {
        const { weekday, dayNumber, month } = formatDateStripDay(item.dateKey, lang);
        const isSelected = item.dateKey === selectedDate;
        const hasOpen = item.openCount > 0;

        return (
          <button
            key={item.dateKey}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelect(item.dateKey)}
            className="flex min-h-[78px] w-[68px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl px-2 py-2.5 transition-colors"
            style={{
              backgroundColor: isSelected ? 'var(--accent)' : 'var(--bg-secondary)',
              color: isSelected ? '#ffffff' : 'var(--text-primary)',
              border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
            }}
          >
            <span
              className="text-[11px] font-medium"
              style={{
                color: isSelected ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)',
              }}
            >
              {weekday}
            </span>
            <span className="tabular-nums mt-0.5 text-xl font-semibold leading-tight">
              {dayNumber}
            </span>
            <span
              className="text-[11px]"
              style={{
                color: isSelected ? 'rgba(255,255,255,0.82)' : 'var(--text-secondary)',
              }}
            >
              {month}
            </span>
            <span
              className="mt-1.5 h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: isSelected
                  ? hasOpen
                    ? '#ffffff'
                    : 'rgba(255,255,255,0.45)'
                  : hasOpen
                    ? 'var(--accent)'
                    : 'var(--border-strong)',
              }}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
