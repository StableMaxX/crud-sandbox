import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { TaskModel } from "./task.model.js";
import { createTaskSchema, updateTaskSchema } from "./task.validation.js";

export const taskRouter = Router();

// ถ้า id ไม่ใช่รูปแบบ ObjectId ตอบ 404 เลย ไม่ต้องไปถามฐานข้อมูล
taskRouter.param("id", (_req, res, next, id: string) => {
  if (!isValidObjectId(id)) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  next();
});

// CREATE
taskRouter.post("/", async (req, res) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }
  const task = await TaskModel.create(parsed.data);
  res.status(201).json(task);
});

// READ (ทั้งหมด) กรองตาม status ได้ เช่น /api/tasks?status=todo
taskRouter.get("/", async (req, res) => {
  const filter: Record<string, unknown> = {};
  if (typeof req.query.status === "string") {
    filter.status = req.query.status;
  }
  const tasks = await TaskModel.find(filter).sort({ createdAt: -1 });
  res.json(tasks);
});

// READ (ตัวเดียว)
taskRouter.get("/:id", async (req, res) => {
  const task = await TaskModel.findById(req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(task);
});

// UPDATE (บางส่วน)
taskRouter.patch("/:id", async (req, res) => {
  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }
  // returnDocument: "after" = คืนค่าหลังแก้, runValidators = ให้ schema ของ Mongoose ตรวจซ้ำด้วย
  const task = await TaskModel.findByIdAndUpdate(req.params.id, parsed.data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(task);
});

// DELETE
taskRouter.delete("/:id", async (req, res) => {
  const task = await TaskModel.findByIdAndDelete(req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.status(204).end();
});
