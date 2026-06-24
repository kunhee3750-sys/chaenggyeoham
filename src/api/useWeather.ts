// 날씨 데이터를 불러오는 React 훅. 실패 시 목데이터로 폴백해요.

import { useEffect, useState } from "react";
import type { AppLocation } from "../config/locations";
import { fetchWeather, MOCK_FALLBACK, type WeatherResult } from "./weather";

export interface UseWeatherState {
  data: WeatherResult;
  loading: boolean;
  /** 실데이터 호출이 실패해 목으로 폴백한 경우의 사유 (없으면 null) */
  error: string | null;
}

export function useWeather(loc: AppLocation): UseWeatherState {
  const [state, setState] = useState<UseWeatherState>({
    data: MOCK_FALLBACK,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    fetchWeather(loc)
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : String(e);
        setState({ data: MOCK_FALLBACK, loading: false, error: message });
      });

    return () => {
      cancelled = true;
    };
  }, [loc]);

  return state;
}
