// 아침 알림 설정 시트. 명세서 4.4/5.4.
import { BottomSheet, ListRow, Switch } from "@toss/tds-mobile";
import type { NotificationSettings } from "../state/useNotificationSettings";

interface Props {
  open: boolean;
  onClose: () => void;
  settings: NotificationSettings;
  onChange: (patch: Partial<NotificationSettings>) => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function NotificationSheet({ open, onClose, settings, onChange }: Props) {
  const timeValue = `${pad(settings.hour)}:${pad(settings.minute)}`;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      header={<BottomSheet.Header>알림 설정 🔔</BottomSheet.Header>}
    >
      <div style={{ paddingBottom: "16px" }}>
        <ListRow
          contents={
            <ListRow.Texts
              type="2RowTypeA"
              top="아침 알림"
              bottom="매일 아침, 오늘 뭐 챙길지 알려줄햄"
            />
          }
          right={
            <Switch
              checked={settings.enabled}
              onChange={(_, checked) => onChange({ enabled: checked })}
              aria-label="아침 알림"
            />
          }
        />

        {settings.enabled && (
          <div
            style={{
              padding: "8px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ color: "#4E5968", fontWeight: 700 }}>알림 시간</span>
            <input
              type="time"
              value={timeValue}
              onChange={(e) => {
                const [h, m] = e.target.value.split(":").map(Number);
                onChange({ hour: h || 0, minute: m || 0 });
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

        <div style={{ padding: "8px 24px 0" }}>
          <div
            style={{
              background: "#F7F8FA",
              borderRadius: "12px",
              padding: "14px",
              color: "#4E5968",
              fontSize: "14px",
            }}
          >
            예시 📩 “굿모닝햄 🐹 오늘 비 온다 우산 챙겨햄 ☔”
          </div>
          <p style={{ fontSize: "12px", color: "#B0B8C1", margin: "8px 0 0" }}>
            * 실제 푸시 발송은 출시 후 앱인토스 푸시 알림으로 연동돼요.
          </p>
        </div>
      </div>
    </BottomSheet>
  );
}
