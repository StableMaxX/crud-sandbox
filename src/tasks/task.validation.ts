import { z } from "zod";
import { TASK_STATUSES } from "./task.model.js";

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  // รับเป็นข้อความวันที่ (ISO) แล้วแปลงเป็น Date; ส่ง null เพื่อลบกำหนดส่ง
  dueDate: z.coerce.date().nullable().optional(),
});

// PATCH = แก้บางฟิลด์ ทุกฟิลด์จึงเป็น optional แต่ต้องส่งมาอย่างน้อย 1 ฟิลด์
export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
