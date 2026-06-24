// API 키 / 베이스 URL. 키는 공공데이터포털(data.go.kr) 발급분을 .env로 주입해요.
// 개발 환경(import.meta.env.DEV)에서는 CORS 회피를 위해 vite 프록시 경로를 써요.

export const KMA_KEY = import.meta.env.VITE_KMA_SERVICE_KEY;
export const AIRKOREA_KEY = import.meta.env.VITE_AIRKOREA_SERVICE_KEY;
// data.go.kr은 계정당 키 1개라, 미지정 시 기상청 단기예보 키를 재사용해요.
export const LIVING_INDEX_KEY =
  import.meta.env.VITE_LIVING_INDEX_SERVICE_KEY || KMA_KEY;
export const KMA_WARNING_KEY =
  import.meta.env.VITE_KMA_WARNING_SERVICE_KEY || KMA_KEY;

export const KMA_BASE = import.meta.env.DEV
  ? "/kma/1360000/VilageFcstInfoService_2.0"
  : "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0";

export const AIRKOREA_BASE = import.meta.env.DEV
  ? "/airkorea/B552584/ArpltnInforInqireSvc"
  : "https://apis.data.go.kr/B552584/ArpltnInforInqireSvc";

export const LIVING_INDEX_BASE = import.meta.env.DEV
  ? "/living/1360000/LivingWthrIdxServiceV4"
  : "https://apis.data.go.kr/1360000/LivingWthrIdxServiceV4";

export const KMA_WARNING_BASE = import.meta.env.DEV
  ? "/warning/1360000/WthrWrnInfoService"
  : "https://apis.data.go.kr/1360000/WthrWrnInfoService";

/** 기상청 키가 있으면 실데이터 모드로 동작해요. 없으면 목데이터 폴백. */
export const hasLiveWeatherKey = Boolean(KMA_KEY);
export const hasLivingIndexKey = Boolean(LIVING_INDEX_KEY);
export const hasWarningKey = Boolean(KMA_WARNING_KEY);
