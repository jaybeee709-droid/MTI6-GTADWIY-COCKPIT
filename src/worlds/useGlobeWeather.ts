/* World Globe — weather at the map centre (split from WorldGlobe.tsx, v262).
 * Met Norway locationforecast, direct browser fetch, on toggle/button only. */
import { useState } from 'react';
import type { MapViewReport } from './WorldMapEngine';
import type { WeatherData } from './WorldGlobe-data';

export function useGlobeWeather({ mapView }: { mapView: MapViewReport }) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);

  const [weatherQuery, setWeatherQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT QUERIED — Met Norway is ready; nothing has been polled.', fetchedAt: null });

  const queryWeather = async () => {
    if (typeof fetch !== 'function') {
      setWeatherQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    setWeatherQuery({ state: 'loading', message: 'QUERYING MET NORWAY…', fetchedAt: null });
    try {
      const res = await fetch(
        `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${mapView.lat.toFixed(4)}&lon=${mapView.lon.toFixed(4)}`,
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        properties?: { timeseries?: { data?: { instant?: { details?: Record<string, unknown> }; next_1_hours?: { summary?: { symbol_code?: string } }; next_6_hours?: { summary?: { symbol_code?: string } } } }[] };
      };
      const series = data?.properties?.timeseries;
      if (!Array.isArray(series) || series.length === 0) throw new Error('EMPTY');
      const first = series[0];
      const d = first?.data?.instant?.details;
      const symbol =
        first?.data?.next_1_hours?.summary?.symbol_code ??
        first?.data?.next_6_hours?.summary?.symbol_code ??
        null;
      if (!d || typeof d.air_temperature !== 'number') throw new Error('NO_DETAILS');
      const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
      setWeatherData({
        tempC: d.air_temperature,
        symbol: typeof symbol === 'string' ? symbol : null,
        windSpeed: num(d.wind_speed),
        windDir: num(d.wind_from_direction),
        pressure: num(d.air_pressure_at_sea_level),
        humidity: num(d.relative_humidity),
        cloud: num(d.cloud_area_fraction),
      });
      setWeatherQuery({ state: 'ok', message: 'SNAPSHOT — fetched once, not polled', fetchedAt: Date.now() });
    } catch {
      setWeatherQuery({
        state: 'error',
        message: 'QUERY FAILED (NETWORK) — Met Norway did not answer; no weather is shown.',
        fetchedAt: null,
      });
      setWeatherData(null);
    }
  };

  return { weatherData, weatherQuery, queryWeather };
}
