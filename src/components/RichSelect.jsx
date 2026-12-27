import React, { useEffect, useRef, useState } from 'react';

export function RichSelect({ value, onChange, options, ariaLabel, title }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const active = options.find((o) => o.id === value) || options[0];

  return (
    <div ref={wrapRef} className="rich-select-wrap">
      <button
        type="button"
        className="mushaf-select rich-select-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={title || active?.tooltip || active?.label}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{active?.label}</span>
        <span className="rich-select-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <div className="rich-select-menu" role="listbox" aria-label={ariaLabel}>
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
