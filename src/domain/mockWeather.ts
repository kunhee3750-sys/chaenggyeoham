// 챙겨햄 — 개발용 목(mock) 날씨 데이터
// 실제 기상청 단기예보 / 에어코리아 API 연동은 개발 단계 실무 이슈(명세서 11장).
// 연동 시 응답을 WeatherSnapshot 형태로 정규화해서 교체하면 돼요.

import type { WeatherSnapshot } from "./types";

export interface HourlyForecast {
  hour: number; // 0~23
  tempC: number;
  rainProbability: number; // %
  rainMmPerH: number;
}

export interface MockScenario {
  id: string;
  title: string;
  snapshot: WeatherSnapshot;
  hourly: HourlyForecast[];
}

function makeHourly(
  base: number,
  rainAt: Record<number, [number, number]> = {},
): HourlyForecast[] {
  return Array.from({ length: 12 }, (_, i) => {
    const hour = (new Date().getHours() + i) % 24;
    const [prob, mm] = rainAt[i] ?? [0, 0];
    return {
      hour,
      tempC: Math.round(base + Math.sin(i / 3) * 2),
      rainProbability: prob,
      rainMmPerH: mm,
    };
  });
}

/** 여러 시나리오를 토글하며 UI를 확인할 수 있어요. */
export const MOCK_SCENARIOS: MockScenario[] = [
  {
    id: "rain",
    title: "비 오는 날",
    snapshot: {
      regionName: "서울 강남구",
      tempC: 18,
      feelsLikeC: 17,
      tempMaxC: 21,
      tempMinC: 15,
      rainMmPerH: 6,
      rainProbability: 80,
      showerForecast: false,
      snowing: false,
      pm: "normal",
      yellowDust: false,
      uvIndex: 2,
      windMs: 3,
      humidity: 85,
      advisory: null,
      season: "summer",
    },
    hourly: makeHourly(18, { 1: [70, 3], 2: [80, 6], 3: [60, 4], 4: [40, 1] }),
  },
  {
    id: "coldDust",
    title: "춥고 미세먼지 나쁨",
    snapshot: {
      regionName: "서울 강남구",
      tempC: 2,
      feelsLikeC: -3,
      tempMaxC: 5,
      tempMinC: -1,
      rainMmPerH: 0,
      rainProbability: 10,
      showerForecast: false,
      snowing: false,
      pm: "bad",
      yellowDust: false,
      uvIndex: 1,
      windMs: 5,
      humidity: 40,
      advisory: null,
      season: "winter",
    },
    hourly: makeHourly(2),
  },
  {
    id: "heatUv",
    title: "폭염 + 자외선",
    snapshot: {
      regionName: "대구 중구",
      tempC: 34,
      feelsLikeC: 36,
      tempMaxC: 36,
      tempMinC: 27,
      rainMmPerH: 0,
      rainProbability: 0,
      showerForecast: false,
      snowing: false,
      pm: "good",
      yellowDust: false,
      uvIndex: 9,
      windMs: 2,
      humidity: 55,
      advisory: "heatWave",
      season: "summer",
    },
    hourly: makeHourly(34),
  },
  {
    id: "clear",
    title: "맑고 좋은 날",
    snapshot: {
      regionName: "제주 제주시",
      tempC: 22,
      feelsLikeC: 22,
      tempMaxC: 24,
      tempMinC: 18,
      rainMmPerH: 0,
      rainProbability: 0,
      showerForecast: false,
      snowing: false,
      pm: "good",
      yellowDust: false,
      uvIndex: 4,
      windMs: 2,
      humidity: 50,
      advisory: null,
      season: "autumn",
    },
    hourly: makeHourly(22),
  },
];
