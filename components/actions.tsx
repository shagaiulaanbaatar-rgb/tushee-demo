'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Source } from '@/lib/data';
import { formatDate } from '@/lib/format.mjs';

function ActionIcon({ type }: { type: 'file' | 'link' | 'close' }) {
  const paths = {
    file: 'M8 3h6l5 5v13H5V3h3Zm6 0v6h5M8 13h8m-8 4h8',
    link: 'm10 13 4-4m-5 5-2 2a3 3 0 1 1-4-4l4-4a3 3 0 0 1 4 0m2 2 2-2a3 3 0 1 1 4 4l-4 4a3 3 0 0 1-4 0',
    close: 'm6 6 12 12M18 6 6 18',
  };
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[type]}/></svg>;
}

export function SourceButton({ source, eventDate, label = 'Эх сурвалж' }: { source: Source; eventDate?: string; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useId();
  return <>
    <button className="source-button" ref={trigger} type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog"><ActionIcon type="file"/>{label}</button>
    <dialog className="source-dialog" ref={dialog} aria-labelledby={heading} onClose={() => trigger.current?.focus()}>
      <div className="source-dialog-top"><span className="eyebrow">Эх сурвалж</span><button className="icon-button" type="button" onClick={() => dialog.current?.close()} aria-label="Хаах" autoFocus><ActionIcon type="close"/></button></div>
      <h2 id={heading}>{source.title}</h2>
      <dl>
        <div><dt>Нийтлэгч</dt><dd>{source.publisher}</dd></div>
        {eventDate && <div><dt>Үйл явдлын огноо</dt><dd>{formatDate(eventDate)}</dd></div>}
        <div><dt>Нийтэлсэн огноо</dt><dd>{source.published ? formatDate(source.published) : 'Эх сурвалжид дурдаагүй'}</dd></div>
        {source.locator && <div><dt>Хуудас, байршил</dt><dd>{source.locator}</dd></div>}
        <div><dt>Шалгасан огноо</dt><dd>{formatDate(source.checked)}</dd></div>
      </dl>
      <a className="button button-primary" href={source.url} target="_blank" rel="noreferrer">Эх баримтыг нээх <span className="sr-only">(шинэ таб)</span></a>
    </dialog>
  </>;
}

export function ShareButton({ label = 'Холбоос хуулах' }: { label?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [manualUrl, setManualUrl] = useState('');
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === 'manual') field.current?.select();
    if (status !== 'copied') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      setManualUrl(url);
      setStatus('manual');
    }
  }

  return <div className="share-control">
    <button className="button button-secondary" type="button" onClick={copy}><ActionIcon type="link"/>{label}</button>
    <span className="share-feedback" role="status">{status === 'copied' ? 'Холбоос хууллаа' : ''}</span>
    {status === 'manual' && <label className="share-manual">Хуваалцах холбоос<input value={manualUrl} readOnly ref={field} onFocus={event => event.currentTarget.select()}/></label>}
  </div>;
}
