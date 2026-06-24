/// <reference types="vite/client" />

declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}

interface ImportMetaEnv {
  /** 공공데이터포털 기상청 단기예보 서비스키 (디코딩된 일반 인증키) */
  readonly VITE_KMA_SERVICE_KEY?: string;
  /** 공공데이터포털 에어코리아 서비스키 (디코딩된 일반 인증키) */
  readonly VITE_AIRKOREA_SERVICE_KEY?: string;
  /** 기상청 생활기상지수 서비스키 (비우면 기상청 키 재사용) */
  readonly VITE_LIVING_INDEX_SERVICE_KEY?: string;
  /** 기상청 기상특보 서비스키 (비우면 기상청 키 재사용) */
  readonly VITE_KMA_WARNING_SERVICE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
