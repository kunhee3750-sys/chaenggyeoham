// 날씨 오케스트레이터: 기상청(날씨) + 에어코리아(미세먼지)를 합쳐 WeatherResult로 반환.
// 키가 없으면 목데이터로 폴백해요.

import type { AppLocation } from "../config/locations";
import { MOCK_SCENARIOS, type HourlyForecast } from "../domain/mockWeather";
import type { WeatherSnapshot } from "../domain/types";
import { fetchAirQuality } from "./airkorea";
import { hasLiveWeatherKey } from "./env";
import { fetchKmaForecast } from "./kma";

export type WeatherSource = "live" | "mock";

export interface WeatherResult {
  snapshot: WeatherSnapshot;
  hourly: HourlyForecast[];
  source: WeatherSource;
}

const MOCK_FALLBACK: WeatherResult = {
  snapshot: MOCK_SCENARIOS[0].snapshot,
  hourly: MOCK_SCENARIOS[0].hourly,
  source: "mock",
};

/** 실데이터 우선, 키 없거나 실패하면 호출부에서 목으로 폴백하도록 throw 해요. */
export async function fetchWeather(loc: AppLocation): Promise<WeatherResult> {
  if (!hasLiveWeatherKey) return MOCK_FALLBACK;

  const { snapshot, hourly } = await fetchKmaForecast(
    loc.nx,
    loc.ny,
    loc.regionName,
  );
  // 미세먼지는 sido를 알 때만, 실패해도 날씨는 보여줘야 하므로 best-effort.
  const pm = loc.sido
    ? await fetchAirQuality(loc.sido).catch(() => null)
    : null;
  if (pm) snapshot.pm = pm;

  return { snapshot, hourly, source: "live" };
}

export { MOCK_FALLBACK };
