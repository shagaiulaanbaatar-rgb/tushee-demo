'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { normalize } from '@/lib/format.mjs';
import type { Place } from '@/lib/data';
import { Icon } from './ui';

export function PlacePicker({ places, initialId }: { places: Place[]; initialId?: string }) {
  const router = useRouter();
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState(places.find(place => place.id === initialId)?.name ?? '');
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState('');
  const query = normalize(value);
  const sortedPlaces = [...places].sort((a, b) => a.name.localeCompare(b.name, 'mn'));
  const matching = sortedPlaces.filter(place => [place.name, ...place.aliases].some(name => normalize(name).includes(query)));
  const shown = showAll ? sortedPlaces : matching;
  const expanded = open && shown.length > 0;

  useEffect(() => {
    if (!expanded || active < 0) return;
    const container = list.current;
    const option = document.getElementById(`${uid}-${active}`);
    if (!container || !option) return;
    const bounds = container.getBoundingClientRect();
    const item = option.getBoundingClientRect();
    if (item.top < bounds.top) container.scrollTop += item.top - bounds.top;
    if (item.bottom > bounds.bottom) container.scrollTop += item.bottom - bounds.bottom;
  }, [active, expanded, uid]);

  function close() {
    setOpen(false);
    setShowAll(false);
    setActive(-1);
  }

  function visit(place: Place) {
    setValue(place.name);
    setError('');
    close();
    input.current?.blur();
    router.push(`/districts/${place.id}/`);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      if (shown.length) setActive(active < 0 ? (direction === 1 ? 0 : shown.length - 1) : (active + direction + shown.length) % shown.length);
    }
    if (event.key === 'Enter' && expanded && shown[active]) {
      event.preventDefault();
      visit(shown[active]);
    }
  }

  return <form className="place-form" onSubmit={event => {
    event.preventDefault();
    const exact = matching.filter(place => [place.name, ...place.aliases].some(name => normalize(name) === query));
    const match = exact.length === 1 ? exact[0] : matching.length === 1 ? matching[0] : undefined;
    if (query && match) {
      visit(match);
      return;
    }
    setError(!query ? 'Аймаг, дүүргийн нэрээ бичих эсвэл жагсаалтаас сонгоно уу.' : matching.length ? 'Хэд хэдэн газар таарлаа. Жагсаалтаас нэгийг сонгоно уу.' : 'Тохирох газар олдсонгүй. Нэрийн бичлэгийг шалгана уу.');
    setShowAll(false);
    setActive(-1);
    input.current?.focus();
    setOpen(true);
  }}>
    <label htmlFor={uid}>Аймаг, дүүрэг</label>
    <div className="place-form-row">
      <div className="place-field">
        <Icon name="pin"/>
        <input ref={input} id={uid} role="combobox" aria-expanded={expanded} aria-autocomplete="list" aria-controls={`${uid}-list`}
          aria-activedescendant={expanded && shown[active] ? `${uid}-${active}` : undefined}
          aria-describedby={`${uid}-hint`} aria-invalid={Boolean(error) || undefined} autoComplete="off" spellCheck={false}
          placeholder="Аймаг, дүүргээ хайх" value={value} onBlur={close} onKeyDown={handleKey}
          onChange={event => { setValue(event.target.value); setShowAll(false); setActive(-1); setOpen(true); setError(''); }}/>
        <button type="button" className="place-toggle icon-button" tabIndex={-1} aria-label={expanded ? 'Жагсаалт хаах' : 'Аймаг, дүүргийн жагсаалт нээх'} aria-expanded={expanded} aria-controls={`${uid}-list`} onPointerDown={event => event.preventDefault()} onClick={() => {
          if (expanded) close();
          else {
            setShowAll(true);
            setActive(-1);
            setError('');
            setOpen(true);
            input.current?.focus();
          }
        }}><Icon name="chevron" size={18}/></button>
        <ul ref={list} className="place-options" id={`${uid}-list`} role="listbox" aria-label="Аймаг, дүүрэг" hidden={!expanded}>
          {shown.map((place, index) => <li id={`${uid}-${index}`} key={place.id} role="option" aria-selected={index === active}
            onPointerDown={event => event.preventDefault()} onClick={() => visit(place)}>
            <span>{place.name}</span><small>{place.constituency}-р тойрог</small>
          </li>)}
        </ul>
      </div>
      <button type="submit" className="button button-primary">Тойргоо харах</button>
    </div>
    <p id={`${uid}-hint`} className={error ? 'place-error' : 'place-hint'} aria-live="polite">
      {error || (open && !shown.length ? 'Тохирох газар олдсонгүй.' : 'Жишээ нь Баянзүрх, Архангай.')}
    </p>
  </form>;
}
