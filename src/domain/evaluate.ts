// 챙겨햄 — 날씨 스냅샷 → 추천 평가 로직
// 명세서 4.1: 강수 임계치(기상청 표준) + 우선순위(안전>보건>보온/보냉>보조) + 개인화 반영

import { CONDITIONS } from "./conditions";
import {
  PriorityCategory,
  type Recommendation,
  type UserPreferences,
  type WeatherConditionKey,
  type WeatherSnapshot,
} from "./types";

/**
 * 활성화된 날씨 조건들을 골라내요.
 * severity(0~9)는 같은 카테고리 내 정렬에 쓰여요(클수록 심각).
 */
function detectConditions(
  w: WeatherSnapshot,
  prefs: UserPreferences,
): Array<{ key: WeatherConditionKey; severity: number }> {
  const active: Array<{ key: WeatherConditionKey; severity: number }> = [];

  // --- (A) 강수: 비 (기상청 강수강도 표준 등급) ---
  if (w.advisory === "heavyRain" || w.rainMmPerH >= 30) {
    active.push({ key: "rainExtreme", severity: 9 });
  } else if (w.rainMmPerH >= 15) {
    active.push({ key: "rainHeavy", severity: 8 });
  } else if (w.rainMmPerH >= 3) {
    active.push({ key: "rainModerate", severity: 7 });
  } else if (w.rainMmPerH > 0) {
    active.push({ key: "rainLight", severity: 6 });
  } else if (w.showerForecast) {
    active.push({ key: "shower", severity: 5 });
  } else if (prefs.umbrellaPerson && w.rainProbability >= 40) {
    // 우산 잘 챙기는 성향: 강수확률만 높아도 챙겨두라고 추천
    active.push({ key: "shower", severity: 4 });
  }

  // --- (A) 강수: 눈 ---
  if (w.advisory === "heavySnow") {
    active.push({ key: "snowHeavy", severity: 9 });
  } else if (w.snowing) {
    active.push({ key: "snow", severity: 7 });
  }

  // --- (B) 기온: 더위/폭염 ---
  const heatThreshold = prefs.heatSensitive ? 26 : 28;
  if (w.advisory === "heatWave") {
    active.push({ key: "heatWave", severity: 9 });
  } else if (w.feelsLikeC >= heatThreshold) {
    active.push({ key: "heat", severity: 6 });
  }

  // --- (B) 기온: 추위/한파 ---
  const coldThreshold = prefs.coldSensitive ? 13 : 10;
  if (w.advisory === "coldWave") {
    active.push({ key: "coldWave", severity: 9 });
  } else if (w.feelsLikeC <= coldThreshold) {
    active.push({ key: "cold", severity: 6 });
  }

  // --- (C) 대기질 ---
  if (w.yellowDust || w.pm === "veryBad") {
    active.push({ key: "dustVeryBad", severity: 8 });
  } else if (w.pm === "bad") {
    active.push({ key: "dust", severity: 6 });
  }

  // --- (C) 자외선 ---
  if (w.uvIndex >= 6) {
    active.push({ key: "uvHigh", severity: 5 });
  }

  // --- (D) 마이너 지수 ---
  if (w.season === "summer" && w.humidity >= 80) {
    active.push({ key: "humid", severity: 3 });
  }
  if (w.season === "winter" && w.humidity <= 25) {
    active.push({ key: "dry", severity: 3 });
  }
  if (w.windMs >= 9) {
    active.push({ key: "wind", severity: 4 });
  }
  if (w.season === "spring" && prefs.pollenAllergy) {
    active.push({ key: "pollen", severity: 5 });
  }

  return active;
}

/** 명세서 4.1 우선순위로 정렬된 추천 목록을 반환해요. 아무것도 없으면 clear. */
export function evaluateWeather(
  w: WeatherSnapshot,
  prefs: UserPreferences,
): Recommendation[] {
  const active = detectConditions(w, prefs);

  if (active.length === 0) {
    return [{ meta: CONDITIONS.clear, rank: 0 }];
  }

  // 같은 key가 중복될 일은 없지만 안전하게 dedupe
  const seen = new Set<WeatherConditionKey>();
  const recs: Recommendation[] = [];
  for (const { key, severity } of active) {
    if (seen.has(key)) continue;
    seen.add(key);
    const meta = CONDITIONS[key];
    // rank: 카테고리가 1순위 → 작은 값. 같은 카테고리면 severity 큰 게 우선.
    const rank = meta.category * 100 - severity;
    recs.push({ meta, rank });
  }

  return recs.sort((a, b) => a.rank - b.rank);
}

/** 메인에 크게 노출할 대표 추천 1건. */
export function pickRepresentative(recs: Recommendation[]): Recommendation {
  return recs[0];
}

/** 하단에 작게 노출할 보조 추천들 (대표 제외). */
export function pickSecondary(recs: Recommendation[]): Recommendation[] {
  return recs.slice(1);
}

export { PriorityCategory };
