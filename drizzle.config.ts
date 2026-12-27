import { defineConfig } from "drizzle-kit";

// マイグレーション SQL を作るための設定。
// 作った SQL の適用は drizzle-kit ではなく cf CLI で行う(package.json の db:* を参照)。
export default defineConfig({
  dialect: "sqlite",
  schema: "./worker/db/schema.ts",
  out: "./migrations",
});
