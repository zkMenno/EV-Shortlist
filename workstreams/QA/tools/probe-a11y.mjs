// QA probe (A-37). Usage: node probe-a11y.mjs (from a folder with @playwright/test and @axe-core/playwright; writes to ./screens)
import { launch } from "./launch.mjs";
import AxeBuilder from "@axe-core/playwright";
const B = "https://staging.evshortlist.com";
const pages = {
  landing: "/nl/en",
  driving: "/nl/en?q=role",
  budget: "/de/en?q=budget&role=only&trips=monthly&charge=home&area=town",
  results: "/fr/en?role=main&trips=monthly&charge=home&budget=30000",
  catalogue: "/nl/en/cars",
  generation: "/nl/en/ev/kia/ev3/gen1",
  variant: "/de/en/ev/tesla/model-3/highland/long-range",
  compare: "/nl/en/compare?ids=tesla-model-3-highland-long-range,kia-ev3-gen1-long-range,mg-mg4-gen1-long-range",
  data: "/nl/en/data",
  learn: "/nl/en/learn/winter-range",
  about: "/nl/en/about",
};
const b = await launch();
const out = [];
for (const [name, path] of Object.entries(pages)) {
  for (const w of [360, 1280]) for (const scheme of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w < 500 ? 800 : 900 }, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 150)));
    const r = await p.goto(B + path, { waitUntil: "load" }); await p.waitForTimeout(700);
    const ax = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const v = ax.violations.map(x => `${x.id}(${x.nodes.length}): ${x.nodes.slice(0, 2).map(n => n.target.join(" ")).join(" | ").slice(0, 160)}`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    let wide = null;
    if (w === 360) {
      await p.addStyleTag({ content: "*{letter-spacing:0.06em !important}" }); await p.waitForTimeout(300);
      wide = await p.evaluate(() => {
        const o = document.documentElement.scrollWidth - window.innerWidth;
        const clipped = [...document.querySelectorAll("button, a, label, h1, h2, h3, th, td, [data-testid]")].filter(e => {
          const cs = getComputedStyle(e); if (cs.display === "none" || e.offsetParent === null) return false;
          const r = e.getBoundingClientRect(); return r.right > window.innerWidth + 1 || (e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== "visible" && cs.overflowX !== "auto" && cs.overflowX !== "scroll");
        }).slice(0, 5).map(e => `${e.tagName.toLowerCase()}${e.dataset.testid ? "@" + e.dataset.testid : ""}:"${(e.innerText || "").slice(0, 30)}"`);
        return { overflow: o, clipped };
      });
      if (scheme === "light") await p.screenshot({ path: `screens/wide-${name}-360.png` });
      await p.reload(); await p.waitForTimeout(500);
    }
    if (!(name === "landing" && w === 360 && scheme === "light")) await p.screenshot({ path: `screens/${name}-${w}-${scheme}.png` });
    else await p.screenshot({ path: `screens/${name}-${w}-${scheme}.png` });
    out.push({ name, w, scheme, status: r.status(), final: new URL(p.url()).pathname + new URL(p.url()).search, axe: v, over, wide, errs });
    await ctx.close();
  }
}
console.log(JSON.stringify(out));
await b.close();
