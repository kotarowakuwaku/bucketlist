import { Hono } from "hono";

// API の入り口。/api/* へのリクエストだけがここに届き、それ以外は React の画面が返る。
const app = new Hono<{ Bindings: Env }>().basePath("/api");

// 配線確認用: Worker が動いていて D1 に接続できるかを返す。
app.get("/health", async (c) => {
  const row = await c.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  return c.json({ worker: "ok", d1: row?.ok === 1 ? "ok" : "ng" });
});

export default app;
