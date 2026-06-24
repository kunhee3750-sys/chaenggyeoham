// 계층형 지역 선택 (시/도 → 시·군·구 → 읍·면·동). 명세서 4.3 "지역 직접 선택".
import { BottomSheet, ListRow } from "@toss/tds-mobile";
import { useEffect, useState } from "react";
import type { AppLocation } from "../config/locations";
import { REGIONS } from "../data/regions";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (loc: AppLocation) => void;
  onUseCurrentLocation: () => void;
}

export function RegionPicker({
  open,
  onClose,
  onSelect,
  onUseCurrentLocation,
}: Props) {
  const [sidoIdx, setSidoIdx] = useState<number | null>(null);
  const [guIdx, setGuIdx] = useState<number | null>(null);

  // 열릴 때마다 처음(시/도)부터 시작
  useEffect(() => {
    if (open) {
      setSidoIdx(null);
      setGuIdx(null);
    }
  }, [open]);

  const sido = sidoIdx != null ? REGIONS[sidoIdx] : null;
  const gu = sido && guIdx != null ? sido.sigungu[guIdx] : null;
  const step = gu ? "dong" : sido ? "gu" : "sido";

  const headerText =
    step === "sido"
      ? "지역 선택"
      : step === "gu"
        ? sido!.name
        : `${sido!.name} ${gu!.name}`;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      header={<BottomSheet.Header>{headerText}</BottomSheet.Header>}
      maxHeight={560}
    >
      <div style={{ paddingBottom: "12px", maxHeight: "480px", overflowY: "auto" }}>
        {step !== "sido" && (
          <ListRow
            onClick={() => (step === "dong" ? setGuIdx(null) : setSidoIdx(null))}
            contents={<ListRow.Texts type="1RowTypeA" top="← 뒤로" />}
          />
        )}

        {step === "sido" && (
          <>
            <ListRow
              withArrow
              onClick={onUseCurrentLocation}
              contents={
                <ListRow.Texts type="1RowTypeA" top="📍 현재 위치 사용" />
              }
            />
            {REGIONS.map((s, i) => (
              <ListRow
                key={s.name}
                withArrow
                onClick={() => setSidoIdx(i)}
                contents={<ListRow.Texts type="1RowTypeA" top={s.name} />}
              />
            ))}
          </>
        )}

        {step === "gu" &&
          sido!.sigungu.map((g, i) => (
            <ListRow
              key={g.name}
              withArrow
              onClick={() => setGuIdx(i)}
              contents={<ListRow.Texts type="1RowTypeA" top={g.name} />}
            />
          ))}

        {step === "dong" &&
          gu!.dong.map((d) => (
            <ListRow
              key={`${d.name}-${d.nx}-${d.ny}`}
              onClick={() =>
                onSelect({
                  regionName: `${gu!.name} ${d.name}`,
                  sido: sido!.sido,
                  nx: d.nx,
                  ny: d.ny,
                })
              }
              contents={<ListRow.Texts type="1RowTypeA" top={d.name} />}
            />
          ))}
      </div>
    </BottomSheet>
  );
}
