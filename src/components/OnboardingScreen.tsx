// 첫 실행 온보딩. 환영 → 위치 → 취향 → 알림 → 시작. 명세서 5.7.
// (토스 로그인 단계는 출시 시 앱인토스 SDK로 앞단에 추가 예정)
import { Button, Switch } from "@toss/tds-mobile";
import { useState } from "react";
import { getCurrentLocation } from "../api/geolocation";
import type { AppLocation } from "../config/locations";
import type { UserPreferences } from "../domain/types";
import type { NotificationSettings } from "../state/useNotificationSettings";
import { RegionPicker } from "./RegionPicker";

interface Props {
  location: AppLocation;
  setLocation: (loc: AppLocation) => void;
  prefs: UserPreferences;
  setPref: (key: keyof UserPreferences, value: boolean) => void;
  notif: NotificationSettings;
  updateNotif: (patch: Partial<NotificationSettings>) => void;
  onComplete: () => void;
}

const PREF_ITEMS: Array<{ key: keyof UserPreferences; label: string }> = [
  { key: "coldSensitive", label: "추위 잘 탐" },
  { key: "heatSensitive", label: "더위 잘 탐" },
  { key: "umbrellaPerson", label: "우산 꼭 챙기는 편" },
  { key: "pollenAllergy", label: "꽃가루 알레르기 있음" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const TOTAL = 4;

export function OnboardingScreen({
  location,
  setLocation,
  prefs,
  setPref,
  notif,
  updateNotif,
  onComplete,
}: Props) {
  const [step, setStep] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleCurrentLocation = async () => {
    try {
      setLocation(await getCurrentLocation());
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "위치를 가져오지 못했어요");
    }
  };

  const next = () => (step < TOTAL - 1 ? setStep(step + 1) : onComplete());

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* 건너뛰기 */}
      <div style={{ textAlign: "right", padding: "12px 20px", minHeight: "20px" }}>
        {step < TOTAL - 1 && (
          <button
            onClick={onComplete}
            style={{
              background: "none",
              border: "none",
              color: "#B0B8C1",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            건너뛰기
          </button>
        )}
      </div>

      {/* 단계 표시 */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "6px",
          marginBottom: "8px",
        }}
      >
        {Array.from({ length: TOTAL }).map((_, i) => (
          <span
            key={i}
            style={{
              width: i === step ? "20px" : "6px",
              height: "6px",
              borderRadius: "3px",
              background: i === step ? "#F5A623" : "#E5E8EB",
              transition: "all .2s",
            }}
          />
        ))}
      </div>

      <div style={{ flex: 1, padding: "20px 28px" }}>
        {step === 0 && (
          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <div style={{ fontSize: "96px" }}>🐹</div>
            <h1 style={{ fontSize: "24px", color: "#333" }}>
              안녕! 나는 챙겨햄이햄
            </h1>
            <p style={{ color: "#4E5968", lineHeight: 1.6 }}>
              오늘 날씨 보고 뭐 챙길지 알려줄게.
              <br />
              잠깐 설정 좀 하고 가햄!
            </p>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 style={{ fontSize: "22px", color: "#333" }}>
              어디 날씨를 볼까햄?
            </h2>
            <p style={{ color: "#8B95A1" }}>
              현재 위치를 쓰거나 지역을 직접 고를 수 있햄
            </p>
            <div
              style={{
                margin: "16px 0",
                padding: "14px",
                borderRadius: "12px",
                background: "#F7F8FA",
                fontWeight: 700,
                color: "#333",
              }}
            >
              📍 {location.regionName}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Button display="full" variant="weak" onClick={handleCurrentLocation}>
                📍 현재 위치 사용
              </Button>
              <Button
                display="full"
                variant="weak"
                onClick={() => setPickerOpen(true)}
              >
                지역 직접 고르기
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 style={{ fontSize: "22px", color: "#333" }}>
              넌 어떤 스타일이햄?
            </h2>
            <p style={{ color: "#8B95A1" }}>나중에 언제든 바꿀 수 있햄</p>
            <div style={{ marginTop: "12px" }}>
              {PREF_ITEMS.map((it) => (
                <div
                  key={it.key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 0",
                    borderBottom: "1px solid #F2F4F6",
                  }}
                >
                  <span style={{ fontWeight: 700, color: "#333" }}>
                    {it.label}
                  </span>
                  <Switch
                    checked={prefs[it.key]}
                    onChange={(_, checked) => setPref(it.key, checked)}
                    aria-label={it.label}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 style={{ fontSize: "22px", color: "#333" }}>
              아침에 깨워줄까햄?
            </h2>
            <p style={{ color: "#8B95A1" }}>
              매일 아침, 오늘 뭐 챙길지 알려줄게
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 0",
              }}
            >
              <span style={{ fontWeight: 700, color: "#333" }}>아침 알림</span>
              <Switch
                checked={notif.enabled}
                onChange={(_, checked) => updateNotif({ enabled: checked })}
                aria-label="아침 알림"
              />
            </div>
            {notif.enabled && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ color: "#4E5968" }}>알림 시간</span>
                <input
                  type="time"
                  value={`${pad(notif.hour)}:${pad(notif.minute)}`}
                  onChange={(e) => {
                    const [h, m] = e.target.value.split(":").map(Number);
                    updateNotif({ hour: h || 0, minute: m || 0 });
                  }}
                  style={{
                    fontSize: "16px",
                    padding: "6px 10px",
                    border: "1px solid #E5E8EB",
                    borderRadius: "8px",
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ padding: "16px 24px 32px" }}>
        <Button display="full" onClick={next}>
          {step === TOTAL - 1 ? "챙겨햄 시작하기 🐹" : "다음"}
        </Button>
      </div>

      <RegionPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(loc) => {
          setLocation(loc);
          setPickerOpen(false);
        }}
        onUseCurrentLocation={() => {
          handleCurrentLocation();
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
