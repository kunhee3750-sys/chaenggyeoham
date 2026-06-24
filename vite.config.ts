import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 개발 환경에서 공공데이터포털(data.go.kr) CORS를 회피하기 위한 프록시.
// 실제 배포(토스 웹뷰)에서는 src/api/env.ts가 https 절대경로를 직접 호출해요.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/kma": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/kma/, ""),
      },
      "/airkorea": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/airkorea/, ""),
      },
      "/living": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/living/, ""),
      },
      "/warning": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/warning/, ""),
      },
    },
  },
});
