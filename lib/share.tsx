'use client';
import { useState } from 'react';

/** Opens the phone's share sheet, or copies the text and link where there is none. */
export function Share({ text, path, label = 'Share' }: { text: string; path?: string; label?: string }) {
  const [done, setDone] = useState('');
  async function go() {
    // path is relative to the current page, so it works under any base path
    const url = new URL(path ?? '', window.location.href).href;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`); setDone('Copied');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setDone('Could not share');
    }
  }
  return <button type="button" className="chip" onClick={go}>{done || label}</button>;
}
