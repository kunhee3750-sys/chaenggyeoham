// 챙겨햄 — 날씨 상황별 메타데이터 카탈로그
// 명세서 4.1 일러스트 매핑. emoji는 추후 손그림 일러스트로 교체될 플레이스홀더예요.

import {
  PriorityCategory,
  type ConditionMeta,
  type WeatherConditionKey,
} from "./types";

export const CONDITIONS: Record<WeatherConditionKey, ConditionMeta> = {
  // (A) 강수 - 비
  rainLight: {
    key: "rainLight",
    category: PriorityCategory.Safety,
    emoji: "🌂",
    items: ["접이식 우산"],
    label: "우산 챙기햄",
  },
  rainModerate: {
    key: "rainModerate",
    category: PriorityCategory.Safety,
    emoji: "☔",
    items: ["접이식 우산", "겉옷"],
    label: "우산 챙겨햄",
  },
  rainHeavy: {
    key: "rainHeavy",
    category: PriorityCategory.Safety,
    emoji: "🌧️",
    items: ["장우산"],
    label: "큰 우산 챙겨햄",
  },
  rainExtreme: {
    key: "rainExtreme",
    category: PriorityCategory.Safety,
    emoji: "⛈️",
    items: ["장우산", "장화", "레인코트"],
    label: "장화까지 챙겨햄",
  },
  shower: {
    key: "shower",
    category: PriorityCategory.Safety,
    emoji: "🌦️",
    items: ["접이식 우산(챙겨두기)"],
    label: "혹시 모르니 챙겨햄",
  },
  // (A) 강수 - 눈
  snow: {
    key: "snow",
    category: PriorityCategory.Safety,
    emoji: "⛄",
    items: ["장화", "목도리"],
    label: "미끄러우니 조심햄",
  },
  snowHeavy: {
    key: "snowHeavy",
    category: PriorityCategory.Safety,
    emoji: "❄️",
    items: ["두꺼운 방한", "장화"],
    label: "외출 주의햄",
  },
  // (B) 기온
  heat: {
    key: "heat",
    category: PriorityCategory.Thermal,
    emoji: "🥵",
    items: ["양산", "물", "부채"],
    label: "물 챙겨햄",
  },
  heatWave: {
    key: "heatWave",
    category: PriorityCategory.Safety,
    emoji: "🔥",
    items: ["물", "그늘"],
    label: "외출 자제햄",
  },
  cold: {
    key: "cold",
    category: PriorityCategory.Thermal,
    emoji: "🧥",
    items: ["겉옷", "패딩"],
    label: "겉옷 입햄",
  },
  coldWave: {
    key: "coldWave",
    category: PriorityCategory.Safety,
    emoji: "🥶",
    items: ["패딩", "목도리", "장갑", "핫팩"],
    label: "꽁꽁 싸매햄",
  },
  // (C) 대기질
  dust: {
    key: "dust",
    category: PriorityCategory.Health,
    emoji: "😷",
    items: ["마스크"],
    label: "마스크 끼햄",
  },
  dustVeryBad: {
    key: "dustVeryBad",
    category: PriorityCategory.Health,
    emoji: "🌫️",
    items: ["KF94 마스크"],
    label: "마스크 꼭 끼햄",
  },
  // (C) 자외선
  uvHigh: {
    key: "uvHigh",
    category: PriorityCategory.Aux,
    emoji: "🧴",
    items: ["선크림", "모자", "선글라스"],
    label: "선크림 ㄱㄱ",
  },
  // (D) 마이너 지수
  humid: {
    key: "humid",
    category: PriorityCategory.Aux,
    emoji: "💦",
    items: ["부채", "시원한 음료"],
    label: "끈적하니 시원하게 가햄",
  },
  dry: {
    key: "dry",
    category: PriorityCategory.Aux,
    emoji: "🧴",
    items: ["핸드크림", "립밤"],
    label: "촉촉하게 챙기햄",
  },
  wind: {
    key: "wind",
    category: PriorityCategory.Aux,
    emoji: "💨",
    items: ["모자 눌러쓰기"],
    label: "날아갈라 조심햄",
  },
  fog: {
    key: "fog",
    category: PriorityCategory.Aux,
    emoji: "🌁",
    items: ["운전 주의"],
    label: "앞 잘 보고 다니햄",
  },
  pollen: {
    key: "pollen",
    category: PriorityCategory.Health,
    emoji: "🤧",
    items: ["알레르기 마스크", "휴지"],
    label: "꽃가루 주의햄",
  },
  // 좋은 날씨
  clear: {
    key: "clear",
    category: PriorityCategory.Aux,
    emoji: "🐹",
    items: [],
    label: "오늘은 그냥 즐기햄",
  },
};
