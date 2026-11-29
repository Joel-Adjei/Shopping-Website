import { Check, ChevronDown, Plus, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { focusRing } from "../lib/ui";

export type SelectOption = {
  value: string;
  label: string;
  group?: string;
};

type CustomSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  emptyOptionLabel?: string;
  disabled?: boolean;
  ariaLabel?: string;
};

type DropdownCoords = {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
};

const EASE = [0.22, 0.61, 0.36, 1] as const;

function useDropdownPosition(
  open: boolean,
  anchorRef: React.RefObject<HTMLElement | null>,
  estimatedHeight = 280,
) {
  const [coords, setCoords] = useState<DropdownCoords | null>(null);

  const updateCoords = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    setCoords({
      left: rect.left,
      width: rect.width,
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      openUpward,
    });
  }, [anchorRef, estimatedHeight]);

  useEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }
    updateCoords();
    window.addEventListener("scroll", updateCoords, true);
    window.addEventListener("resize", updateCoords);
    return () => {
      window.removeEventListener("scroll", updateCoords, true);
      window.removeEventListener("resize", updateCoords);
    };
  }, [open, updateCoords]);

  return coords;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  emptyOptionLabel,
  disabled = false,
  ariaLabel,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const reduceMotion = useReducedMotion();
  const coords = useDropdownPosition(open, rootRef, 260);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inAnchor = rootRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inAnchor && !inMenu) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => setOpen((curr) => !curr)}
        className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-sm border px-3.5 py-2.5 text-left text-[15px] font-normal normal-case tracking-normal transition ${focusRing} ${
          open
            ? "border-gold-500 bg-cream-50 ring-4 ring-gold-500/10"
            : "border-navy-900/15 bg-cream-50/70 hover:border-navy-900/30"
        } disabled:cursor-not-allowed disabled:bg-cream-200 disabled:text-navy-900/50`}
      >
        <span className={selectedOption ? "truncate text-navy-900" : "truncate text-navy-900/45"}>
          {selectedOption
            ? selectedOption.label
            : emptyOptionLabel && value === ""
              ? emptyOptionLabel
              : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-navy-900/55 transition-transform duration-200 ${
            open ? "rotate-180 text-gold-600" : ""
          }`}
        />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.ul
                ref={menuRef}
                id={listboxId}
                role="listbox"
                style={{
                  position: "fixed",
                  left: coords.left,
                  width: coords.width,
                  top: coords.openUpward ? undefined : coords.top,
                  bottom: coords.openUpward ? window.innerHeight - coords.top : undefined,
                }}
                initial={reduceMotion ? false : { opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE }}
                className="z-50 max-h-64 list-none overflow-y-auto rounded-sm border border-navy-900/12 bg-cream-100 p-1.5 font-sans text-navy-900 shadow-[0_24px_54px_-16px_rgba(6,19,34,0.34)]"
              >
                {emptyOptionLabel && (
                  <li role="option" aria-selected={value === ""}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange("");
                        setOpen(false);
                      }}
                      className={`flex min-h-[40px] w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm transition-colors ${
                        value === ""
                          ? "bg-gold-100/75 font-semibold text-navy-900"
                          : "text-navy-900/70 hover:bg-cream-200/60 hover:text-navy-900"
                      }`}
                    >
                      <span>{emptyOptionLabel}</span>
                      {value === "" && <Check size={14} className="text-gold-700" />}
                    </button>
                  </li>
                )}

                {options.map((opt) => {
                  const selected = opt.value === value;
                  return (
                    <li key={opt.value} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(opt.value);
                          setOpen(false);
                        }}
                        className={`flex min-h-[40px] w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm transition-colors ${
                          selected
                            ? "bg-gold-100/75 font-semibold text-navy-900"
                            : "text-navy-900/80 hover:bg-cream-200/60 hover:text-navy-900"
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {selected && <Check size={14} className="shrink-0 text-gold-700" />}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

type CustomMultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  options: SelectOption[];
  placeholder?: string;
  allowCustom?: boolean;
  customPlaceholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
};

export function CustomMultiSelect({
  value,
  onChange,
  options,
  placeholder = "Select options…",
  allowCustom = false,
  customPlaceholder = "Filter or add custom option…",
  disabled = false,
  ariaLabel,
}: CustomMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const reduceMotion = useReducedMotion();
  const coords = useDropdownPosition(open, rootRef, 340);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inAnchor = rootRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inAnchor && !inMenu) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const hasValue = (candidate: string) =>
    value.some((item) => item.toLowerCase() === candidate.toLowerCase());

  const toggleValue = (candidate: string) => {
    if (hasValue(candidate)) {
      onChange(value.filter((item) => item.toLowerCase() !== candidate.toLowerCase()));
    } else {
      onChange([...value, candidate]);
    }
  };

  const addCustomValue = () => {
    const trimmed = query.trim().replace(/,/g, "").replace(/\s+/g, " ").slice(0, 24);
    if (!trimmed) return;
    if (!hasValue(trimmed)) {
      onChange([...value, trimmed]);
    }
    setQuery("");
  };

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.group && opt.group.toLowerCase().includes(q)),
    );
  }, [options, query]);

  const groupedOptions = useMemo(() => {
    const groups = new Map<string, SelectOption[]>();
    for (const opt of filteredOptions) {
      const groupName = opt.group ?? "Options";
      const current = groups.get(groupName) ?? [];
      current.push(opt);
      groups.set(groupName, current);
    }
    return Array.from(groups.entries());
  }, [filteredOptions]);

  const showAddCustomButton =
    allowCustom &&
    query.trim().length > 0 &&
    !options.some((opt) => opt.value.toLowerCase() === query.trim().toLowerCase()) &&
    !hasValue(query.trim());

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => {
          if (!disabled) setOpen((curr) => !curr);
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((curr) => !curr);
          }
        }}
        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-sm border px-3 py-2 text-left text-[15px] font-normal normal-case tracking-normal transition ${focusRing} ${
          open
            ? "border-gold-500 bg-cream-50 ring-4 ring-gold-500/10"
            : "border-navy-900/15 bg-cream-50/70 hover:border-navy-900/30"
        } ${disabled ? "cursor-not-allowed bg-cream-200 opacity-60" : ""}`}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {value.length > 0 ? (
            value.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-sm border border-navy-900/12 bg-navy-900 px-2.5 py-1 text-xs font-semibold text-cream-50"
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={`Remove ${item}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleValue(item);
                  }}
                  className="rounded-xs text-cream-200/75 transition-colors hover:text-gold-300"
                >
                  <X size={12} />
                </button>
              </span>
            ))
          ) : (
            <span className="px-0.5 text-[15px] text-navy-900/45">{placeholder}</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {value.length > 0 && (
            <button
              type="button"
              aria-label="Clear all selected options"
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="grid h-7 w-7 place-items-center rounded-full text-navy-900/45 transition-colors hover:bg-cream-200 hover:text-navy-900"
            >
              <X size={14} />
            </button>
          )}
          <ChevronDown
            size={16}
            className={`text-navy-900/55 transition-transform duration-200 ${
              open ? "rotate-180 text-gold-600" : ""
            }`}
          />
        </div>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.div
                ref={menuRef}
                id={listboxId}
                role="listbox"
                aria-multiselectable="true"
                style={{
                  position: "fixed",
                  left: coords.left,
                  width: coords.width,
                  top: coords.openUpward ? undefined : coords.top,
                  bottom: coords.openUpward ? window.innerHeight - coords.top : undefined,
                }}
                initial={reduceMotion ? false : { opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE }}
                className="z-50 rounded-sm border border-navy-900/12 bg-cream-100 p-3 font-sans text-navy-900 shadow-[0_26px_60px_-16px_rgba(6,19,34,0.38)]"
              >
                <div className="mb-3 flex items-center gap-2 border-b border-navy-900/10 pb-2.5">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && showAddCustomButton) {
                        e.preventDefault();
                        addCustomValue();
                      }
                    }}
                    placeholder={customPlaceholder}
                    aria-label={customPlaceholder}
                    className="min-w-0 flex-1 rounded-sm border border-navy-900/12 bg-cream-50 px-3 py-2 text-sm text-navy-900 outline-none placeholder:text-navy-900/45 focus:border-gold-500"
                  />
                  {showAddCustomButton && (
                    <button
                      type="button"
                      onClick={addCustomValue}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-sm bg-navy-900 px-3 py-1.5 text-xs font-semibold text-cream-50 transition-colors hover:bg-forest-700"
                    >
                      <Plus size={13} /> Add
                    </button>
                  )}
                </div>

                <div className="max-h-60 space-y-3.5 overflow-y-auto pr-1">
                  {groupedOptions.length > 0 ? (
                    groupedOptions.map(([groupName, groupItems]) => (
                      <div key={groupName}>
                        <span className="mb-2 block px-0.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-navy-900/50">
                          {groupName}
                        </span>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                          {groupItems.map((opt) => {
                            const checked = hasValue(opt.value);
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                role="option"
                                aria-selected={checked}
                                onClick={() => toggleValue(opt.value)}
                                className={`flex min-h-[38px] items-center justify-between gap-2 rounded-sm border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                                  checked
                                    ? "border-forest-700 bg-forest-700/10 font-semibold text-forest-800"
                                    : "border-navy-900/12 bg-cream-50/75 text-navy-900/80 hover:border-gold-500/50 hover:text-navy-900"
                                }`}
                              >
                                <span className="truncate">{opt.label}</span>
                                <span
                                  aria-hidden="true"
                                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border ${
                                    checked
                                      ? "border-forest-700 bg-forest-700 text-cream-50"
                                      : "border-navy-900/25 bg-white"
                                  }`}
                                >
                                  {checked && <Check size={11} strokeWidth={2.5} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-center text-xs text-navy-900/55">
                      No preset sizes match “{query}”.
                      {allowCustom && " Press Add to include it."}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-navy-900/10 pt-2.5 text-xs">
                  <span className="tabular-nums text-navy-900/60">{value.length} selected</span>
                  <div className="flex items-center gap-3">
                    {value.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onChange([])}
                        className="font-medium text-navy-900/65 hover:text-red-900"
                      >
                        Clear all
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="rounded-sm bg-navy-900 px-3.5 py-1.5 font-semibold text-cream-50 transition-colors hover:bg-forest-700"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
