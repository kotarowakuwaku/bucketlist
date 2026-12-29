# bucketlist

友達グループで「やりたいことリスト」と思い出を共有する Web アプリ。

- 仕様: [docs/design.md](docs/design.md)
- 開発の進め方・アーキテクチャ・実装の順番: [docs/development.md](docs/development.md)

## 構成

| 役割              | 使うもの                                                      |
| ----------------- | ------------------------------------------------------------- |
| 画面              | React + TypeScript(`src/`)                                    |
| API               | Hono on Cloudflare Workers(`worker/`)                         |
| DB                | Cloudflare D1 + Drizzle(`worker/db/schema.ts`, `migrations/`) |
| 開発・ビルド      | Vite+ と `@cloudflare/vite-plugin`                            |
| Cloudflare の操作 | `cf` CLI(設定は `cloudflare.config.ts`)                       |

1 つの Worker が画面と API の両方を配信する。`/api/*` だけが `worker/index.ts` に届き、それ以外の URL には React の `index.html` が返る。

## 開発環境(WSL の Ubuntu)

| ツール      | 管理方法                                                       | バージョン |
| ----------- | -------------------------------------------------------------- | ---------- |
| Node.js     | asdf(`.tool-versions`)                                         | 24.24.0    |
| pnpm        | asdf(`.tool-versions`)                                         | 12.31.0    |
| Vite+(`vp`) | 公式インストーラー。Node.js の管理は無効(`VP_NODE_MANAGER=no`) | 1.12.0     |
| cf          | `pnpm` の devDependency(グローバルにも導入済み)                | 1.4.0      |

初回だけ:

```bash
pnpm install
pnpm typegen        # Worker の型定義(.cloudflare/types)を作る
pnpm db:migrate:local
```

## コマンド

| コマンド                 | 内容                                              |
| ------------------------ | ------------------------------------------------- |
| `pnpm dev`               | 開発サーバー(画面・API・D1 を手元で動かす)        |
| `pnpm check`             | 整形・lint・型のチェック(Vite+)                   |
| `pnpm typecheck`         | TypeScript の型チェック                           |
| `pnpm test`              | テスト(Vitest)                                    |
| `pnpm build`             | 本番用ビルド(`.cloudflare/output/` に出力)        |
| `pnpm deploy`            | Cloudflare に公開                                 |
| `pnpm db:generate`       | `schema.ts` の変更からマイグレーション SQL を作る |
| `pnpm db:migrate:local`  | マイグレーションを手元の D1 に適用                |
| `pnpm db:migrate:remote` | マイグレーションを本番の D1 に適用                |

動作確認用に `GET /api/health` があり、Worker と D1 につながっていれば `{"worker":"ok","d1":"ok"}` を返す。

手元の D1 の中身は、`pnpm dev` 中に `http://localhost:5173/cdn-cgi/local/explorer` で見られる。

## DB を変更するとき

1. `worker/db/schema.ts` を編集する
2. `pnpm db:generate` で `migrations/` に SQL を作る(作られた SQL は必ず読む)
3. `pnpm db:migrate:local` で手元に適用して試す
4. 公開前に `pnpm db:migrate:remote` で本番に適用する

マイグレーション SQL は一度本番に適用したら書き換えない。直したいときは新しいマイグレーションを足す。

## 秘密の値

Google ログインの ID やシークレットなどは Git に入れない。

- 手元: `.dev.vars` に書く(`.gitignore` 済み)
- 本番: `cf workers secrets update <名前> --worker bucketlist` で登録する

## Better Auth を入れるときの注意

`worker/db/schema.ts` の `user` `session` `account` `verification` は、Better Auth の公式スキーマに合わせて先に作ってある。

- Drizzle アダプターに `schema` を渡し、`provider: "sqlite"` を指定する
- `user.isAdmin` と `user.canCreateGroup` は `user.additionalFields` に `input: false` で登録する
- 導入したら `npx @better-auth/cli generate` の出力と見比べ、列の過不足がないか確認する
- 無料プランの CPU 時間(1 リクエスト 10ms)に収まるかを、公開した環境で確かめる
