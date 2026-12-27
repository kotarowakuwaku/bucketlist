import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "bucketlist",
    compatibilityDate: "2026-12-17",
    // Better Auth など Node.js の API を使うライブラリのために有効にしておく
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    observability: {
      enabled: true,
    },
    assets: {
      // React の画面はどの URL でも index.html を返し、/api/* だけ Worker で処理する
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      DB: bindings.d1({ name: "bucketlist-db" }),
    },
  },
});
