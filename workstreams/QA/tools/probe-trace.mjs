// QA probe (A-37). Usage: node probe-trace.mjs (from a folder with @playwright/test and @axe-core/playwright; writes to ./screens)
// Traceability: open every number's popover on variant pages; does it name a source and a date?
import { launch } from "./launch.mjs";
const B = "https://staging.evshortlist.com";
const pages = ["/de/en/ev/tesla/model-3/highland/long-range", "/nl/en/ev/mg/mg4/gen1/long-range", "/fr/en/ev/nissan/leaf/ze1/40kwh", "/it/en/ev/volkswagen/id3/gen1/pro", "/uk/en/ev/kia/niro-ev/de/64kwh", "/es/en/ev/hyundai/ioniq-5/gen1/77kwh-awd"];
const b = await launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const out = [];
for (const path of pages) {
  await p.goto(B + path); await p.waitForTimeout(600);
  const btns = p.locator("main table button[aria-describedby]");
  const n = await btns.count(); let withSrc = 0, withDate = 0, withLic = 0, samples = [];
  for (let i = 0; i < n; i++) {
    const bt = btns.nth(i);
    const label = (await bt.innerText()).trim();
    const id = await bt.getAttribute("aria-describedby");
    const txt = await p.evaluate((i) => document.getElementById(i)?.textContent ?? "", id);
    if (/Source:/.test(txt)) withSrc++;
    if (/\d{4}-\d{2}-\d{2}|\d{1,2} [A-Z][a-z]+ \d{4}/.test(txt)) withDate++;
    if (/licen[cs]e|CC BY|CC0|ODbL|public domain/i.test(txt)) withLic++;
    if (samples.length < 4) samples.push(label + " ⇒ " + txt.replace(/\s+/g, " ").slice(0, 220));
  }
  const used = (await p.getByTestId("used-by-year").innerText().catch(() => "")).replace(/\s+/g, " ");
  const price = (await p.getByTestId("price-panel").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 400);
  out.push({ path, numbers: n, withSrc, withDate, withLic, samples, used, price });
}
console.log(JSON.stringify(out, null, 1));
await p.goto(B + pages[0]); await p.locator("main table button[aria-describedby]").first().click();
await p.screenshot({ path: "screens/trace-popover-model3.png" });
await b.close();
