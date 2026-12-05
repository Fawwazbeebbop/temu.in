import { useEffect, useId, useMemo, useRef, useState } from 'react';
import styles from '../styles/DatePicker.module.css';

export interface DatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD or ''
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  hasError?: boolean;
  disabled?: boolean;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.slice(0, 10));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function formatDisplayDate(value: string): string | null {
  const parsed = parseIsoDate(value);
  if (!parsed) return null;
  return `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year}`;
}

function CalendarIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      className={open ? `${styles.icon} ${styles.iconOpen}` : styles.icon}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="4.5"
        width="14"
        height="12.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M3 8.5H17"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M6.5 2.5V5.5M13.5 2.5V5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={direction === 'left' ? 'M10 3.5L5.5 8L10 12.5' : 'M6 3.5L10.5 8L6 12.5'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface CalendarCell {
  iso: string;
  day: number;
  isCurrentMonth: boolean;
  label: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'dd/mm/yyyy',
  ariaLabel = 'Pilih tanggal',
  hasError = false,
  disabled = false,
}: DatePickerProps) {
  const dialogId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const now = new Date();
  const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

  const parsedValue = parseIsoDate(value);
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'days' | 'months'>('days');
  const [viewYear, setViewYear] = useState<number>(
    parsedValue?.year ?? now.getFullYear(),
  );
  const [viewMonth, setViewMonth] = useState<number>(
    parsedValue?.month ?? now.getMonth(),
  );

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function toggleOpen() {
    if (disabled) return;
    if (!open) {
      const target = parseIsoDate(value);
      setViewYear(target?.year ?? now.getFullYear());
      setViewMonth(target?.month ?? now.getMonth());
      setViewMode('days');
    }
    setOpen((prev) => !prev);
  }

  function handlePrev() {
    if (viewMode === 'months') {
      setViewYear((y) => y - 1);
      return;
    }
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNext() {
    if (viewMode === 'months') {
      setViewYear((y) => y + 1);
      return;
    }
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const cells = useMemo<CalendarCell[]>(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthYear = viewMonth === 0 ? viewYear - 1 : viewYear;
    const prevMonthIndex = viewMonth === 0 ? 11 : viewMonth - 1;
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
    const nextMonthYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    const nextMonthIndex = viewMonth === 11 ? 0 : viewMonth + 1;

    const list: CalendarCell[] = [];

    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      const day = daysInPrevMonth - i;
      list.push({
        iso: toIsoDate(prevMonthYear, prevMonthIndex, day),
        day,
        isCurrentMonth: false,
        label: `${day} ${MONTH_NAMES[prevMonthIndex]} ${prevMonthYear}`,
      });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      list.push({
        iso: toIsoDate(viewYear, viewMonth, day),
        day,
        isCurrentMonth: true,
        label: `${day} ${MONTH_NAMES[viewMonth]} ${viewYear}`,
      });
    }

    const remaining = 42 - list.length;
    for (let day = 1; day <= remaining; day += 1) {
      list.push({
        iso: toIsoDate(nextMonthYear, nextMonthIndex, day),
        day,
        isCurrentMonth: false,
        label: `${day} ${MONTH_NAMES[nextMonthIndex]} ${nextMonthYear}`,
      });
    }

    return list;
  }, [viewYear, viewMonth]);

  const displayText = formatDisplayDate(value);

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={ariaLabel}
        aria-invalid={hasError || undefined}
        disabled={disabled}
        onClick={toggleOpen}
        className={[
          styles.trigger,
          open ? styles.triggerOpen : '',
          hasError ? styles.triggerError : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span
          className={
            displayText
              ? styles.valueText
              : `${styles.valueText} ${styles.placeholderText}`
          }
        >
          {displayText ?? placeholder}
        </span>
        <CalendarIcon open={open} />
      </button>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-label="Kalender pemilih tanggal"
          className={styles.popover}
        >
          <div className={styles.header}>
            <button
              type="button"
              onClick={() =>
                setViewMode((mode) => (mode === 'days' ? 'months' : 'days'))
              }
              className={styles.periodButton}
              aria-label={
                viewMode === 'days'
                  ? 'Pilih bulan dan tahun'
                  : 'Kembali ke tampilan tanggal'
              }
            >
              <span>
                {viewMode === 'days'
                  ? `${MONTH_NAMES[viewMonth]} ${viewYear}`
                  : viewYear}
              </span>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M4 6L8 10L12 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className={styles.navButtons}>
              <button
                type="button"
                onClick={handlePrev}
                className={styles.navButton}
                aria-label={
                  viewMode === 'days' ? 'Bulan sebelumnya' : 'Tahun sebelumnya'
                }
              >
                <ArrowIcon direction="left" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className={styles.navButton}
                aria-label={
                  viewMode === 'days' ? 'Bulan berikutnya' : 'Tahun berikutnya'
                }
              >
                <ArrowIcon direction="right" />
              </button>
            </div>
          </div>

          {viewMode === 'months' ? (
            <div className={styles.monthsGrid}>
              {MONTH_SHORT_NAMES.map((label, monthIdx) => {
                const isSelectedMonth = monthIdx === viewMonth;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setViewMonth(monthIdx);
                      setViewMode('days');
                    }}
                    className={
                      isSelectedMonth
                        ? `${styles.monthCell} ${styles.monthSelected}`
                        : styles.monthCell
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className={styles.weekdays} aria-hidden="true">
                {WEEKDAYS.map((day) => (
                  <span key={day} className={styles.weekday}>
                    {day}
                  </span>
                ))}
              </div>

              <div className={styles.daysGrid}>
                {cells.map((cell) => {
                  const isSelected = cell.iso === value.slice(0, 10);
                  const isToday = cell.iso === todayIso;
                  const cellClasses = [styles.dayCell];

                  if (!cell.isCurrentMonth) cellClasses.push(styles.dayOutside);
                  if (isToday) cellClasses.push(styles.dayToday);
                  if (isSelected) cellClasses.push(styles.daySelected);

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      aria-label={cell.label}
                      aria-pressed={isSelected}
                      onClick={() => {
                        onChange(cell.iso);
                        setOpen(false);
                      }}
                      className={cellClasses.join(' ')}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className={styles.footer}>
            <button
              type="button"
              disabled={!value}
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className={`${styles.footerAction} ${styles.clearAction}`}
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setOpen(false);
              }}
              className={`${styles.footerAction} ${styles.todayAction}`}
            >
              Hari ini
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
