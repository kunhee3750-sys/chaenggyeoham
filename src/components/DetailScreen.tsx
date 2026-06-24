// 상세 날씨 화면. 명세서 5.2 — 시간별 예보 + 대기/생활지수 상세.
import { Badge, Top } from "@toss/tds-mobile";
import type { ReactNode } from "react";
import type { HourlyForecast } from "../domain/mockWeather";
import { ADVISORY_LABEL, pmLabel, uvLabel } from "../domain/labels";
import type { Recommendation, WeatherSnapshot } from "../domain/types";

interface Props {
  weather: WeatherSnapshot;
  hourly: HourlyForecast[];
  recs: Recommendation[];
  onBack: () => void;
}

export function DetailScreen({ weather, hourly, recs, onBack }: Props) {
  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ padding: "12px 20px 0" }}>
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            font: "inherit",
            cursor: "pointer",
            color: "#4E5968",
            fontSize: "15px",
          }}
        >
          ← 뒤로
        </button>
      </div>

      <Top
        title={<Top.TitleParagraph size={22}>상세 날씨</Top.TitleParagraph>}
        subtitleBottom={
          <Top.SubtitleParagraph size={15}>
            {weather.regionName}
          </Top.SubtitleParagraph>
        }
      />

      {/* 현재 요약 */}
      <div
        style={{
          margin: "8px 24px 16px",
          padding: "20px",
          borderRadius: "16px",
          backgroundColor: "#F7F8FA",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "48px", fontWeight: 800, color: "#333" }}>
          {weather.tempC}°
        </div>
        <div style={{ color: "#4E5968", marginTop: "4px" }}>
          체감 {weather.feelsLikeC}° · 최고 {weather.tempMaxC}° / 최저{" "}
          {weather.tempMinC}°
        </div>
        {weather.advisory && (
          <div style={{ marginTop: "10px" }}>
            <Badge size="medium" color="red" variant="fill">
              {ADVISORY_LABEL[weather.advisory]}
            </Badge>
          </div>
        )}
      </div>

      {/* 오늘 챙길 것 */}
      <Section title="오늘 챙길 것">
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {recs.map((r) => (
            <div
              key={r.meta.key}
              style={{ display: "flex", alignItems: "center", gap: "12px" }}
            >
              <span style={{ fontSize: "28px" }}>{r.meta.emoji}</span>
              <div>
                <div style={{ fontWeight: 700, color: "#333" }}>
                  {r.meta.items.length > 0
                    ? r.meta.items.join(", ")
                    : "특별히 챙길 건 없어요"}
                </div>
                <div style={{ fontSize: "13px", color: "#8B95A1" }}>
                  {r.meta.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 시간별 예보 */}
      <Section title="시간별 예보">
        <div style={{ display: "flex", gap: "14px", overflowX: "auto" }}>
          {hourly.map((h, i) => (
            <div
              key={i}
              style={{
                flex: "0 0 auto",
                textAlign: "center",
                fontSize: "13px",
                color: "#555",
                minWidth: "48px",
              }}
            >
              <div style={{ color: "#8B95A1" }}>{h.hour}시</div>
              <div style={{ fontSize: "20px", margin: "4px 0" }}>
                {h.rainMmPerH > 0 ? "🌧️" : "🌤️"}
              </div>
              <div style={{ fontWeight: 700, color: "#333" }}>{h.tempC}°</div>
              <div style={{ color: "#3182f6" }}>{h.rainProbability}%</div>
              {h.rainMmPerH > 0 && (
                <div style={{ color: "#8B95A1", fontSize: "11px" }}>
                  {h.rainMmPerH}mm
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* 대기 · 생활지수 */}
      <Section title="대기 · 생활지수">
        <IndexRow label="미세먼지" value={pmLabel(weather.pm)} />
        <IndexRow
          label="자외선"
          value={`${uvLabel(weather.uvIndex)} (${weather.uvIndex})`}
        />
        <IndexRow label="습도" value={`${weather.humidity}%`} />
        <IndexRow label="바람" value={`${weather.windMs} m/s`} />
        <IndexRow label="강수확률" value={`${weather.rainProbability}%`} />
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div style={{ padding: "0 24px 20px" }}>
      <p style={{ fontWeight: 700, margin: "0 0 10px", color: "#333" }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function IndexRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: "1px solid #F2F4F6",
      }}
    >
      <span style={{ color: "#8B95A1" }}>{label}</span>
      <span style={{ fontWeight: 700, color: "#333" }}>{value}</span>
    </div>
  );
}
