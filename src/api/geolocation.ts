// 현위치(GPS) 조회. 토스 웹뷰/브라우저 모두에서 동작하는 navigator.geolocation 사용.
// 위경도만 얻으므로 regionName은 "현재 위치", sido는 비움(미세먼지는 sido 있을 때만 조회).
// TODO: 역지오코딩으로 행정구역/sido 채우면 현위치 미세먼지도 표시 가능.

import type { AppLocation } from "../config/locations";
import { latLonToGrid } from "./grid";

export function getCurrentLocation(): Promise<AppLocation> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      reject(new Error("이 환경에선 위치 기능을 쓸 수 없어요"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { nx, ny } = latLonToGrid(
          pos.coords.latitude,
          pos.coords.longitude,
        );
        resolve({ regionName: "현재 위치", sido: "", nx, ny });
      },
      (err) => reject(new Error(err.message || "위치 권한이 거부됐어요")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  });
}
