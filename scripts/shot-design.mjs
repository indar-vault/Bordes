import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";

const OUT = "/tmp/opencode/bordes-shots-design";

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
await page.setViewport({ width: 900, height: 1000 });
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

await clickByText(page, "Configuración");
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: `${OUT}/30-configuracion.png`, fullPage: true });

await clickByText(page, "Hilos");
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: `${OUT}/31-hilos.png`, fullPage: true });

await clickByText(page, "Nuevo proyecto");
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: `${OUT}/32-nuevo.png`, fullPage: true });

await clickByText(page, "Inicio");
await page.waitForSelector(".hero-card");
await page.evaluate(() => document.querySelector(".hero-card").click());
await page.waitForSelector(".project-head");
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: `${OUT}/33-proyecto.png`, fullPage: true });

await page.evaluate(() => {
  const btn = [...document.querySelectorAll(".btn")].find((b) => b.textContent.includes("Empezar sesión"));
  if (btn) btn.click();
});
await page.waitForSelector(".counter");
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: `${OUT}/34-sesion.png`, fullPage: true });

await browser.close();
console.log("Capturas en", OUT);
