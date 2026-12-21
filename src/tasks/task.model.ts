import { Schema, model, type InferSchemaType } from "mongoose";

export const TASK_STATUSES = ["todo", "doing", "done"] as const;

// schema ของ Mongoose คือ "ด่านสุดท้าย" ที่ระดับฐานข้อมูล
// ส่วนการตรวจ input จากผู้ใช้ทำด้วย zod ใน task.validation.ts ก่อนถึงตรงนี้
const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 2000 },
    status: { type: String, enum: TASK_STATUSES, default: "todo" },
    dueDate: { type: Date, default: null },
  },
  {
    timestamps: true, // เพิ่ม createdAt / updatedAt ให้อัตโนมัติ
    toJSON: {
      // แปลง _id เป็น id และซ่อน __v ให้ JSON ที่ส่งออกไปอ่านง่าย
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export type Task = InferSchemaType<typeof taskSchema>;
export const TaskModel = model("Task", taskSchema);
