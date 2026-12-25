// Start scripts/serve-static.mjs on localhost first. Requires both historical
// commits locally. Only the HTML entry and the three crew modules differ.
import { execFileSync } from "node:child_process";
import { chromium, devices } from "playwright";
import { readFileSync } from "node:fs";

const revisions = {
  base:"ae7e4e653bde3bd53e774474e7310d34c563ae65",
  draft:"7b9026d43a36054ef2ff1d1ca6f36824c6ffbe5e",
  previous:"eefba95145ca70c5f6189a78f676ac7a14cc8e0a",
  current:null
};
// START=1 traces the first six seconds from the actual navigation click.
// Otherwise retain the original two steady-state windows.
const startup = process.env.START === "1";
const duration = startup ? 6000 : 12000;
const url = process.env.GAME_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_BIN,
  args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]
});

function summary(times, interval=duration) {
  const ms = times.slice(1).map((t,i) => (t-times[i])/1000).sort((a,b) => a-b);
  if (!ms.length) return { frames:times.length };
  const quantile = p => +ms[Math.ceil(ms.length*p)-1].toFixed(2);
  return {
    frames:times.length, fps:+(times.length*1000/interval).toFixed(2),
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
  if (startup) await page.getByRole("link",{name:"Zu den Wortkarten"}).click();
  await page.evaluate(async ({ms,startup}) => {
    if (!startup) performance.mark("crew-start");
    await new Promise(resolve => setTimeout(resolve,ms));
    performance.mark("crew-end");
    document.querySelector("#timing-dot")?.remove();
  },{ms:duration,startup});
  await cdp.send("Tracing.end");
  await complete;
  await cdp.detach();
  const start = markers["crew-start"];
  if (!start || markers["crew-end"]-start < duration*1000-1000) throw Error("Missing timing markers");
  const times = frames.filter(t=>t>=start && t<start+duration*1000).sort((a,b)=>a-b);
  if (paced && !times.length) throw Error("No display trace in this browser");
  if (!startup) return summary(times);
  const split = stamps => [0,2000].map((a,i) => {
    const b = i ? duration : 2000;
    return summary(stamps.filter(t => t>=a && t<b).map(t=>t*1000),b-a);
  });
  const poses = await page.evaluate(()=>window.poses);
  const ms = times.map(t=>(t-start)/1000);
  return {
    display:split(ms), poses:split(poses.map(p=>p[0])),
    firstDisplay:ms[0], firstPose:poses[0]?.[0],
    volumes:[...new Set(poses.filter(p=>p[0]<duration).map(p=>p[1]))]
  };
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
  if (startup) await page.addInitScript(() => {
    // Observe changed centres and orientations on the GPU submission path.
    // For each 18-float instance compare the 3x3 basis and position only.
    // One changed buffer is one submitted pose, regardless of display timing.
    window.poses = [];
    let epoch;
    document.addEventListener("click", e => {
      if (!e.target.closest(".deck-link")) return;
      epoch = performance.mark("crew-start").startTime;
    },true);
    const gl = WebGL2RenderingContext.prototype;
    const upload = gl.bufferSubData;
    let previous;
    gl.bufferSubData = function(target,offset,data,from,n) {
      const result = upload.apply(this,arguments);
      if (epoch && this.canvas.className==="crew" && n && n%18===0) {
        let changed = !previous || previous.length!==n;
        if (changed) previous = new Float32Array(n);
        for (let i=0; !changed && i<n; i+=18) {
          for (let j=i;j<i+12;j++) {
            if (Math.abs(previous[j]-data[from+j]) > .0001) {changed=true;break;}
          }
        }
        if (changed) {
          previous.set(data.subarray(from,from+n));
          window.poses.push([performance.now()-epoch,n/18]);
        }
      }
      return result;
    };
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
  let result;
  if (startup) {
    const paced = process.env.PACED==="1";
    result = {paced,...await measure(page,paced)};
    if (variant!=="base" && result.firstPose==null) throw Error("No changed pose");
  } else {
    await page.getByRole("link",{name:"Zu den Wortkarten"}).click();
    if (variant!=="base") await page.locator("canvas.crew").waitFor();
    await page.waitForTimeout(4000);
    result = {paced:await measure(page,true),natural:await measure(page,false)};
  }
  const details = await page.evaluate(() => {
    const c = document.querySelector("canvas.crew");
    const gl = (c || document.createElement("canvas")).getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return { glass:document.querySelector("#checkBtn").hasAttribute("data-glass-ready"), dpr:devicePixelRatio, buffer:c && [c.width,c.height],
      renderer:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
  });
  console.log(JSON.stringify({profile,variant,browser:browser.version(),duration,...details,...result}));
  await page.close();
}

try {
  for (const profile of (process.env.PROFILES || "desktop,phone").split(",")) {
    for (const variant of (process.env.VARIANTS || (startup ? "base,draft,previous,current" : "base,draft,current")).split(",")) await run(profile,variant);
  }
} finally {
  await browser.close();
}
