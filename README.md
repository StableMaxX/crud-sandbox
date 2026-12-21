# crud-sandbox

ตัวอย่าง REST API แบบ CRUD สำหรับจัดการงาน (Tasks) ไว้ทดสอบระบบและสแต็ก
**Node.js 22 + Express 5 + TypeScript + MongoDB (Mongoose)** ทั้งหมดใช้ของฟรี และไม่ต้องติดตั้งอะไรบนเครื่อง

## API

| Method | Path | ทำอะไร | ตอบกลับ |
| --- | --- | --- | --- |
| GET | `/health` | เช็กว่าเซิร์ฟเวอร์ทำงาน | 200 |
| POST | `/api/tasks` | สร้างงาน | 201 / 400 |
| GET | `/api/tasks` | ดูงานทั้งหมด (กรองได้ `?status=todo`) | 200 |
| GET | `/api/tasks/:id` | ดูงานเดียว | 200 / 404 |
| PATCH | `/api/tasks/:id` | แก้บางฟิลด์ | 200 / 400 / 404 |
| DELETE | `/api/tasks/:id` | ลบงาน | 204 / 404 |

ฟิลด์ของ Task

| ฟิลด์ | ชนิด | หมายเหตุ |
| --- | --- | --- |
| `title` | string | ต้องมี, 1–200 ตัวอักษร |
| `description` | string | ไม่บังคับ, ค่าเริ่มต้น `""` |
| `status` | `todo` \| `doing` \| `done` | ค่าเริ่มต้น `todo` |
| `dueDate` | ISO date string หรือ `null` | ไม่บังคับ |
| `id`, `createdAt`, `updatedAt` | | ระบบสร้างให้ |

## เริ่มใช้งานใน GitHub Codespaces

1. ที่หน้า repo กด **Code → Codespaces → Create codespace on main**
   (ไฟล์ `.devcontainer/` จะติดตั้ง Node 22 และรัน `npm ci` ให้เอง)
2. รันเทสต์ได้ทันที ไม่ต้องมีฐานข้อมูลจริง:
   ```bash
   npm test
   ```
   เทสต์ใช้ `mongodb-memory-server` เปิด MongoDB ชั่วคราวในหน่วยความจำ ครั้งแรกจะดาวน์โหลด MongoDB สักครู่

## ต่อ MongoDB Atlas (ฟรี) เพื่อรันจริง

1. สมัคร/ล็อกอิน [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) แล้วสร้าง cluster แบบ **M0 (Free)**
2. **Database Access** → สร้าง user และรหัสผ่าน
3. **Network Access** → เพิ่ม `0.0.0.0/0` (Codespaces และ Render ไม่มี IP ตายตัว ใช้สำหรับทดลองเท่านั้น)
4. **Connect → Drivers** คัดลอก connection string แล้วเติมชื่อฐานข้อมูล เช่น `.../crud-sandbox?retryWrites=true&w=majority`
5. ใน Codespace:
   ```bash
   cp .env.example .env   # แล้วใส่ MONGODB_URI ใน .env
   npm run dev
   ```
   `.env` ถูก ignore ไว้แล้ว รหัสผ่านจะไม่ขึ้น GitHub
6. ลองยิง API (Codespaces จะ forward พอร์ต 3000 ให้):
   ```bash
   curl -X POST localhost:3000/api/tasks -H 'Content-Type: application/json' -d '{"title":"ลองสร้างงาน"}'
   curl localhost:3000/api/tasks
   ```

## คำสั่ง

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run dev` | รันแบบ watch (แก้โค้ดแล้วรีสตาร์ตเอง) อ่านค่าจาก `.env` |
| `npm test` | รันเทสต์ทั้งหมดครั้งเดียว |
| `npm run test:watch` | รันเทสต์แบบ watch |
| `npm run typecheck` | ตรวจ type อย่างเดียว |
| `npm run build` / `npm start` | คอมไพล์ไป `dist/` แล้วรัน |

## โครงสร้าง

```
src/
  app.ts                  สร้าง Express app (แยกจาก listen เพื่อให้เทสต์เรียกได้ตรงๆ)
  server.ts               ต่อฐานข้อมูลแล้ว listen
  db.ts                   เชื่อม MongoDB
  tasks/
    task.model.ts         Mongoose schema (ด่านตรวจระดับฐานข้อมูล)
    task.validation.ts    zod schema (ตรวจ input จากผู้ใช้)
    task.routes.ts        CRUD routes
test/tasks.test.ts        เทสต์ทุก endpoint รวมเคส error
.github/workflows/ci.yml  รัน typecheck + test + build ทุก PR
```
