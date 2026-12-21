import express, { type ErrorRequestHandler } from "express";
import { taskRouter } from "./tasks/task.routes.js";

// แยกการสร้าง app ออกจากการ listen
// เพื่อให้เทสต์ (supertest) เรียก app ได้ตรงๆ โดยไม่ต้องเปิดพอร์ตจริง
export function createApp() {
  const app = express();

  app.use(express.json());

  // ใช้เช็กว่าเซิร์ฟเวอร์ยังทำงานอยู่ (Render ก็ใช้ endpoint แบบนี้ได้)
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/tasks", taskRouter);

  // Express 5 ส่ง error จาก async handler มาที่นี่ให้เอง ไม่ต้องครอบ try/catch ทุก route
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    // body ที่ไม่ใช่ JSON ที่ถูกต้อง
    if (err?.type === "entity.parse.failed") {
      res.status(400).json({ error: "Malformed JSON" });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  };
  app.use(errorHandler);

  return app;
}
