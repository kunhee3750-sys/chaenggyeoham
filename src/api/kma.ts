// 기상청 단기예보(getVilageFcst) 클라이언트
// 응답 카테고리(TMP/POP/PCP/PTY/SKY/REH/WSD/TMN/TMX)를 WeatherSnapshot으로 정규화해요.

import type { WeatherSnapshot } from "../domain/types";
import type { HourlyForecast } from "../domain/mockWeather";
import { KMA_BASE, KMA_KEY } from "./env";

export interface KmaResult {
  /** pm/yellowDust/uvIndex는 기본값으로 채워두고 오케스트레이터가 보강해요. */
  snapshot: WeatherSnapshot;
  hourly: HourlyForecast[];
}

interface FcstItem {
  category: string;
  fcstDate: string;
  fcstTime: string;
  fcstValue: string;
}

/** getVilageFcst의 발표 시각(02,05,08,11,14,17,20,23시) 중 가장 최근 것을 계산. */
function getBaseDateTime(now = new Date()): {
  baseDate: string;
  baseTime: string;
} {
  const times = [2, 5, 8, 11, 14, 17, 20, 23];
  // 발표 후 약 10분 뒤 제공되므로 여유를 둬요.
  const d = new Date(now.getTime() - 10 * 60 * 1000);
  const hour = d.getHours();
  let base = -1;
  for (const t of times) if (t <= hour) base = t;
  if (base === -1) {
    d.setDate(d.getDate() - 1);
    base = 23;
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return {
    baseDate: `${yyyy}${mm}${dd}`,
    baseTime: `${String(base).padStart(2, "0")}00`,
  };
}

function seasonOf(date = new Date()): WeatherSnapshot["season"] {
  const m = date.getMonth() + 1;
  if (m >= 3 && m <= 5) return "spring";
  if (m >= 6 && m <= 8) return "summer";
  if (m >= 9 && m <= 11) return "autumn";
  return "winter";
}

/** PCP 문자열("강수없음", "1.0mm", "1mm 미만", "50.0mm 이상") → mm/h 숫자 */
function parsePcp(v: string): number {
  if (!v || v === "강수없음" || v === "-") return 0;
  if (v.includes("미만")) return 0.5;
  const m = v.match(/[\d.]+/);
  return m ? parseFloat(m[0]) : 0;
}

/** 체감온도 근사: 여름 열지수 / 겨울 바람 체감 / 그 외 기온 그대로 */
function calcFeelsLike(
  tempC: number,
  humidity: number,
  windMs: number,
): number {
  if (tempC >= 27) {
    const T = (tempC * 9) / 5 + 32;
    const R = humidity;
    const HI =
      -42.379 +
      2.04901523 * T +
      10.14333127 * R -
      0.22475541 * T * R -
      0.00683783 * T * T -
      0.05481717 * R * R +
      0.00122874 * T * T * R +
      0.00085282 * T * R * R -
      0.00000199 * T * T * R * R;
    return Math.round(((HI - 32) * 5) / 9);
  }
  if (tempC <= 10 && windMs >= 1.3) {
    const v = Math.pow(windMs * 3.6, 0.16);
    return Math.round(13.12 + 0.6215 * tempC - 11.37 * v + 0.3965 * tempC * v);
  }
  return Math.round(tempC);
}

/** 발표 결과를 (fcstDate+fcstTime)별로 묶어요. */
function groupBySlot(items: FcstItem[]): Map<string, Record<string, string>> {
  const slots = new Map<string, Record<string, string>>();
  for (const it of items) {
    const key = `${it.fcstDate}${it.fcstTime}`;
    const slot = slots.get(key) ?? {};
    slot[it.category] = it.fcstValue;
    slots.set(key, slot);
  }
  return slots;
}

export async function fetchKmaForecast(
  nx: number,
  ny: number,
  regionName: string,
): Promise<KmaResult> {
  if (!KMA_KEY) throw new Error("KMA service key가 없어요");

  const { baseDate, baseTime } = getBaseDateTime();
  const params = new URLSearchParams({
    serviceKey: KMA_KEY,
    pageNo: "1",
    numOfRows: "1000",
    dataType: "JSON",
    base_date: baseDate,
    base_time: baseTime,
    nx: String(nx),
    ny: String(ny),
  });

  const res = await fetch(`${KMA_BASE}/getVilageFcst?${params}`);
  if (!res.ok) throw new Error(`기상청 API HTTP ${res.status}`);
  const json = await res.json();
  const header = json?.response?.header;
  if (header?.resultCode !== "00") {
    throw new Error(`기상청 API 오류: ${header?.resultMsg ?? "unknown"}`);
  }
  const items: FcstItem[] = json.response.body.items.item ?? [];

  const slots = groupBySlot(items);
  const sortedKeys = [...slots.keys()].sort();
  if (sortedKeys.length === 0) throw new Error("예보 데이터가 비어 있어요");

  // 가장 가까운 예보 슬롯 = 현재값
  const nowSlot = slots.get(sortedKeys[0])!;
  const tempC = Number(nowSlot.TMP ?? 0);
  const humidity = Number(nowSlot.REH ?? 0);
  const windMs = Number(nowSlot.WSD ?? 0);
  const rainProbability = Number(nowSlot.POP ?? 0);
  const rainMmPerH = parsePcp(nowSlot.PCP ?? "강수없음");
  const nowPty = nowSlot.PTY ?? "0";

  // 오늘 TMX/TMN (데이터에서 처음 등장하는 값)
  const tmx = items.find((i) => i.category === "TMX")?.fcstValue;
  const tmn = items.find((i) => i.category === "TMN")?.fcstValue;

  // 향후 12슬롯의 PTY 확인 (소나기/눈 판정)
  const next12 = sortedKeys.slice(0, 12).map((k) => slots.get(k)!);
  const showerForecast = next12.some((s) => s.PTY === "4");
  const snowing = nowPty === "2" || nowPty === "3";

  // 특보 휴리스틱 (실제 기상특보 API는 추후 연동)
  const feelsLikeC = calcFeelsLike(tempC, humidity, windMs);
  let advisory: WeatherSnapshot["advisory"] = null;
  if (rainMmPerH >= 30) advisory = "heavyRain";
  else if (feelsLikeC >= 35) advisory = "heatWave";
  else if (feelsLikeC <= -12) advisory = "coldWave";

  const snapshot: WeatherSnapshot = {
    regionName,
    tempC: Math.round(tempC),
    feelsLikeC,
    tempMaxC: tmx ? Math.round(Number(tmx)) : Math.round(tempC),
    tempMinC: tmn ? Math.round(Number(tmn)) : Math.round(tempC),
    rainMmPerH,
    rainProbability,
    showerForecast,
    snowing,
    pm: "normal", // 에어코리아에서 보강
    yellowDust: false,
    uvIndex: 0, // TODO: 생활기상지수(자외선) API 연동
    windMs,
    humidity,
    advisory,
    season: seasonOf(),
  };

  const hourly: HourlyForecast[] = next12.map((s, i) => ({
    hour: Number((sortedKeys[i] ?? "0000").slice(8, 10)),
    tempC: Math.round(Number(s.TMP ?? tempC)),
    rainProbability: Number(s.POP ?? 0),
    rainMmPerH: parsePcp(s.PCP ?? "강수없음"),
  }));

  return { snapshot, hourly };
}
