// 취향 설정(개인화)을 localStorage에 저장/복원하는 훅. 명세서 4.6.
// 토스 웹뷰/브라우저 모두 localStorage 사용 가능.

import { useEffect, useState } from "react";
import { DEFAULT_PREFERENCES, type UserPreferences } from "../domain/types";

const STORAGE_KEY = "chaenggyeoham.prefs";

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    // 접근 불가/파싱 실패 시 기본값
  }
  return DEFAULT_PREFERENCES;
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<UserPreferences>(loadPreferences);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // 저장 실패는 조용히 무시
    }
  }, [prefs]);

  const setPref = (key: keyof UserPreferences, value: boolean) =>
    setPrefs((prev) => ({ ...prev, [key]: value }));

  return { prefs, setPref };
}
