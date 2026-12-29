import React, { useEffect, useRef, useState } from 'react';

export function RichSelect({ value, onChange, options, ariaLabel, title }) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
        return;
      }
      if (e.key === 'Tab') {
        setOpen(false);
        return;
      }
      if (!listRef.current) return;
      const items = [...listRef.current.querySelectorAll('[role="option"]')];
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(idx + 1) % items.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[idx <= 0 ? items.length - 1 : idx - 1].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey, true);
    requestAnimationFrame(() => {
      const selected = listRef.current?.querySelector('[aria-selected="true"]');
      selected?.focus();
    });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey, true);
    };
  }, [open]);

  const active = options.find((o) => o.id === value) || options[0];

  return (
    <div ref={wrapRef} className="rich-select-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="mushaf-select rich-select-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={title || active?.tooltip || active?.label}
        onClick={() => {
          setOpen((o) => {
            const next = !o;
            if (next && wrapRef.current) {
              const rect = wrapRef.current.getBoundingClientRect();
              setOpenUpward(window.innerHeight - rect.bottom < 260 && rect.top > 260);
            }
            return next;
          });
        }}
      >
        <span>{active?.label}</span>
        <span className="rich-select-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <div
          ref={listRef}
          className={`rich-select-menu ${openUpward ? 'open-upward' : ''}`}
          role="listbox"
          aria-label={ariaLabel}
          onKeyDown={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.altKey) e.stopPropagation();
          }}
        >
          {options.map((opt) => {
            const selected = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={`rich-select-item ${selected ? 'active' : ''}`}
                title={opt.tooltip || opt.sub || opt.label}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                  requestAnimationFrame(() => triggerRef.current?.focus());
                }}
              >
                <span className="rich-select-item-label">{opt.label}</span>
                {opt.sub && <span className="rich-select-item-sub">{opt.sub}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
