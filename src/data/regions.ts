// 전국 지역(시도→시군구→읍면동) + 기상청 격자 좌표.
// 데이터는 scripts/build-regions.mjs 로 생성된 regions.json.

import raw from "./regions.json";

export interface Dong {
  name: string;
  nx: number;
  ny: number;
}
export interface Sigungu {
  name: string;
  dong: Dong[];
}
export interface SidoRegion {
  name: string;
  sido: string;
  sigungu: Sigungu[];
}

export const REGIONS = raw as SidoRegion[];
