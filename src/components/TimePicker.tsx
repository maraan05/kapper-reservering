import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatMinutesToHHMM, parseHHMM } from '../lib/dates';

interface TimePickerProps {
  value: string;
  onChange: (hhmm: string) => void;
  minTime?: string;
  ariaLabel: string;
  surface?: 'primary' | 'secondary';
}

function parseFlexibleTimeInput(raw: string): string | null {
  const cleaned = raw.trim().replace(/[.,]/g, ':');
  if (!cleaned) return null;

  // Accept "19:30" or "9:05"
  if (cleaned.includes(':')) {
    const [hStr, mStr] = cleaned.split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (
      !Number.isInteger(h) ||
      !Number.isInteger(m) ||
      h < 0 ||
      h > 23 ||
      m < 0 ||
      m > 59
    ) {
      return null;
    }
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  // Accept digits only: "9" -> 09:00, "19" -> 19:00, "930" -> 09:30, "1930" -> 19:30
  if (/^\d{1,4}$/.test(cleaned)) {
    let h: number;
    let m: number;
    if (cleaned.length <= 2) {
      h = Number(cleaned);
      m = 0;
    } else if (cleaned.length === 3) {
      h = Number(cleaned.slice(0, 1));
      m = Number(cleaned.slice(1));
    } else {
      h = Number(cleaned.slice(0, 2));
      m = Number(cleaned.slice(2));
    }
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  return null;
}

function formatDurationTag(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${h}u` : `${h}u${rem}`;
}

export function TimePicker({
  value,
  onChange,
  minTime,
  ariaLabel,
  surface = 'secondary',
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [draft, setDraft] = useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const minMinutes = useMemo(
    () => (minTime ? parseHHMM(minTime) : null),
    [minTime]
  );

  const options = useMemo(() => {
    const mins = new Set<number>();
    if (minMinutes !== null) {
      const maxEnd = Math.min(minMinutes + 240, 23 * 60 + 55);
      // Offer clean 15-min increments starting after minMinutes
      const firstQuarter = Math.floor(minMinutes / 15) * 15 + 15;
      for (let m = firstQuarter; m <= maxEnd; m += 15) {
        mins.add(m);
      }
      // Also include exact +30/+45/+60 offsets if minTime is non-quarter (e.g. 12:50)
      if (minMinutes % 15 !== 0) {
        for (const offset of [15, 30, 45, 60, 75, 90, 120]) {
          if (minMinutes + offset <= maxEnd) {
            mins.add(minMinutes + offset);
          }
        }
      }
    } else {
      for (let m = 6 * 60; m <= 23 * 60 + 45; m += 15) {
        mins.add(m);
      }
    }

    const currentMin = parseHHMM(value);
    if (currentMin !== null && (minMinutes === null || currentMin > minMinutes)) {
      mins.add(currentMin);
    }

    return Array.from(mins)
      .sort((a, b) => a - b)
      .map((m) => ({
        minutes: m,
        hhmm: formatMinutesToHHMM(m),
        duration: minMinutes !== null ? m - minMinutes : null,
      }));
  }, [minMinutes, value]);

  function openMenu() {
    if (wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      setOpenUp(window.innerHeight - rect.bottom < 230);
    }
    setOpen(true);
  }

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  // Auto-scroll active/nearest option into view on open
  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>('[data-active="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'center' });
    }
  }, [open]);

  function commitDraft(text: string) {
    const parsed = parseFlexibleTimeInput(text);
    if (!parsed) {
      setDraft(value);
      return;
    }
    const parsedMin = parseHHMM(parsed);
    if (parsedMin === null) {
      setDraft(value);
      return;
    }
    if (minMinutes !== null && parsedMin <= minMinutes) {
      setDraft(value);
      return;
    }
    setDraft(parsed);
    if (parsed !== value) {
      onChange(parsed);
    }
  }

  function stepBy(deltaMinutes: number) {
    const current = parseHHMM(value) ?? 12 * 60;
    const lowerBound = minMinutes !== null ? minMinutes + 15 : 0;
    const upperBound = minMinutes !== null ? Math.min(minMinutes + 240, 23 * 60 + 55) : 23 * 60 + 45;
    const next = Math.min(Math.max(current + deltaMinutes, lowerBound), upperBound);
    const formatted = formatMinutesToHHMM(next);
    setDraft(formatted);
    onChange(formatted);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      commitDraft(draft);
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      stepBy(15);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      stepBy(-15);
    }
  }

  const bgVar = surface === 'primary' ? 'var(--bg)' : 'var(--bg-secondary)';

  return (
    <div ref={wrapperRef} className="relative flex-1 min-w-0">
      <div
        className="flex min-h-[44px] items-center rounded-xl transition-colors"
        style={{
          backgroundColor: bgVar,
          border: open ? '1px solid var(--accent)' : '1px solid var(--border)',
        }}
      >
        <input
          type="text"
          inputMode="numeric"
          aria-label={ariaLabel}
          value={draft}
          onFocus={openMenu}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commitDraft(draft)}
          onKeyDown={handleKeyDown}
          className="tabular-nums min-h-[42px] w-full min-w-0 bg-transparent pl-3 pr-1 text-sm font-medium outline-none"
          style={{ color: 'var(--text-primary)' }}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={ariaLabel}
          onMouseDown={(e) => {
            e.preventDefault();
            if (open) setOpen(false);
            else openMenu();
          }}
          className="inline-flex h-10 w-8 shrink-0 items-center justify-center pr-1"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && options.length > 0 ? (
        <div
          ref={listRef}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute left-0 right-0 z-50 max-h-52 overflow-y-auto rounded-2xl p-1 shadow-xl ${
            openUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
          style={{
            backgroundColor: 'var(--bg)',
            border: '1px solid var(--border-strong)',
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.hhmm === value;
            return (
              <button
                key={opt.hhmm}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-active={isSelected ? 'true' : undefined}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setDraft(opt.hhmm);
                  onChange(opt.hhmm);
                  setOpen(false);
                }}
                className="tabular-nums flex min-h-[38px] w-full items-center justify-between rounded-xl px-3 text-left text-sm transition-colors"
                style={{
                  backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                  color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                  fontWeight: isSelected ? 600 : 400,
                }}
              >
                <span>{opt.hhmm}</span>
                {opt.duration !== null ? (
                  <span
                    className="text-xs"
                    style={{
                      color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {formatDurationTag(opt.duration)}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
