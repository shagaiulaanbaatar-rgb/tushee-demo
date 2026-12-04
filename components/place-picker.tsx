'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { normalize } from '@/lib/format.mjs';
import type { Place } from '@/lib/data';
import { Icon } from './ui';

export function PlacePicker({ places, initialId }: { places: Place[]; initialId?: string }) {
  const router = useRouter();
  const uid = useId();
  const initial = places.find(place => place.id === initialId);
  const [selected, setSelected] = useState(initial);
  const [value, setValue] = useState(initial?.name ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, places.findIndex(place => place.id === initialId)));
  const [error, setError] = useState(false);
  const term = normalize(value);
  const matching = places.filter(place => [place.name, ...place.aliases].some(name => normalize(name).includes(term)));
  const shown = selected ? places : matching;
  const proposed = shown[active];

  function choose(place: Place) {
    setSelected(place);
    setValue(place.name);
    setOpen(false);
    setError(false);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (open) event.stopPropagation();
      setOpen(false);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = (active + direction + shown.length) % Math.max(1, shown.length);
      setActive(next);
      document.getElementById(`${uid}-${next}`)?.scrollIntoView({ block: 'nearest' });
    }
    if (event.key === 'Enter' && open && proposed) {
      event.preventDefault();
      choose(proposed);
    }
  }

  return <form className="place-form" onSubmit={event => {
    event.preventDefault();
    const match = selected ?? (matching.length === 1 ? matching[0] : undefined);
    if (match) router.push(`/districts/${match.id}/`);
    else { setError(true); document.getElementById(uid)?.focus(); }
  }}>
    <label htmlFor={uid}>Таны аймаг, дүүрэг</label>
    <div className="place-form-row">
      <div className="place-field">
        <Icon name="pin"/>
        <input id={uid} role="combobox" aria-expanded={open} aria-haspopup="listbox" aria-autocomplete="list" aria-controls={`${uid}-list`}
          aria-activedescendant={open && proposed ? `${uid}-${active}` : undefined} aria-invalid={error || undefined} autoComplete="off"
          placeholder="Аймаг, дүүргээ хайх" value={value} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={handleKey}
          onChange={event => { setValue(event.target.value); setSelected(undefined); setActive(0); setOpen(true); setError(false); }}/>
        <button type="button" className="place-toggle icon-button" tabIndex={-1} aria-label="Аймаг, дүүргийн жагсаалт" onMouseDown={event => event.preventDefault()} onClick={() => {
          if (open) setOpen(false);
          else { document.getElementById(uid)?.focus(); setOpen(true); }
        }}><Icon name="chevron" size={18}/></button>
        <ul className="place-options" id={`${uid}-list`} role="listbox" aria-label="Аймаг, дүүрэг" hidden={!open}>
          {shown.map((place, index) => <li id={`${uid}-${index}`} key={place.id} role="option" aria-selected={index === active}
            onPointerMove={() => setActive(index)} onMouseDown={event => event.preventDefault()} onClick={() => choose(place)}>
            <span>{place.name}</span><small>{place.constituency}-р тойрог</small>
          </li>)}
          {!shown.length && <li role="presentation" className="empty-option">Тохирох газар олдсонгүй</li>}
        </ul>
      </div>
      <button type="submit" className="button button-primary">Төлөөлөгчдөө харах</button>
    </div>
    {error && <span className="place-error" role="alert">Жагсаалтаас аймаг, дүүргээ сонгоно уу.</span>}
  </form>;
}
