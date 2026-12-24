// Start scripts/serve-static.mjs on localhost first. Requires both historical
// commits locally. Only the HTML entry and the three crew modules differ.
import { execFileSync } from "node:child_process";
import { chromium, devices } from "playwright";
import { readFileSync } from "node:fs";

const revisions = {
  base:"ae7e4e653bde3bd53e774474e7310d34c563ae65",
  draft:"7b9026d43a36054ef2ff1d1ca6f36824c6ffbe5e",
  current:null
};
const duration = 12000;
const url = process.env.GAME_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_BIN,
  args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]
});

function summary(times) {
  const ms = times.slice(1).map((t,i) => (t-times[i])/1000).sort((a,b) => a-b);
  if (!ms.length) return { frames:times.length };
  const quantile = p => +ms[Math.ceil(ms.length*p)-1].toFixed(2);
  return {
    frames:times.length, fps:+(times.length*1000/duration).toFixed(2),
    median:quantile(.5), p95:quantile(.95), worst:quantile(1),
    over50:ms.filter(t => t>50).length
  };
}

async function measure(page, paced) {
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Tracing.dataCollected",({value}) => {
    for (const e of value) if (e.name === "Display::FrameDisplayed" && e.ph === "I") frames.push(e.ts);
  });
  const complete = new Promise(resolve => cdp.once("Tracing.tracingComplete",resolve));
  await page.evaluate(active => {
    // Request identical compositor damage on the normally static baseline.
    if (!active) return;
    const dot = document.createElement("div");
    dot.id = "timing-dot";
    dot.style.cssText = "position:fixed;top:0;left:0;width:3px;height:3px;background:red;z-index:9999;will-change:transform;pointer-events:none";
    document.body.append(dot);
    let i = 0;
    requestAnimationFrame(function move() {
      if (!dot.isConnected) return;
      dot.style.transform = "translateX("+(i++%10)+"px)";
      requestAnimationFrame(move);
    });
  }, paced);
  await cdp.send("Tracing.start",{categories:"disabled-by-default-display.framedisplayed,blink.user_timing"});
  const markers = {};
  cdp.on("Tracing.dataCollected",({value}) => {
    for (const e of value) if (e.name === "crew-start" || e.name === "crew-end") markers[e.name] = e.ts;
  });
  await page.evaluate(async ms => {
    performance.mark("crew-start");
    await new Promise(resolve => setTimeout(resolve,ms));
    performance.mark("crew-end");
    document.querySelector("#timing-dot")?.remove();
  },duration);
  await cdp.send("Tracing.end");
  await complete;
  await cdp.detach();
  const start = markers["crew-start"];
  if (!start || markers["crew-end"]-start < duration*1000-1000) throw Error("Missing timing markers");
  const times = frames.filter(t=>t>=start && t<start+duration*1000).sort((a,b)=>a-b);
  if (paced && !times.length) throw Error("No display trace in this browser");
  return summary(times);
}

async function run(profile,variant) {
  const ref = revisions[variant];
  if (ref === undefined) throw Error("Unknown revision");
  const phone = profile === "phone";
  const page = await browser.newPage({
    ...(phone ? devices["iPhone 13"] : {}),
    viewport:phone ? {width:390,height:844} : {width:1280,height:800},
    reducedMotion:"no-preference", serviceWorkers:"block"
  });
  await page.addInitScript(() => {
    Math.random = () => .68;
    window.Audio = class { async play() {} pause() {} };
    window.AudioContext = window.webkitAudioContext = undefined;
  });
  await page.route("**/*",route => {
    const req = new URL(route.request().url());
    if (req.origin !== new URL(url).origin || req.pathname.endsWith(".mp3")) return route.abort();
    const file = req.pathname === "/" ? "index.html" : req.pathname.slice(1);
    if (!["index.html","berufe/deck.js","berufe/crew.js","berufe/studio.js"].includes(file)) return route.continue();
    const body = ref ? execFileSync("git",["show",ref+":"+file]) : readFileSync(file);
    return route.fulfill({body,contentType:file === "index.html" ? "text/html" : "text/javascript"});
  });
  await page.goto(url);
  await page.waitForSelector("#checkBtn[data-glass-ready]",{state:"attached"});
  await page.getByRole("link",{name:"Zu den Wortkarten"}).click();
  if (variant !== "base") await page.locator("canvas.crew").waitFor();
  await page.waitForTimeout(4000);
  const paced = await measure(page,true);
  const natural = await measure(page,false);
  const details = await page.evaluate(() => {
    const c = document.querySelector("canvas.crew");
    const gl = (c || document.createElement("canvas")).getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return { glass:document.querySelector("#checkBtn").hasAttribute("data-glass-ready"), dpr:devicePixelRatio, buffer:c && [c.width,c.height],
      renderer:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
  });
  console.log(JSON.stringify({profile,variant,browser:browser.version(),duration,...details,paced,natural}));
  await page.close();
}

try {
  for (const profile of (process.env.PROFILES || "desktop,phone").split(",")) {
    for (const variant of (process.env.VARIANTS || "base,draft,current").split(",")) await run(profile,variant);
  }
} finally {
  await browser.close();
}
