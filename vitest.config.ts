import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // ครั้งแรกที่รัน mongodb-memory-server จะดาวน์โหลด MongoDB (~100MB) จึงเผื่อเวลาไว้
    hookTimeout: 120_000,
  },
});
