// 오늘의 추천 공유 이미지(병맛 카드)를 Canvas로 생성해요. 명세서 4.5.
// 마스코트 + 멘트 + 손글씨 라벨 + 날짜 + 지역 포함 → 바이럴.

export interface ShareCardData {
  regionName: string;
  emoji: string; // 대표 일러스트 플레이스홀더 (예: "🐹☔")
  mention: string;
  label: string;
  tempC: number;
  items: string[];
}

const FONT = '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';

function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, y);
      y += lineHeight;
      line = w;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, cx, y);
    y += lineHeight;
  }
  return y;
}

export function generateShareCard(data: ShareCardData): Promise<Blob> {
  const W = 800;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 컨텍스트를 만들 수 없어요");

  // 배경
  ctx.fillStyle = "#FFF7E6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#F5A623";
  ctx.fillRect(0, 0, W, 14);

  const now = new Date();
  const dateStr = `${now.getMonth() + 1}월 ${now.getDate()}일`;

  // 상단: 브랜드 / 날짜·지역
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "#333D4B";
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText("🐹 챙겨햄", 48, 92);

  ctx.textAlign = "right";
  ctx.fillStyle = "#8B95A1";
  ctx.font = `28px ${FONT}`;
  ctx.fillText(`${dateStr} · ${data.regionName}`, W - 48, 90);

  // 대표 일러스트(이모지 플레이스홀더)
  ctx.textAlign = "center";
  ctx.font = `190px ${FONT}`;
  ctx.fillText(data.emoji, W / 2, 380);

  // 멘트
  ctx.fillStyle = "#191F28";
  ctx.font = `bold 48px ${FONT}`;
  let y = drawWrapped(ctx, data.mention, W / 2, 470, W - 120, 64);

  // 손글씨 라벨
  if (data.items.length > 0) {
    y += 18;
    ctx.fillStyle = "#F5A623";
    ctx.font = `bold 36px ${FONT}`;
    ctx.fillText(`✍️ ${data.label}`, W / 2, y);
    y += 60;
  }

  // 기온·아이템
  ctx.fillStyle = "#4E5968";
  ctx.font = `32px ${FONT}`;
  const sub =
    data.items.length > 0
      ? `${data.tempC}° · ${data.items.join(", ")}`
      : `${data.tempC}° · 오늘은 가볍게`;
  ctx.fillText(sub, W / 2, y + 8);

  // 푸터
  ctx.fillStyle = "#B0B8C1";
  ctx.font = `26px ${FONT}`;
  ctx.fillText("오늘 뭐 챙기지? 토스에서 ‘챙겨햄’ 🐹", W / 2, H - 56);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("이미지 생성에 실패했어요"));
    }, "image/png");
  });
}

/**
 * 공유 실행: Web Share API(파일) 우선, 미지원 시 다운로드 폴백.
 * 토스 웹뷰/모바일 브라우저에서 카카오톡·인스타 등으로 공유돼요.
 * TODO(출시): 앱인토스 share/saveBase64Data SDK로 네이티브 공유 연동.
 */
export async function shareCard(data: ShareCardData): Promise<void> {
  const blob = await generateShareCard(data);
  const file = new File([blob], "chaenggyeoham.png", { type: "image/png" });

  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };
  if (nav.canShare?.({ files: [file] }) && nav.share) {
    await nav.share({ files: [file], text: `${data.mention} #챙겨햄` });
    return;
  }

  // 폴백: PNG 다운로드
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "chaenggyeoham.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
