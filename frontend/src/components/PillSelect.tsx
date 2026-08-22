import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface PillSelectOption {
  value: string;
  label: string;
  /** Second line under the label — what picking this option means. */
  hint?: string;
}

interface PillSelectProps {
  /** Accessible label (screen-reader only). */
  label: string;
  value: string;
  options: PillSelectOption[];
  onChange: (value: string) => void;
  /** Optional prefix shown on the trigger, e.g. "Ordenar". */
  triggerPrefix?: string;
  /**
   * Fixed trigger text. When set, the trigger stops mirroring the selected
   * option — used by the header, where the group name ("Jogos") must stay put
   * no matter which page is open.
   */
  triggerLabel?: string;
  /**
   * `light` is the catalog pill, `dark` the compact header skin, `field` a
   * bordered control sized to sit inside a table cell.
   */
  tone?: 'light' | 'dark' | 'field';
  disabled?: boolean;
}

/**
 * A pill-styled dropdown built as a custom listbox so the open menu matches the
 * app's design instead of the browser's native `<select>` popup. Closes on
 * outside click or Escape, and supports arrow-key navigation.
 */
export function PillSelect({
  label,
  value,
  options,
  onChange,
  triggerPrefix,
  triggerLabel,
  tone = 'light',
  disabled,
}: PillSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const dark = tone === 'dark';
  const field = tone === 'field';
  const matchedIndex = options.findIndex((option) => option.value === value);
  const selectedIndex = Math.max(0, matchedIndex);
  const selected = options[selectedIndex];
  // In the header the trigger keeps a fixed label, so a match is the only cue
  // that the current page lives inside this group.
  const hasMatch = matchedIndex !== -1;

  // Close when clicking anywhere outside the component.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const openMenu = () => {
    if (disabled) return;
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const commit = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open && (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (!open) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % options.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + options.length) % options.length);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      commit(activeIndex);
    }
  };

  const triggerClass = dark
    ? `flex items-center gap-1 text-[13.5px] font-semibold transition disabled:opacity-50 ${
        open || hasMatch ? 'text-[#00B8F5]' : 'text-white hover:text-[#00B8F5]'
      }`
    : field
      ? `flex w-full items-center justify-between gap-2 rounded-[10px] border bg-white px-3 py-2 text-[13px] font-bold text-neutral-900 transition focus:outline-none disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400 ${
          open ? 'border-[#0068F5] ring-[3px] ring-[#0068F5]/15' : 'border-neutral-200 hover:border-neutral-300'
        }`
      : 'flex w-full items-center justify-between gap-3 rounded-full border border-neutral-200 bg-white py-3 pr-4 pl-5 text-sm font-semibold text-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,.05)] transition hover:border-neutral-300 focus:border-[#0068F5] focus:ring-2 focus:ring-[#0068F5]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-56';

  const listClass = dark
    ? 'absolute left-0 z-30 mt-3 min-w-[11rem] origin-top animate-[dropIn_120ms_ease-out] rounded-2xl bg-neutral-800 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,.45)]'
    : field
      ? 'absolute left-0 z-30 mt-1.5 w-full min-w-[15rem] origin-top animate-[dropIn_120ms_ease-out] rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,.14)]'
      : 'absolute right-0 z-30 mt-2 max-h-72 w-full min-w-[13rem] origin-top animate-[dropIn_120ms_ease-out] overflow-auto rounded-2xl border border-neutral-100 bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,.14)]';

  return (
    <div ref={containerRef} className={dark || field ? 'relative' : 'relative shrink-0'} onKeyDown={onKeyDown}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={triggerClass}
      >
        <span className="truncate">
          {triggerLabel ?? (
            <>
              {triggerPrefix && <span className="text-neutral-400">{triggerPrefix}: </span>}
              {selected?.label}
            </>
          )}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={dark || field ? 2.4 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-200 ${
            dark ? 'h-3.5 w-3.5' : field ? 'h-3.5 w-3.5 text-neutral-500' : 'h-4 w-4 text-neutral-400'
          } ${
            open ? 'rotate-180' : ''
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul id={listId} role="listbox" aria-label={label} className={listClass}>
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => commit(index)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={
                    dark
                      ? `block w-full rounded-xl px-3.5 py-2.5 text-left text-[13.5px] font-semibold transition ${
                          isActive ? 'bg-white/10 text-white' : 'text-white/80'
                        } ${isSelected ? 'text-[#00B8F5]' : ''}`
                      : field
                        ? `flex w-full items-start justify-between gap-2 rounded-[10px] px-3 py-2.5 text-left transition ${
                            isActive ? 'bg-neutral-100' : ''
                          }`
                        : `flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                            isActive ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-600'
                          } ${isSelected ? 'text-[#0068F5]' : ''}`
                  }
                >
                  {field ? (
                    <span className="min-w-0">
                      <span
                        className={`block text-[13px] font-bold ${isSelected ? 'text-[#0068F5]' : 'text-neutral-900'}`}
                      >
                        {option.label}
                      </span>
                      {option.hint && <span className="mt-0.5 block text-[11px] text-neutral-400">{option.hint}</span>}
                    </span>
                  ) : (
                    <span className="truncate">{option.label}</span>
                  )}
                  {isSelected && !dark && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0 text-[#0068F5]">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
