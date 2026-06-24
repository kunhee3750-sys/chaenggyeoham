// 아침 알림 설정(on/off·시간)을 localStorage에 저장하는 훅. 명세서 4.4/5.4.
// 실제 푸시 발송은 출시 후 앱인토스 푸시 + 서버 스케줄링으로 연동돼요(여기선 설정만 보관).

import { useEffect, useState } from "react";

export interface NotificationSettings {
  enabled: boolean;
  hour: number; // 0~23
  minute: number; // 0~59
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: false,
  hour: 7,
  minute: 0,
};

const STORAGE_KEY = "chaenggyeoham.notif";

function load(): NotificationSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // 무시
  }
  return DEFAULT_SETTINGS;
}

export function useNotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // 무시
    }
  }, [settings]);

  const update = (patch: Partial<NotificationSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  return { settings, update };
}
