import { createApp } from "./app.js";
import { connectDb } from "./db.js";

const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is not set (ดูตัวอย่างใน .env.example)");
  process.exit(1);
}

await connectDb(mongoUri);

createApp().listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
