import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import styles from '../styles/Dropdown.module.css';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface DropdownProps<T extends string = string> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: DropdownOption<T>[];
  placeholder?: string;
  ariaLabel?: string;
  hasError?: boolean;
  disabled?: boolean;
  minWidth?: number | string;
  className?: string;
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={
        open ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron
      }
      aria-hidden="true"
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={styles.checkIcon}
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5L6.5 11.5L12.5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Dropdown<T extends string = string>({
  id,
  value,
  onChange,
  options,
  placeholder = 'Pilih opsi',
  ariaLabel,
  hasError = false,
  disabled = false,
  minWidth,
  className,
}: DropdownProps<T>) {
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  function findNextEnabledIndex(start: number, step: 1 | -1): number {
    if (options.length === 0) return -1;
    let index = start;
    for (let i = 0; i < options.length; i += 1) {
      index = (index + step + options.length) % options.length;
      if (!options[index].disabled) {
        return index;
      }
    }
    return -1;
  }

  function openMenu() {
    if (disabled) return;
    const initialIndex =
      selectedIndex >= 0 && !options[selectedIndex].disabled
        ? selectedIndex
        : findNextEnabledIndex(-1, 1);
    setHighlightedIndex(initialIndex);
    setOpen(true);
  }

  function selectOption(option: DropdownOption<T>) {
    if (option.disabled) return;
    onChange(option.value);
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setHighlightedIndex((prev) => findNextEnabledIndex(prev, 1));
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setHighlightedIndex((prev) =>
            findNextEnabledIndex(prev === -1 ? 0 : prev, -1),
          );
        }
        break;
      }
      case 'Home': {
        if (open) {
          event.preventDefault();
          setHighlightedIndex(findNextEnabledIndex(-1, 1));
        }
        break;
      }
      case 'End': {
        if (open) {
          event.preventDefault();
          setHighlightedIndex(findNextEnabledIndex(0, -1));
        }
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else if (
          highlightedIndex >= 0 &&
          options[highlightedIndex] &&
          !options[highlightedIndex].disabled
        ) {
          selectOption(options[highlightedIndex]);
        } else {
          setOpen(false);
        }
        break;
      }
      case 'Escape': {
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      }
      case 'Tab': {
        if (open) {
          setOpen(false);
        }
        break;
      }
      default:
        break;
    }
  }

  const rootStyle: CSSProperties | undefined = minWidth
    ? { minWidth }
    : undefined;

  const activeDescendantId =
    open && highlightedIndex >= 0
      ? `${listboxId}-opt-${highlightedIndex}`
      : undefined;

  return (
    <div
      ref={rootRef}
      className={className ? `${styles.root} ${className}` : styles.root}
      style={rootStyle}
    >
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendantId}
        aria-label={ariaLabel}
        aria-invalid={hasError || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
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
            selectedOption
              ? styles.valueText
              : `${styles.valueText} ${styles.placeholderText}`
          }
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel ?? placeholder}
          className={styles.menu}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            const optionClasses = [styles.option];

            if (option.disabled) {
              optionClasses.push(styles.optionDisabled);
            } else if (isSelected) {
              optionClasses.push(styles.optionSelected);
            } else if (isHighlighted) {
              optionClasses.push(styles.optionActive);
            }

            return (
              <li
                key={option.value}
                id={`${listboxId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled}
                className={optionClasses.join(' ')}
                onMouseEnter={() => {
                  if (!option.disabled) setHighlightedIndex(index);
                }}
                onMouseDown={(e) => {
                  // Prevent trigger blur before selection completes
                  e.preventDefault();
                }}
                onClick={() => selectOption(option)}
              >
                <span className={styles.optionLabel}>{option.label}</span>
                {isSelected && <CheckIcon />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
