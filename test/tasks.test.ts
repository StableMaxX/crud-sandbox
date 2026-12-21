import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { TaskModel } from "../src/tasks/task.model.js";

// รัน MongoDB ชั่วคราวในหน่วยความจำ เทสต์จึงไม่ต้องใช้ Atlas จริง
let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

// ล้างข้อมูลก่อนทุกเทสต์ ให้แต่ละเทสต์ไม่ขึ้นต่อกัน
beforeEach(async () => {
  await TaskModel.deleteMany({});
});

const missingId = new mongoose.Types.ObjectId().toString();

describe("GET /health", () => {
  it("returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("POST /api/tasks", () => {
  it("creates a task with defaults", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "  เขียนเทสต์  " });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: "เขียนเทสต์", // trim แล้ว
      description: "",
      status: "todo",
      dueDate: null,
    });
    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body).not.toHaveProperty("_id");
    expect(res.body).not.toHaveProperty("__v");
  });

  it("accepts dueDate as an ISO string", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "ส่งงาน", dueDate: "2027-01-15T00:00:00.000Z" });

    expect(res.status).toBe(201);
    expect(res.body.dueDate).toBe("2027-01-15T00:00:00.000Z");
  });

  it("rejects a missing title", async () => {
    const res = await request(app).post("/api/tasks").send({ description: "ไม่มีชื่อ" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid input");
  });

  it("rejects an unknown status", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "x", status: "later" });
    expect(res.status).toBe(400);
  });

  it("rejects malformed JSON", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Content-Type", "application/json")
      .send("{ bad json");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Malformed JSON");
  });
});

describe("GET /api/tasks", () => {
  it("lists tasks, newest first", async () => {
    await TaskModel.create({ title: "แรก" });
    await TaskModel.create({ title: "สอง" });

    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(["สอง", "แรก"]);
  });

  it("filters by status", async () => {
    await TaskModel.create({ title: "a", status: "todo" });
    await TaskModel.create({ title: "b", status: "done" });

    const res = await request(app).get("/api/tasks?status=done");
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe("b");
  });
});

describe("GET /api/tasks/:id", () => {
  it("returns one task", async () => {
    const task = await TaskModel.create({ title: "หาฉันให้เจอ" });
    const res = await request(app).get(`/api/tasks/${task.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("หาฉันให้เจอ");
  });

  it("returns 404 for an id that does not exist", async () => {
    const res = await request(app).get(`/api/tasks/${missingId}`);
    expect(res.status).toBe(404);
  });

  it("returns 404 for an invalid id", async () => {
    const res = await request(app).get("/api/tasks/not-an-id");
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/tasks/:id", () => {
  it("updates only the fields sent", async () => {
    const task = await TaskModel.create({ title: "เดิม", description: "คงไว้" });

    const res = await request(app).patch(`/api/tasks/${task.id}`).send({ status: "doing" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: "เดิม", description: "คงไว้", status: "doing" });
  });

  it("rejects an empty body", async () => {
    const task = await TaskModel.create({ title: "เดิม" });
    const res = await request(app).patch(`/api/tasks/${task.id}`).send({});
    expect(res.status).toBe(400);
  });

  it("rejects an empty title", async () => {
    const task = await TaskModel.create({ title: "เดิม" });
    const res = await request(app).patch(`/api/tasks/${task.id}`).send({ title: "" });
    expect(res.status).toBe(400);
  });

  it("returns 404 for an id that does not exist", async () => {
    const res = await request(app).patch(`/api/tasks/${missingId}`).send({ status: "done" });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/tasks/:id", () => {
  it("deletes the task", async () => {
    const task = await TaskModel.create({ title: "ลบฉัน" });

    const res = await request(app).delete(`/api/tasks/${task.id}`);
    expect(res.status).toBe(204);
    expect(await TaskModel.findById(task.id)).toBeNull();
  });

  it("returns 404 for an id that does not exist", async () => {
    const res = await request(app).delete(`/api/tasks/${missingId}`);
    expect(res.status).toBe(404);
  });
});
