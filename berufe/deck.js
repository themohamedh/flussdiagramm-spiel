import { studio } from "./studio.js";
import { actor } from "./crew.js";

const cards = document.querySelector("#cards");
const toggle = document.querySelector("#crewToggle");
const root = document.documentElement;
const quiet = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
const small = navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2;
const canvas = document.createElement("canvas");
canvas.setAttribute("aria-hidden", "true");
canvas.className = "crew";
let paint, lost = false, frame, last, visible = false, time = 0, pageActive = true;
const stageHeight = 5.34;
let actors = [], drawn = 0, width, px, unit;
// Keep the first visible frame within budget. Later occupations take
// the next free anchors when cards are used, without a mid-step resize.
let limit = small ? 1 : 2, density = small ? 1 : 2;
let elapsed = 0, samples = 0;

// The canvas covers only the occupied span. Narrowing the span also
// reduces the area Chromium must composite on each animated frame.
function fit() {
  drawn = Math.min(actors.length, limit);
  if (!drawn) return;
  const left = actors[0].start;
  const span = actors[drawn-1].end - left;
  canvas.style.setProperty("--crew-start", left + "px");
  canvas.style.width = span + "px";
  const dpr = Math.min(devicePixelRatio, density, 2200/span);
  const w = Math.round(span*dpr), h = Math.round(px*dpr);
  if (w !== canvas.width) canvas.width = w;
  if (h !== canvas.height) canvas.height = h;
  width = span/unit;
  for (let i=0; i<drawn; i++) actors[i].x = (actors[i].anchor-left)/unit;
}

// Frame intervals influence the cost budget only. Do not select poses by
// frame number, restart a walk or switch quality on a single late frame.
function budget(delta) {
  elapsed += Math.min(delta, 100);
  if (++samples < 36) return;
  const average = elapsed / samples;
  samples = elapsed = 0;
  if (average <= 29) return;
  if (Math.min(density,devicePixelRatio) > 1.5) density = 1.5;
  else if (average > 49 && drawn > 1) limit = 1;
  else return;
  fit();
}

function stop() {
  cancelAnimationFrame(frame);
  frame = last = undefined;
  canvas.style.visibility = "hidden";
}

function compose(draw) {
  for (let i=0; i<drawn; i++) {
    const { x, travel, role } = actors[i];
    actor(draw,x,travel,time + .55 + role*.74,role);
  }
}

function tick(now) {
  // Sample the continuous joint curves at display time, up to 60 Hz.
  // Limit an exceptional stall, and exclude all time spent paused.
  if (last == null || now-last >= 1000/60-1) {
    if (last != null) {
      budget(now-last);
      // A late composite must not skip a large part of a step or blink.
      time += Math.min(1000/30,now-last)/1000;
    }
    last = now;
    paint(width,stageHeight,compose);
    if (canvas.style.visibility !== "visible") canvas.style.visibility = "visible";
  }
  frame = requestAnimationFrame(tick);
}

function sync() {
  stop();
  if (visible && pageActive && !document.hidden && canvas.isConnected &&
      actors.length && !cards.querySelector(".dragging")) {
    frame = requestAnimationFrame(tick);
  }
}

// Keep the strip fixed during a gesture. A card rebuild replaces every node,
// so retain only numerical anchors and put the same canvas back in the deck.
function layout() {
  stop();
  actors = [];
  if (lost || quiet.matches || root.dataset.gameMode !== "learn") {
    toggle.parentElement.hidden = true;
  } else {
    if (paint === undefined) paint = studio(canvas);
    toggle.parentElement.hidden = !paint;
  }
  const enabled = !toggle.parentElement.hidden && toggle.checked;
  if (!enabled) {
    cards.classList.remove("with-crew");
    canvas.remove();
    return;
  }
  if (!canvas.isConnected) cards.append(canvas);
  const row = cards.querySelectorAll(".card");
  px = parseFloat(getComputedStyle(canvas).height);
  if (!px || !cards.clientWidth) return;
  unit = px/stageHeight;

  for (const [role, card] of row.entries()) {
    if (card.offsetTop !== row[0].offsetTop || role >= 4 || actors.length >= limit) break;
    const space = card.offsetWidth/unit;
    // Include the raised placard at both extremes, also during a turn.
    const left = 1.42, right = 5.17;
    const travel = Math.min(3.42,space-left-right-.06);
    if (travel < 1.3 || card.classList.contains("used")) continue;
    const anchor = card.offsetLeft + (card.offsetWidth-(travel+right-left)*unit)/2;
    actors.push({ anchor, travel, role,
      start:Math.floor(anchor-left*unit),
      end:Math.ceil(anchor+(travel+right)*unit) });
  }
  cards.classList.toggle("with-crew", actors.length > 0);
  fit();
  sync();
}

if (window.IntersectionObserver && window.ResizeObserver) {
  // Scrolling into view during load or reattaching after a mode switch
  // can queue both an exit and an entry in the same notification.
  new IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting;
    sync();
  }).observe(canvas);
  const resize = new ResizeObserver(layout);
  resize.observe(cards);
  window.addEventListener("resize", layout);
  new MutationObserver(layout).observe(root, { attributes:true, attributeFilter:["data-game-mode","data-game-view"] });
  new MutationObserver(records => {
    if (records.some(r => r.target === cards && r.removedNodes.length)) layout();
    else if (records.some(r => r.target.matches(".card") &&
        r.target.classList.contains("dragging") !== r.oldValue?.split(" ").includes("dragging"))) sync();
  }).observe(cards, { childList:true, subtree:true, attributes:true, attributeOldValue:true, attributeFilter:["class"] });
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    stop();
    lost = true;
    actors = [];
    paint = undefined;
    canvas.remove();
    cards.classList.remove("with-crew");
    toggle.parentElement.hidden = true;
  });
  canvas.addEventListener("webglcontextrestored", () => { lost = false; layout(); });
  quiet.addEventListener("change",layout);
  toggle.addEventListener("change",layout);
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",() => { pageActive = false; stop(); });
  window.addEventListener("pageshow",() => { pageActive = true; sync(); });
  layout();
}
