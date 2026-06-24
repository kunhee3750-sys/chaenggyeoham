// 전국 행정동 + 기상청 격자(nx,ny) 데이터 생성기.
// 소스: vuski/admdongkor 최신본(행정동 경계 GeoJSON, 전국 1파일). 잘 관리되어 최신 행정동 포함.
// 각 행정동의 중심좌표(꼭짓점 평균)를 기상청 LCC DFS로 격자(nx,ny)로 변환해요.
import { mkdirSync, writeFileSync } from "node:fs";

const VER = "ver20260401";

function latLonToGrid(lat, lon) {
  const RE = 6371.00877, GRID = 5.0, SLAT1 = 30.0, SLAT2 = 60.0;
  const OLON = 126.0, OLAT = 38.0, XO = 43, YO = 136, D = Math.PI / 180;
  const re = RE / GRID, s1 = SLAT1 * D, s2 = SLAT2 * D, ol = OLON * D, oa = OLAT * D;
  let sn = Math.tan(Math.PI * 0.25 + s2 * 0.5) / Math.tan(Math.PI * 0.25 + s1 * 0.5);
  sn = Math.log(Math.cos(s1) / Math.cos(s2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + s1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(s1)) / sn;
  let ro = Math.tan(Math.PI * 0.25 + oa * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);
  let ra = Math.tan(Math.PI * 0.25 + lat * D * 0.5);
  ra = (re * sf) / Math.pow(ra, sn);
  let th = lon * D - ol;
  if (th > Math.PI) th -= 2 * Math.PI;
  if (th < -Math.PI) th += 2 * Math.PI;
  th *= sn;
  return {
    nx: Math.floor(ra * Math.sin(th) + XO + 0.5),
    ny: Math.floor(ro - ra * Math.cos(th) + YO + 0.5),
  };
}

function toAirSido(name) {
  const m = [
    ["서울", "서울"], ["부산", "부산"], ["대구", "대구"], ["인천", "인천"],
    ["광주", "광주"], ["대전", "대전"], ["울산", "울산"], ["세종", "세종"],
    ["경기", "경기"], ["강원", "강원"], ["충청북", "충북"], ["충북", "충북"],
    ["충청남", "충남"], ["충남", "충남"], ["전라북", "전북"], ["전북", "전북"],
    ["전라남", "전남"], ["전남", "전남"], ["경상북", "경북"], ["경북", "경북"],
    ["경상남", "경남"], ["경남", "경남"], ["제주", "제주"],
  ];
  for (const [k, v] of m) if (name.includes(k)) return v;
  return "";
}

function centroid(geometry) {
  let sx = 0, sy = 0, n = 0;
  const walk = (arr) => {
    if (typeof arr[0] === "number") { sx += arr[0]; sy += arr[1]; n++; }
    else for (const a of arr) walk(a);
  };
  walk(geometry.coordinates);
  return [sx / n, sy / n];
}

const headers = { "User-Agent": "chaenggyeoham-build", Accept: "application/vnd.github+json" };

console.log(`[1/3] ${VER} geojson 메타...`);
const meta = await (
  await fetch(`https://api.github.com/repos/vuski/admdongkor/contents/${VER}`, { headers })
).json();
const file = meta.find((f) => f.name.endsWith(".geojson"));
console.log(`  ${file.name} (${(file.size / 1024 / 1024).toFixed(1)}MB) 다운로드...`);
const gj = await (await fetch(file.download_url)).json();
console.log(`  features ${gj.features.length}`);

// 좌표계 확인 (한국 WGS84 경위도 범위)
const [tx, ty] = centroid(gj.features[0].geometry);
const isWgs84 = tx > 123 && tx < 133 && ty > 32 && ty < 40;
console.log(`  첫 중심 [${tx.toFixed(2)}, ${ty.toFixed(2)}] → ${isWgs84 ? "WGS84 OK" : "투영좌표(중단)"}`);
if (!isWgs84) throw new Error("좌표계가 WGS84가 아님 — 변환 로직 필요");

console.log("[2/3] 행정동 → 격자 변환...");
const sidoMap = new Map(); // sidonm -> Map(sggnm -> Map(dong -> {name,nx,ny}))
for (const feat of gj.features) {
  const p = feat.properties;
  const sidonm = p.sidonm;
  const gu = p.sggnm;
  const dong = p.adm_nm.replace(`${p.sidonm} ${p.sggnm} `, "").trim();
  const [lon, lat] = centroid(feat.geometry);
  const { nx, ny } = latLonToGrid(lat, lon);
  if (!sidoMap.has(sidonm)) sidoMap.set(sidonm, new Map());
  const gm = sidoMap.get(sidonm);
  if (!gm.has(gu)) gm.set(gu, new Map());
  const dm = gm.get(gu);
  if (!dm.has(dong)) dm.set(dong, { name: dong, nx, ny });
}

const order = ["서울","부산","대구","인천","광주","대전","울산","세종","경기","강원","충북","충남","전북","전남","경북","경남","제주"];
const out = [...sidoMap.entries()]
  .map(([name, gm]) => ({
    name,
    sido: toAirSido(name),
    sigungu: [...gm.entries()].map(([gn, dm]) => ({
      name: gn,
      dong: [...dm.values()].sort((a, b) => a.name.localeCompare(b.name, "ko")),
    })),
  }))
  .sort((a, b) => order.indexOf(a.sido) - order.indexOf(b.sido));

mkdirSync(new URL("../src/data/", import.meta.url), { recursive: true });
writeFileSync(new URL("../src/data/regions.json", import.meta.url), JSON.stringify(out));

const gu = out.reduce((a, s) => a + s.sigungu.length, 0);
const dong = out.reduce((a, s) => a + s.sigungu.reduce((x, g) => x + g.dong.length, 0), 0);
console.log(`[3/3] 완료: 시도 ${out.length}, 시군구 ${gu}, 행정동 ${dong}`);
// 검증: 대전 서구 도안동
const dj = out.find((s) => s.name.includes("대전"))?.sigungu.find((g) => g.name === "서구");
console.log(`  대전 서구 ${dj?.dong.length}개, 도안동:`, dj?.dong.find((d) => d.name.includes("도안")) ?? "없음");
