// 앱에서 다루는 위치 단위. 기상청 격자(nx,ny)를 그대로 들고 다녀요.
// 지역 직접 선택은 src/data/regions.json(전국 읍면동), 현위치는 GPS→격자 변환으로 채워요.
// sido는 에어코리아 미세먼지 조회용 시도명(없으면 미세먼지 생략).

export interface AppLocation {
  regionName: string;
  sido: string;
  nx: number;
  ny: number;
}

// 기본값: 서울 종로구 청운효자동 (기상청 격자 60,127)
export const DEFAULT_LOCATION: AppLocation = {
  regionName: "종로구 청운효자동",
  sido: "서울",
  nx: 60,
  ny: 127,
};
