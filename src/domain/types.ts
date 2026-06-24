// 챙겨햄 — 날씨 도메인 타입 정의
// 요구사항 명세서 4.1(아이템 매핑) / 4.6(개인화) 기준

/** 추천을 유발하는 날씨 상황 키. 일러스트 1종이 각 키에 1:1로 대응돼요. */
export type WeatherConditionKey =
  // (A) 강수 - 비 (기상청 강수강도 표준 등급)
  | "rainLight" // 약한 비 < 3mm/h
  | "rainModerate" // 보통 비 3~15mm/h
  | "rainHeavy" // 강한 비 15~30mm/h
  | "rainExtreme" // 매우 강한 비/장마 ≥30mm/h 또는 호우특보
  | "shower" // 소나기(일시 강수 예보)
  // (A) 강수 - 눈
  | "snow"
  | "snowHeavy" // 대설특보
  // (B) 기온
  | "heat" // 체감 더움
  | "heatWave" // 폭염주의보·경보
  | "cold" // 쌀쌀
  | "coldWave" // 한파(영하·한파특보)
  // (C) 대기질
  | "dust" // 미세먼지/초미세 나쁨
  | "dustVeryBad" // 매우나쁨/황사
  // (C) 생활지수 - 자외선
  | "uvHigh"
  // (D) 마이너 생활기상지수
  | "humid" // 불쾌지수(여름)
  | "dry" // 건조·동파(겨울)
  | "wind" // 강풍
  | "fog" // 안개·가시거리
  | "pollen" // 꽃가루(봄)
  // 좋은 날씨(아무것도 안 챙겨도 됨)
  | "clear";

/** 우선순위 카테고리. 숫자가 작을수록 우선(메인에 노출). 명세서 4.1 확정 규칙. */
export enum PriorityCategory {
  Safety = 1, // ① 안전 (특보·강수)
  Health = 2, // ② 보건 (미세먼지·황사·마스크) — 한국 특성상 보온/보냉보다 위
  Thermal = 3, // ③ 보온/보냉 (한파·폭염)
  Aux = 4, // ④ 자외선 등 보조
}

/** 각 날씨 상황의 정적 메타데이터(아이템·일러스트·라벨). */
export interface ConditionMeta {
  key: WeatherConditionKey;
  category: PriorityCategory;
  /** 일러스트 대체용 이모지 플레이스홀더 (추후 AI 생성 + 손보정 이미지로 교체) */
  emoji: string;
  /** 추천 아이템(들) */
  items: string[];
  /** 손글씨 라벨(병맛 반말) */
  label: string;
}

/** 한 시점의 날씨 스냅샷. 기상청/에어코리아 API 응답을 이 형태로 정규화해요. */
export interface WeatherSnapshot {
  /** 지역 표시명 */
  regionName: string;
  tempC: number;
  feelsLikeC: number;
  tempMaxC: number;
  tempMinC: number;
  /** 시간당 강수량 (mm/h) */
  rainMmPerH: number;
  /** 강수확률 (%) */
  rainProbability: number;
  /** 소나기 등 일시 강수 예보 여부 */
  showerForecast: boolean;
  /** 적설 예상 여부 */
  snowing: boolean;
  /** 미세먼지 등급 */
  pm: "good" | "normal" | "bad" | "veryBad";
  /** 황사 여부 */
  yellowDust: boolean;
  /** 자외선 지수 (0~11+) */
  uvIndex: number;
  /** 풍속 (m/s) */
  windMs: number;
  /** 습도 (%) */
  humidity: number;
  /** 특보 (안전 단계로 승격) */
  advisory: "heavyRain" | "heatWave" | "coldWave" | "heavySnow" | null;
  /** 계절 힌트 (꽃가루 등 계절 한정 조건 판정용) */
  season: "spring" | "summer" | "autumn" | "winter";
}

/** 개인화 취향 설정. 명세서 4.6. 임계치를 보정해요. */
export interface UserPreferences {
  /** 추위를 잘 탐 → 조금만 쌀쌀해도 겉옷 추천 */
  coldSensitive: boolean;
  /** 더위를 잘 탐 */
  heatSensitive: boolean;
  /** 우산 잘 챙기는 성향 → 강수확률 낮아도 우산 추천 */
  umbrellaPerson: boolean;
  /** 꽃가루 알레르기 */
  pollenAllergy: boolean;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  coldSensitive: false,
  heatSensitive: false,
  umbrellaPerson: false,
  pollenAllergy: false,
};

/** 평가 결과 1건 (= 일러스트 1개로 표현되는 추천). */
export interface Recommendation {
  meta: ConditionMeta;
  /** 정렬용 점수 (낮을수록 우선). category*100 - severity 로 계산. */
  rank: number;
}
