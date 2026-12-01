import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";

async function clickByText(page, text) {
  await page.evaluate((t) => {
    const els = [...document.querySelectorAll("button, a, .linklike")];
    const el = els.find((b) => b.textContent.trim() === t) || els.find((b) => b.textContent.trim().includes(t));
    if (el) el.click();
  }, text);
}

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/chromium",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.goto("http://localhost:4173/", { waitUntil: "networkidle2", timeout: 60000 });
await clickByText(page, "Configuración");
await page.waitForSelector(".import input[type=file]");
const seed = readFileSync("/home/indar/Projects/Bordes/scripts/fixtures/heat-seed.json", "utf8");
await page.evaluate((content) => {
  const input = document.querySelector(".import input[type=file]");
  const dt = new DataTransfer();
  dt.items.add(new File([content], "muestra.json", { type: "application/json" }));
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}, seed);
await page.waitForFunction(() => document.body.innerText.includes("Copia restaurada"), { timeout: 30000 });
await clickByText(page, "Inicio");
await page.waitForSelector(".bordes-heat.heat-js", { timeout: 40000 });
await new Promise((r) => setTimeout(r, 1500));

const geo = await page.evaluate(() => {
  const r = (el) => { const b = el?.getBoundingClientRect(); return b ? { left: b.left, right: b.right, width: b.width } : null; };
  return {
    container: r(document.querySelector(".bordes-heat")),
    contents: r(document.querySelector(".bordes-heat .container-contents")),
    map: r(document.querySelector(".bordes-heat .map")),
    months: [...document.querySelectorAll(".bordes-heat .month")].map(r),
    daySize: getComputedStyle(document.querySelector(".bordes-heat")).getPropertyValue("--heat-js-day-size"),
  };
});
console.log(JSON.stringify(geo, null, 1));
await browser.close();
