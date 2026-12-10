import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FaChevronDown } from 'react-icons/fa';

export interface CountryCode {
  code: string;
  dial: string;
  flag: string;
  name: string;
}

const COUNTRY_CODES: CountryCode[] = [
  { code: 'IN', dial: '+91',  flag: '🇮🇳', name: 'India' },
  { code: 'US', dial: '+1',   flag: '🇺🇸', name: 'United States' },
  { code: 'GB', dial: '+44',  flag: '🇬🇧', name: 'United Kingdom' },
  { code: 'AE', dial: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: 'CA', dial: '+1',   flag: '🇨🇦', name: 'Canada' },
  { code: 'AU', dial: '+61',  flag: '🇦🇺', name: 'Australia' },
  { code: 'SG', dial: '+65',  flag: '🇸🇬', name: 'Singapore' },
  { code: 'DE', dial: '+49',  flag: '🇩🇪', name: 'Germany' },
  { code: 'SA', dial: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: 'QA', dial: '+974', flag: '🇶🇦', name: 'Qatar' },
  { code: 'KW', dial: '+965', flag: '🇰🇼', name: 'Kuwait' },
  { code: 'OM', dial: '+968', flag: '🇴🇲', name: 'Oman' },
  { code: 'NP', dial: '+977', flag: '🇳🇵', name: 'Nepal' },
  { code: 'BD', dial: '+880', flag: '🇧🇩', name: 'Bangladesh' },
  { code: 'MY', dial: '+60',  flag: '🇲🇾', name: 'Malaysia' },
];

interface CountryCodeSelectProps {
  value: string;
  onChange: (dial: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  id?: string;
}

export const CountryCodeSelect: React.FC<CountryCodeSelectProps> = ({
  value,
  onChange,
  disabled = false,
  hasError = false,
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = COUNTRY_CODES.find(c => c.dial === value) || COUNTRY_CODES[0];

  const filtered = search
    ? COUNTRY_CODES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.dial.includes(search) ||
        c.code.toLowerCase().includes(search.toLowerCase())
      )
    : COUNTRY_CODES;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      setHighlightIdx(0);
      setTimeout(() => searchRef.current?.focus(), 0);
    } else {
      setSearch('');
      setHighlightIdx(-1);
    }
  }, [open]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [search]);

  useEffect(() => {
    if (highlightIdx >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll<HTMLElement>('[data-cc-item]');
      items[highlightIdx]?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightIdx]);

  const selectItem = useCallback((idx: number) => {
    if (idx >= 0 && idx < filtered.length) {
      onChange(filtered[idx].dial);
      setOpen(false);
    }
  }, [filtered, onChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightIdx(i => Math.min(i + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightIdx(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        selectItem(highlightIdx);
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  const itemBg = (idx: number, c: CountryCode) => {
    if (idx === highlightIdx) return '#f0edf5';
    if (c.dial === value && c.code === selected.code) return '#f9f3f4';
    return 'transparent';
  };

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }} onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={`Country code: ${selected.name} ${selected.dial}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '0 10px 0 12px',
          height: '100%',
          minHeight: 46,
          border: 'none',
          borderRight: `1.5px solid ${hasError ? '#A62639' : '#e9ecef'}`,
          background: '#eee',
          cursor: disabled ? 'default' : 'pointer',
          fontSize: '0.88rem',
          fontFamily: 'inherit',
          color: '#333',
          whiteSpace: 'nowrap',
          borderRadius: 0,
          outline: 'none',
        }}
      >
        <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{selected.flag}</span>
        <span style={{ fontWeight: 600 }}>{selected.dial}</span>
        <FaChevronDown size={9} style={{
          transition: 'transform 0.2s',
          transform: open ? 'rotate(180deg)' : 'none',
          color: '#888',
          marginLeft: 2,
        }} />
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          width: 260,
          maxHeight: 280,
          backgroundColor: '#fff',
          borderRadius: 10,
          border: '1px solid #e4e4e4',
          boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
            <input
              ref={searchRef}
              type="text"
              placeholder="Search country…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search countries"
              style={{
                width: '100%',
                padding: '8px 10px',
                border: '1px solid #e4e4e4',
                borderRadius: 6,
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
              }}
            />
          </div>
          <div ref={listRef} role="listbox" style={{ overflowY: 'auto', flex: 1 }}>
            {filtered.length === 0 && (
              <div style={{ padding: '14px 16px', color: '#999', fontSize: '0.85rem', textAlign: 'center' }}>
                No results
              </div>
            )}
            {filtered.map((c, idx) => (
              <div
                key={`${c.code}-${c.dial}`}
                data-cc-item
                role="option"
                aria-selected={c.dial === value && c.code === selected.code}
                onClick={() => { onChange(c.dial); setOpen(false); }}
                onMouseEnter={() => setHighlightIdx(idx)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  cursor: 'pointer',
                  backgroundColor: itemBg(idx, c),
                  transition: 'background-color 0.1s',
                }}
              >
                <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>{c.flag}</span>
                <span style={{ flex: 1, fontSize: '0.88rem', color: '#333' }}>{c.name}</span>
                <span style={{ fontSize: '0.85rem', color: '#888', fontWeight: 600 }}>{c.dial}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
