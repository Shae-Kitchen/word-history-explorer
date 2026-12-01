import { useEffect, useId, useState } from 'react';
import { completions } from '../lib/data.js';

export default function SearchBar({ initial = '', words, onSearch, big = false }) {
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const listId = useId();

  useEffect(() => setValue(initial), [initial]);

  const options = open && words ? completions(value, words) : [];

  function submit(w) {
    const q = (w ?? value).trim();
    if (!q) return;
    setOpen(false);
    setHi(-1);
    onSearch(q);
  }

  function onKeyDown(e) {
    if (!options.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHi((h) => (h + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHi((h) => (h <= 0 ? options.length - 1 : h - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter' && hi >= 0) {
      e.preventDefault();
      setValue(options[hi]);
      submit(options[hi]);
    }
  }

  return (
    <form
      className={`search ${big ? 'search-big' : ''}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor={`${listId}-input`} className="visually-hidden">
        Look up an English word
      </label>
      <div className="search-box">
        <input
          id={`${listId}-input`}
          type="search"
          value={value}
          placeholder="Type an English word, like “salary”"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
          role="combobox"
          aria-expanded={options.length > 0}
          aria-controls={listId}
          aria-activedescendant={hi >= 0 ? `${listId}-${hi}` : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setHi(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
        />
        <button type="submit">Trace it</button>
      </div>
      {options.length > 0 && (
        <ul className="search-options" id={listId} role="listbox">
          {options.map((o, i) => (
            <li
              key={o}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === hi}
              className={i === hi ? 'is-hi' : ''}
              onMouseDown={(e) => {
                e.preventDefault();
                setValue(o);
                submit(o);
              }}
            >
              {o}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
