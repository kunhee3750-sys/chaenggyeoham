// 일회성 검증 스크립트: .env.local의 키로 실제 data.go.kr API를 호출해봐요.
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);
const KMA = env.VITE_KMA_SERVICE_KEY;
const AIR = env.VITE_AIRKOREA_SERVICE_KEY;

function latLonToGrid(lat, lon) {
  const RE = 6371.00877,
    GRID = 5.0,
    SLAT1 = 30.0,
    SLAT2 = 60.0,
    OLON = 126.0,
    OLAT = 38.0,
    XO = 43,
    YO = 136,
    D = Math.PI / 180;
  const re = RE / GRID,
    s1 = SLAT1 * D,
    s2 = SLAT2 * D,
    ol = OLON * D,
    oa = OLAT * D;
  let sn =
    Math.tan(Math.PI * 0.25 + s2 * 0.5) / Math.tan(Math.PI * 0.25 + s1 * 0.5);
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
function baseDT(now = new Date()) {
  const times = [2, 5, 8, 11, 14, 17, 20, 23];
  const d = new Date(now.getTime() - 10 * 60000);
  let base = -1;
  for (const t of times) if (t <= d.getHours()) base = t;
  if (base === -1) {
    d.setDate(d.getDate() - 1);
    base = 23;
  }
  const p = (n) => String(n).padStart(2, "0");
  return {
    baseDate: `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`,
    baseTime: `${p(base)}00`,
  };
}

const { nx, ny } = latLonToGrid(37.5172, 127.0473);
const { baseDate, baseTime } = baseDT();
console.log(`[KMA] nx=${nx} ny=${ny} base=${baseDate} ${baseTime}`);

const kp = new URLSearchParams({
  serviceKey: KMA,
  pageNo: "1",
  numOfRows: "1000",
  dataType: "JSON",
  base_date: baseDate,
  base_time: baseTime,
  nx: String(nx),
  ny: String(ny),
});
try {
  const r = await fetch(
    `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?${kp}`,
  );
  const t = await r.text();
  let j;
  try {
    j = JSON.parse(t);
  } catch {
    console.log(`[KMA] http ${r.status} — JSON 아님(키/요청 오류):`, t.slice(0, 200));
    j = null;
  }
  if (j) {
    const h = j.response?.header;
    const items = j.response?.body?.items?.item ?? [];
    console.log(`[KMA] http ${r.status} resultCode=${h?.resultCode} (${h?.resultMsg}) items=${items.length}`);
    console.log(`[KMA] 샘플: TMP=${items.find((i) => i.category === "TMP")?.fcstValue}° POP=${items.find((i) => i.category === "POP")?.fcstValue}% PCP=${items.find((i) => i.category === "PCP")?.fcstValue}`);
  }
} catch (e) {
  console.log("[KMA] 호출 실패:", e.message);
}

const ap = new URLSearchParams({
  serviceKey: AIR,
  returnType: "json",
  numOfRows: "100",
  pageNo: "1",
  sidoName: "서울",
  ver: "1.0",
});
try {
  const r = await fetch(
    `https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty?${ap}`,
  );
  const t = await r.text();
  let j;
  try {
    j = JSON.parse(t);
  } catch {
    console.log(`[AIR] http ${r.status} — JSON 아님:`, t.slice(0, 200));
    j = null;
  }
  if (j) {
    const h = j.response?.header;
    const items = j.response?.body?.items ?? [];
    console.log(`[AIR] http ${r.status} resultCode=${h?.resultCode} (${h?.resultMsg}) stations=${items.length}`);
    console.log(`[AIR] 샘플: ${items[0]?.stationName} pm25Grade=${items[0]?.pm25Grade} pm10Grade=${items[0]?.pm10Grade}`);
  }
} catch (e) {
  console.log("[AIR] 호출 실패:", e.message);
}

const p2 = (n) => String(n).padStart(2, "0");
const today = `${new Date().getFullYear()}${p2(new Date().getMonth() + 1)}${p2(new Date().getDate())}`;
const yday = (() => {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
})();

// --- 생활기상지수: 자외선지수 (버전별 경로 실측) ---
const LIVING = env.VITE_LIVING_INDEX_SERVICE_KEY || KMA;
const uvTime = `${today}${new Date().getHours() >= 18 ? "18" : "06"}`;
for (const [svc, op] of [
  ["LivingWthrIdxServiceV4", "getUVIdxV4"],
  ["LivingWthrIdxServiceV3", "getUVIdxV3"],
  ["LivingWthrIdxServiceV2", "getUVIdxV2"],
]) {
  const lp = new URLSearchParams({
    serviceKey: LIVING,
    pageNo: "1",
    numOfRows: "10",
    dataType: "JSON",
    areaNo: "1100000000",
    time: uvTime,
  });
  try {
    const r = await fetch(`https://apis.data.go.kr/1360000/${svc}/${op}?${lp}`);
    const t = await r.text();
    let j;
    try {
      j = JSON.parse(t);
    } catch {
      j = null;
    }
    if (j) {
      const h = j.response?.header;
      const item = j.response?.body?.items?.item?.[0];
      console.log(`[UV ${svc}] http ${r.status} resultCode=${h?.resultCode} (${h?.resultMsg}) h0=${item?.h0 ?? "-"}`);
    } else {
      console.log(`[UV ${svc}] http ${r.status} — ${t.slice(0, 80).replace(/\s+/g, " ")}`);
    }
  } catch (e) {
    console.log(`[UV ${svc}] 호출 실패:`, e.message);
  }
}

// --- 기상특보 목록 (비우면 기상청 키 재사용) ---
const WARN = env.VITE_KMA_WARNING_SERVICE_KEY || KMA;
const wp = new URLSearchParams({
  serviceKey: WARN,
  pageNo: "1",
  numOfRows: "10",
  dataType: "JSON",
  stnId: "108",
  fromTmFc: yday,
  toTmFc: today,
});
try {
  const r = await fetch(
    `https://apis.data.go.kr/1360000/WthrWrnInfoService/getWthrWrnList?${wp}`,
  );
  const t = await r.text();
  let j;
  try {
    j = JSON.parse(t);
  } catch {
    j = null;
  }
  if (j) {
    const h = j.response?.header;
    console.log(`[특보] http ${r.status} resultCode=${h?.resultCode} (${h?.resultMsg})`);
  } else {
    console.log(`[특보] http ${r.status} — ${t.slice(0, 120)}`);
  }
} catch (e) {
  console.log("[특보] 호출 실패:", e.message);
}
