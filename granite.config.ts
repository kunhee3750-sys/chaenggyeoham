import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "chaenggyeoham",
  brand: {
    displayName: "챙겨햄", // 화면에 노출될 앱의 한글 이름
    primaryColor: "#F5A623", // 햄스터 마스코트 톤의 따뜻한 옐로
    icon: "", // TODO: 로고 이미지 주소 (출시 전 마스코트 아이콘으로 교체)
  },
  web: {
    host: "localhost",
    port: 5173,
    commands: {
      dev: "vite dev",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
});
