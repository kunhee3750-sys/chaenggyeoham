import { Badge, Button, Loader, SegmentedControl, Top } from "@toss/tds-mobile";
import { useMemo, useState } from "react";
import { getCurrentLocation } from "./api/geolocation";
import { useWeather } from "./api/useWeather";
import "./App.css";
import { DetailScreen } from "./components/DetailScreen";
import { NotificationSheet } from "./components/NotificationSheet";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { PreferencesSheet } from "./components/PreferencesSheet";
import { RegionPicker } from "./components/RegionPicker";
import { DEFAULT_LOCATION, type AppLocation } from "./config/locations";
import { pmLabel, uvLabel } from "./domain/labels";
import { shareCard } from "./share/shareCard";
import { useNotificationSettings } from "./state/useNotificationSettings";
import { usePreferences } from "./state/usePreferences";
import {
  evaluateWeather,
  pickRepresentative,
  pickSecondary,
} from "./domain/evaluate";
import { pickMention } from "./domain/mentions";
import { MOCK_SCENARIOS } from "./domain/mockWeather";

const ACCENT = "#F5A623";

function App() {
  const [location, setLocation] = useState<AppLocation>(DEFAULT_LOCATION);
  const [view, setView] = useState<"main" | "detail">("main");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [onboarded, setOnboarded] = useState(() => {
    try {
      return localStorage.getItem("chaenggyeoham.onboarded") === "1";
    } catch {
      return false;
    }
  });
  const { prefs, setPref } = usePreferences();
  const { settings: notif, update: updateNotif } = useNotificationSettings();

  const completeOnboarding = () => {
    try {
      localStorage.setItem("chaenggyeoham.onboarded", "1");
    } catch {
      // 무시
    }
    setOnboarded(true);
  };
  const { data, loading, error } = useWeather(location);
  const isMock = data.source === "mock";

  const handleUseCurrentLocation = async () => {
    try {
      setLocation(await getCurrentLocation());
      setSheetOpen(false);
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "위치를 가져오지 못했어요");
    }
  };

  // 목 모드(키 없음)에서는 시나리오 토글로 UI를 확인할 수 있어요.
  const [scenarioId, setScenarioId] = useState(MOCK_SCENARIOS[0].id);
  const mockScenario =
    MOCK_SCENARIOS.find((s) => s.id === scenarioId) ?? MOCK_SCENARIOS[0];

  const weather = isMock ? mockScenario.snapshot : data.snapshot;
  const hourly = isMock ? mockScenario.hourly : data.hourly;

  const recs = useMemo(
    () => evaluateWeather(weather, prefs),
    [weather, prefs],
  );
  const representative = pickRepresentative(recs);
  const secondary = pickSecondary(recs);

  const daySeed = new Date().getDate();
  const mention = pickMention(representative.meta.key, daySeed);

  const handleShare = async () => {
    try {
      await shareCard({
        regionName: location.regionName,
        emoji:
          representative.meta.key === "clear"
            ? "🐹"
            : `🐹${representative.meta.emoji}`,
        mention,
        label: representative.meta.label,
        tempC: weather.tempC,
        items: representative.meta.items,
      });
    } catch (e) {
      // 사용자가 공유 시트를 닫은 경우(AbortError)는 무시
      if ((e as Error)?.name !== "AbortError") {
        window.alert("공유에 실패했햄 😢 다시 해볼래?");
      }
    }
  };

  if (!onboarded) {
    return (
      <OnboardingScreen
        location={location}
        setLocation={setLocation}
        prefs={prefs}
        setPref={setPref}
        notif={notif}
        updateNotif={updateNotif}
        onComplete={completeOnboarding}
      />
    );
  }

  if (loading) {
    return (
      <div>
        <Top title={<Top.TitleParagraph size={22}>챙겨햄 🐹</Top.TitleParagraph>} />
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <Loader size="medium" label="오늘 날씨 챙기는 중이햄..." />
        </div>
      </div>
    );
  }

  if (view === "detail") {
    return (
      <DetailScreen
        weather={weather}
        hourly={hourly}
        recs={recs}
        onBack={() => setView("main")}
      />
    );
  }

  return (
    <div style={{ paddingBottom: "100px" }}>
      <Top
        title={<Top.TitleParagraph size={22}>챙겨햄 🐹</Top.TitleParagraph>}
        right={
          isMock ? (
            <Badge size="small" color="yellow" variant="weak">
              예시 데이터
            </Badge>
          ) : (
            <Badge size="small" color="green" variant="fill">
              실시간
            </Badge>
          )
        }
      />

      {/* 지역 선택(4.3) + 취향 설정(4.6) 진입 */}
      <div
        style={{
          padding: "0 24px 4px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setSheetOpen(true)}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            font: "inherit",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <span style={{ fontWeight: 700, color: "#333" }}>
            📍 {location.regionName}
          </span>
          <span style={{ color: "#8B95A1", fontSize: "14px" }}>변경 ▾</span>
        </button>
        <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
          <button
            onClick={() => setNotifOpen(true)}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              font: "inherit",
              cursor: "pointer",
              color: "#4E5968",
              fontSize: "14px",
            }}
          >
            {notif.enabled
              ? `🔔 ${String(notif.hour).padStart(2, "0")}:${String(notif.minute).padStart(2, "0")}`
              : "🔔 알림"}
          </button>
          <button
            onClick={() => setPrefsOpen(true)}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              font: "inherit",
              cursor: "pointer",
              color: "#4E5968",
              fontSize: "14px",
            }}
          >
            ⚙️ 취향
          </button>
        </div>
      </div>

      {/* 목 모드 전용 시나리오 토글 (실데이터 연결 시 자동 숨김) */}
      {isMock && (
        <div style={{ padding: "0 24px 8px" }}>
          <SegmentedControl
            value={scenarioId}
            onChange={(v) => setScenarioId(v)}
            alignment="fluid"
          >
            {MOCK_SCENARIOS.map((s) => (
              <SegmentedControl.Item key={s.id} value={s.id}>
                {s.title}
              </SegmentedControl.Item>
            ))}
          </SegmentedControl>
        </div>
      )}

      {/* 대표 일러스트 (플레이스홀더: 햄스터 + 아이템 이모지) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          padding: "16px 24px 8px",
        }}
      >
        <div
          style={{
            fontSize: "96px",
            lineHeight: 1.1,
            animation: "bob 2s ease-in-out infinite",
          }}
          aria-label={representative.meta.items.join(", ") || "맑음"}
        >
          {representative.meta.key === "clear"
            ? "🐹"
            : `🐹${representative.meta.emoji}`}
        </div>
        <p
          style={{
            fontSize: "20px",
            fontWeight: 700,
            textAlign: "center",
            margin: 0,
            color: "#333",
          }}
        >
          {mention}
        </p>
        {representative.meta.items.length > 0 && (
          <p style={{ margin: 0, color: ACCENT, fontWeight: 700 }}>
            ✍️ {representative.meta.label}
          </p>
        )}
      </div>

      {/* 보조 아이콘들 (정적) */}
      {secondary.length > 0 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "16px",
            flexWrap: "wrap",
            padding: "8px 24px",
          }}
        >
          {secondary.map((r) => (
            <div
              key={r.meta.key}
              style={{ textAlign: "center", fontSize: "13px", color: "#666" }}
            >
              <div style={{ fontSize: "32px" }}>{r.meta.emoji}</div>
              <div>{r.meta.items[0] ?? r.meta.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* 핵심 날씨 정보 */}
      <div
        style={{
          margin: "16px 24px",
          padding: "16px",
          borderRadius: "16px",
          backgroundColor: "#F7F8FA",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
        }}
      >
        <WeatherStat label="현재" value={`${weather.tempC}°`} />
        <WeatherStat label="체감" value={`${weather.feelsLikeC}°`} />
        <WeatherStat
          label="최고/최저"
          value={`${weather.tempMaxC}° / ${weather.tempMinC}°`}
        />
        <WeatherStat label="강수확률" value={`${weather.rainProbability}%`} />
        <WeatherStat label="미세먼지" value={pmLabel(weather.pm)} />
        <WeatherStat label="자외선" value={uvLabel(weather.uvIndex)} />
      </div>

      {/* 시간별 예보 */}
      <div style={{ padding: "0 24px" }}>
        <p style={{ fontWeight: 700, margin: "0 0 8px", color: "#333" }}>
          시간별 예보
        </p>
        <div style={{ display: "flex", gap: "12px", overflowX: "auto" }}>
          {hourly.map((h, i) => (
            <div
              key={i}
              style={{
                flex: "0 0 auto",
                textAlign: "center",
                fontSize: "13px",
                color: "#555",
                minWidth: "44px",
              }}
            >
              <div>{h.hour}시</div>
              <div style={{ fontSize: "18px" }}>
                {h.rainMmPerH > 0 ? "🌧️" : "🌤️"}
              </div>
              <div style={{ fontWeight: 700 }}>{h.tempC}°</div>
              <div style={{ color: "#3182f6" }}>{h.rainProbability}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* 상세 날씨 진입 (명세서 5.2) */}
      <div style={{ padding: "16px 24px 0" }}>
        <button
          onClick={() => setView("detail")}
          style={{
            width: "100%",
            background: "#F7F8FA",
            border: "none",
            borderRadius: "12px",
            padding: "14px",
            font: "inherit",
            color: "#4E5968",
            cursor: "pointer",
          }}
        >
          오늘 날씨 자세히 보기 →
        </button>
      </div>

      {/* 공유 버튼 (명세서 4.5) */}
      <div style={{ padding: "24px" }}>
        <Button display="full" onClick={handleShare}>
          오늘의 추천 공유하기
        </Button>
        {error && (
          <p style={{ fontSize: "12px", color: "#B0B8C1", margin: "8px 0 0" }}>
            실시간 날씨를 못 불러와서 예시 데이터를 보여주고 있어요. ({error})
          </p>
        )}
      </div>

      <RegionPicker
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSelect={(loc) => {
          setLocation(loc);
          setSheetOpen(false);
        }}
        onUseCurrentLocation={handleUseCurrentLocation}
      />

      <PreferencesSheet
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        prefs={prefs}
        onChange={setPref}
      />

      <NotificationSheet
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        settings={notif}
        onChange={updateNotif}
      />
    </div>
  );
}

function WeatherStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "#8B95A1" }}>{label}</span>
      <span style={{ fontWeight: 700, color: "#333" }}>{value}</span>
    </div>
  );
}

export default App;
