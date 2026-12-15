'use client';
import { type Live } from './live';

export const Tag = ({ l }: { l: Live | null }) =>
  !l ? <span className="tag">No reports</span> : l.closed ? <span className="tag">Likely closed</span> : l.sample ? <span className="tag sample">Sample</span> : <span className="tag livetag">Live · {l.reports}</span>;
export function Meter({ value, label, text }: { value: number | null; label: string; text?: string }) {
  return (<div className="meter"><span>{label}</span><span className="bar" aria-hidden="true">{[1, 2, 3, 4, 5].map((i) => <i key={i} className={value !== null && i <= Math.round(value) ? 'on' : ''} />)}</span>
    <b>{text ?? (value === null ? '-' : value)}</b></div>);
}
