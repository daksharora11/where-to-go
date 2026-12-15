'use client';
import { useEffect, useState } from 'react';

// Where to check the weather for each starting area.
const AT: Record<string, [number, number]> = { Brampton: [43.7315, -79.7624], Mississauga: [43.589, -79.6441], Toronto: [43.6532, -79.3832], Vaughan: [43.8361, -79.4983] };
export type Weather = { temp: number; feels: number; label: string; bad: boolean };

// Thresholds are judgement calls: colder than -10 feels-like, snow, freezing rain, steady rain or storms.
function read(code: number): string {
  const w = code >= 95 ? 'storms' : [56, 57, 66, 67].includes(code) ? 'freezing rain' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'snow' : code >= 61 && code <= 65 ? 'rain' : code >= 80 && code <= 82 ? 'showers' : '';
  return w;
}
export function useWeather(area: string) {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => {
    let gone = false;
    const [lat, lon] = AT[area] ?? AT.Toronto;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&timezone=America%2FToronto`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (gone) return;
        const temp = Math.round(j.current.temperature_2m), feels = Math.round(j.current.apparent_temperature), what = read(j.current.weather_code);
        const cold = feels <= -10;
        setW({ temp, feels, bad: cold || what !== '', label: `${temp}°C${feels !== temp ? `, feels like ${feels}°` : ''}${what ? `, ${what}` : ''}` });
      })
      .catch(() => !gone && setW(null));
    return () => { gone = true; };
  }, [area]);
  return w;
}
