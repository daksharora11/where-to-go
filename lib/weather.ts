'use client';
import { useEffect, useState } from 'react';
import { torontoNow } from '@/lib/demo';

// Where to check the weather for each starting area.
const AT: Record<string, [number, number]> = { Brampton: [43.7315, -79.7624], Mississauga: [43.589, -79.6441], Toronto: [43.6532, -79.3832], Vaughan: [43.8361, -79.4983] };
// The hour each "When" choice points at.
export const HOUR_FOR: Record<string, number> = { Afternoon: 14, Evening: 19, 'Late night': 23 };
export type Weather = { temp: number; feels: number; label: string; bad: boolean; when: string; heads: string[] };

// Thresholds are judgement calls: colder than -10 feels-like, snow, freezing rain, steady rain or storms.
export function describe(code: number): string {
  return code >= 95 ? 'storms' : [56, 57, 66, 67].includes(code) ? 'freezing rain' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'snow' : code >= 61 && code <= 65 ? 'rain' : code >= 80 && code <= 82 ? 'showers' : '';
}

type Hourly = { time: string[]; temperature_2m: number[]; apparent_temperature: number[]; weather_code: number[]; precipitation_probability: (number | null)[]; wind_gusts_10m: (number | null)[] };

// Pick the forecast hour for the chosen time of day: today if it hasn't passed, otherwise tomorrow.
export function pickHour(h: Hourly, now: { date: string; hour: number }, want: number): { i: number; tomorrow: boolean } | null {
  const tomorrow = now.hour > want;
  const day = tomorrow ? addDay(now.date) : now.date;
  const stamp = `${day}T${String(want).padStart(2, '0')}:00`;
  const i = h.time.indexOf(stamp);
  return i < 0 ? null : { i, tomorrow };
}
function addDay(d: string): string {
  const t = new Date(`${d}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
}
function clock(h: number) { return h === 0 ? '12 am' : h < 12 ? `${h} am` : h === 12 ? '12 pm' : `${h - 12} pm`; }

export function summarize(h: Hourly, i: number, when: string): Weather {
  const temp = Math.round(h.temperature_2m[i]), feels = Math.round(h.apparent_temperature[i]), what = describe(h.weather_code[i]);
  const gust = h.wind_gusts_10m[i] ?? 0, rainOdds = h.precipitation_probability[i] ?? 0;
  const heads: string[] = [];
  if (gust >= 60) heads.push(`strong gusts up to ${Math.round(gust)} km/h`);
  if (!what && rainOdds >= 70) heads.push(`${rainOdds}% chance of precipitation`);
  if (feels <= -20) heads.push('extreme cold, cover up');
  const bad = feels <= -10 || what !== '' || gust >= 60 || (!what && rainOdds >= 70);
  return { temp, feels, bad, when, heads, label: `${temp}°C${feels !== temp ? `, feels like ${feels}°` : ''}${what ? `, ${what}` : ''}` };
}

export function useWeather(area: string, time = 'Evening') {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => {
    let gone = false;
    const [lat, lon] = AT[area] ?? AT.Toronto;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,wind_gusts_10m&forecast_days=2&timezone=America%2FToronto`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (gone) return;
        const want = HOUR_FOR[time] ?? 19, t = torontoNow(), now = { date: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, hour: t.getHours() };
        const pick = j.hourly ? pickHour(j.hourly, now, want) : null;
        if (pick) { setW(summarize(j.hourly, pick.i, `${clock(want)} ${pick.tomorrow ? 'tomorrow' : 'tonight'}`.replace('tonight', want < 17 ? 'today' : 'tonight'))); return; }
        // Fall back to right now if the hour isn't in the forecast.
        const temp = Math.round(j.current.temperature_2m), feels = Math.round(j.current.apparent_temperature), what = describe(j.current.weather_code);
        setW({ temp, feels, bad: feels <= -10 || what !== '', when: 'right now', heads: [], label: `${temp}°C${feels !== temp ? `, feels like ${feels}°` : ''}${what ? `, ${what}` : ''}` });
      })
      .catch(() => !gone && setW(null));
    return () => { gone = true; };
  }, [area, time]);
  return w;
}
