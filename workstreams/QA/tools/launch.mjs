// Chromium launcher for QA walks (A-37). Inside a Claude session the browser must go through the
// session's HTTPS proxy, which re-signs TLS; elsewhere it launches plainly.
//   import { launch } from "./launch.mjs"; const browser = await launch();
import { chromium } from "@playwright/test";

export async function launch() {
  const proxy = process.env.HTTPS_PROXY ? new URL(process.env.HTTPS_PROXY) : null;
  if (!proxy) return chromium.launch();
  const b = await chromium.launch({
    proxy: { server: `${proxy.protocol}//${proxy.host}`, username: decodeURIComponent(proxy.username), password: decodeURIComponent(proxy.password) },
  });
  const page = b.newPage.bind(b);
  const ctx = b.newContext.bind(b);
  b.newPage = (o = {}) => page({ ignoreHTTPSErrors: true, ...o });
  b.newContext = (o = {}) => ctx({ ignoreHTTPSErrors: true, ...o });
  return b;
}
