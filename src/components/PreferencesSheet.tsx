// 취향 설정 시트. 토글 하나하나가 추천 임계치에 즉시 반영돼요. 명세서 4.6.
import { BottomSheet, ListRow, Switch } from "@toss/tds-mobile";
import type { UserPreferences } from "../domain/types";

interface Props {
  open: boolean;
  onClose: () => void;
  prefs: UserPreferences;
  onChange: (key: keyof UserPreferences, value: boolean) => void;
}

const ITEMS: Array<{
  key: keyof UserPreferences;
  title: string;
  desc: string;
}> = [
  {
    key: "coldSensitive",
    title: "추위 잘 탐",
    desc: "조금만 쌀쌀해도 겉옷 챙기라고 함",
  },
  {
    key: "heatSensitive",
    title: "더위 잘 탐",
    desc: "조금만 더워도 시원하게 챙기라고 함",
  },
  {
    key: "umbrellaPerson",
    title: "우산 꼭 챙기는 편",
    desc: "비 안 와도 강수확률 높으면 우산 알려줌",
  },
  {
    key: "pollenAllergy",
    title: "꽃가루 알레르기 있음",
    desc: "봄에 꽃가루 마스크 챙기라고 함",
  },
];

export function PreferencesSheet({ open, onClose, prefs, onChange }: Props) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      header={<BottomSheet.Header>취향 설정 🐹</BottomSheet.Header>}
    >
      <div style={{ paddingBottom: "16px" }}>
        {ITEMS.map((it) => (
          <ListRow
            key={it.key}
            contents={
              <ListRow.Texts type="2RowTypeA" top={it.title} bottom={it.desc} />
            }
            right={
              <Switch
                checked={prefs[it.key]}
                onChange={(_, checked) => onChange(it.key, checked)}
                aria-label={it.title}
              />
            }
          />
        ))}
      </div>
    </BottomSheet>
  );
}
