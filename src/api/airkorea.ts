// 에어코리아(한국환경공단) 시도별 실시간 미세먼지 클라이언트
// getCtprvnRltmMesureDnsty: sidoName으로 시도 내 측정소들의 PM 등급을 받아 대표값을 계산해요.
// TODO: 더 정확하려면 좌표 기반 근접 측정소(getNearbyMsrstnList) 사용.

import type { WeatherSnapshot } from "../domain/types";
import { AIRKOREA_BASE, AIRKOREA_KEY } from "./env";

type Pm = WeatherSnapshot["pm"];

function gradeToPm(grade: number): Pm {
  switch (grade) {
    case 1:
      return "good";
    case 2:
      return "normal";
    case 3:
      return "bad";
    default:
      return "veryBad";
  }
}

interface AirItem {
  pm10Grade?: string;
  pm25Grade?: string;
}

/** 시도 내 측정소들의 PM2.5(없으면 PM10) 등급 평균 → 대표 등급. 실패 시 null. */
export async function fetchAirQuality(sidoName: string): Promise<Pm | null> {
  if (!AIRKOREA_KEY) return null;

  const params = new URLSearchParams({
    serviceKey: AIRKOREA_KEY,
    returnType: "json",
    numOfRows: "100",
    pageNo: "1",
    sidoName,
    ver: "1.0",
  });

  const res = await fetch(
    `${AIRKOREA_BASE}/getCtprvnRltmMesureDnsty?${params}`,
  );
  if (!res.ok) return null;
  const json = await res.json();
  const items: AirItem[] = json?.response?.body?.items ?? [];
  if (items.length === 0) return null;

  const grades: number[] = [];
  for (const it of items) {
    const g = Number(it.pm25Grade ?? it.pm10Grade);
    if (g >= 1 && g <= 4) grades.push(g);
  }
  if (grades.length === 0) return null;

  const avg = grades.reduce((a, b) => a + b, 0) / grades.length;
  return gradeToPm(Math.round(avg));
}
