// 표시용 라벨 유틸 (메인/상세 화면 공용)
import type { WeatherSnapshot } from "./types";

export function pmLabel(pm: WeatherSnapshot["pm"]): string {
  return { good: "좋음", normal: "보통", bad: "나쁨", veryBad: "매우나쁨" }[pm];
}

export function uvLabel(uv: number): string {
  if (uv >= 11) return "위험";
  if (uv >= 8) return "매우높음";
  if (uv >= 6) return "높음";
  if (uv >= 3) return "보통";
  return "낮음";
}

export const ADVISORY_LABEL: Record<
  NonNullable<WeatherSnapshot["advisory"]>,
  string
> = {
  heavyRain: "호우특보",
  heatWave: "폭염특보",
  coldWave: "한파특보",
  heavySnow: "대설특보",
};
