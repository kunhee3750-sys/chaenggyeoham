# 챙겨햄 개발 진행 상황

> 날씨에 맞춰 "뭘 챙겨야 하는지"를 슬픈 햄스터 마스코트로 알려주는 **앱인토스(Apps in Toss) 미니앱**
> 최종 업데이트: 2026-06-24

- 저장소: https://github.com/kunhee3750-sys/chaenggyeoham
- 요구사항 명세서: `../앱인토스_날씨미니앱_요구사항명세서.md`

---

## ✅ 완료된 작업

### 1. 개발 환경
- Node.js v24.17.0 (winget 설치)
- `create-ait-app`으로 스캐폴딩 — **Granite 기반, Vite + React 18, TDS(토스 디자인 시스템), Claude 스킬 문서 포함**
- 실행: `npm run dev` (vite dev, 포트 5173)

### 2. 날씨 추천 엔진 (`src/domain/`)
- `types.ts` — 날씨 조건/우선순위/개인화 타입
- `conditions.ts` — 20종 상황 → 아이템·일러스트(이모지)·손글씨 라벨 카탈로그
- `evaluate.ts` — **기상청 강수강도 표준 등급** + **우선순위(안전 ▸ 보건 ▸ 보온/보냉 ▸ 보조)** + 개인화 보정
- `mentions.ts` — **병맛 반말 "~햄" 멘트 풀**(중간 수위, 상황별 3개 + 푸시용)
- `mockWeather.ts` — API 키 없을 때 폴백용 목데이터
- `labels.ts` — 표시용 라벨(미세먼지·자외선·특보)

### 3. 실시간 날씨 API 연동 (`src/api/`)
- `grid.ts` — 위경도 → 기상청 격자(nx,ny) LCC DFS 변환
- `kma.ts` — **기상청 단기예보**(기온·체감·강수·눈·바람·습도) 파싱
- `airkorea.ts` — **에어코리아 미세먼지** 등급
- `weather.ts` — 오케스트레이터 (**키 없으면 목데이터 자동 폴백**)
- `useWeather.ts` — React 훅
- `geolocation.ts` — 현위치(GPS)
- dev CORS는 vite 프록시(`/kma`, `/airkorea` 등)로 우회

### 4. 전국 지역 데이터 (`src/data/regions.json`)
- **17개 시도 · 255개 시군구 · 3,558개 행정동** (격자 좌표 포함)
- `scripts/build-regions.mjs`로 생성 (vuski/admdongkor 최신본 ver20260401, WGS84 → 격자 변환)
- 최신본이라 도안동 등 최근 신설 행정동까지 포함

### 5. 화면 (명세서 5장 — 전부 완료)
| 화면 | 파일 | 상태 |
|------|------|------|
| 메인(홈) | `App.tsx` | ✅ 대표 일러스트·멘트·날씨·시간별예보·공유 |
| 상세 날씨 | `components/DetailScreen.tsx` | ✅ 추천 전체·시간별·대기/생활지수 |
| 지역 설정 | `components/RegionPicker.tsx` | ✅ 시도→시군구→읍면동 + 현위치 |
| 취향 설정 | `components/PreferencesSheet.tsx` | ✅ 추위/더위/우산/꽃가루 (localStorage) |
| 알림 설정 | `components/NotificationSheet.tsx` | ✅ on/off·시간·멘트 미리보기 (설정 저장만) |
| 온보딩 | `components/OnboardingScreen.tsx` | ✅ 환영→위치→취향→알림 (첫 실행) |

### 6. 공유 기능 (`src/share/shareCard.ts`)
- Canvas로 **오늘의 추천 이미지 생성**(마스코트·멘트·라벨·날짜·지역)
- Web Share API(카톡·인스타) → 미지원 시 PNG 다운로드 폴백

### 7. 버전 관리
- `git init` + `.gitignore`(.env.local·node_modules 제외) + GitHub 푸시 완료

---

## 🔑 API 키 상태 (data.go.kr, 계정당 키 1개 공용 / `.env.local`)
- ✅ 기상청 단기예보 — 실시간 작동
- ✅ 에어코리아 미세먼지 — 실시간 작동
- ✅ 기상청 기상특보 — 키 검증됨 (아직 코드 미연동)
- ⚠️ 기상청 생활기상지수(3.0/V3) — 키 권한 OK, 자외선 파라미터(areaNo/time) 튜닝 필요

---

## ⬜ 다음 할 일

### 기능 마무리
- [ ] **기상특보 통합** — `getWthrWrnList` 파싱 → `snapshot.advisory` 실데이터화 (현재는 임계치 휴리스틱)
- [ ] **자외선(생활기상지수 V3) 통합** — `getUVIdxV3` areaNo/time 맞춰 `snapshot.uvIndex` 채우기 (현재 0)
- [ ] **실제 푸시 발송** — 앱인토스 푸시 + 서버 스케줄링(또는 토스 스마트 발송). 현재는 설정값만 저장
- [ ] **공유 SDK 연동** — 출시 시 앱인토스 share/saveBase64Data로 네이티브 공유

### 디자인
- [ ] **일러스트 제작** — 이모지 플레이스홀더 → AI 생성 + 손보정(슬픈 햄스터 손그림), 40~50종. 라이선스 확인
- [ ] 앱 로고/아이콘 (`granite.config.ts`의 `brand.icon`)

### 출시 준비 (명세서 10장)
- [ ] 사업자등록 (광고·토스 로그인에 필수)
- [ ] 앱인토스 콘솔 가입 + 앱 등록
- [ ] 토스 로그인 연동 (온보딩 맨 앞단)
- [ ] 토스 애즈(광고) 연동
- [ ] 앱 정보 입력(설명·스크린샷·고객센터) → 검토 요청 → 출시

---

## 실행 방법
```bash
cd chaenggyeoham
npm install      # 최초 1회
npm run dev      # http://localhost:5173

# 실시간 날씨를 쓰려면 .env.local에 data.go.kr 키 입력 (.env.example 참고)
# 지역 데이터 갱신: scripts/build-regions.mjs 의 VER 수정 후 node scripts/build-regions.mjs
# API 키 점검: node scripts/verify-api.mjs
```
