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
let actors = [], width, height;
let economical = small, limit = small ? 1 : 4, elapsed = 0, samples = 0;

// Ignore isolated long frames (e.g. compilation) and never oscillate between
// detail levels. Reduce geometry first and only then the number on stage.
function budget(delta) {
  elapsed += Math.min(delta, 150);
  if (++samples < 14) return;
  if (elapsed / samples > 55) {
    if (!economical) economical = true;
    else limit = Math.max(1, Math.min(actors.length, limit) >> 1);
  }
  samples = elapsed = 0;
}

function stop() {
  cancelAnimationFrame(frame);
  frame = last = undefined;
  canvas.style.visibility = "hidden";
}

function tick(now) {
  if (last == null || now-last >= (small ? 48 : 1000/30-1)) {
    if (last != null) {
      budget(now-last);
      time += Math.min(100,now-last)/1000;
    }
    last = now;
    paint(width,height, draw => {
      for (const { left, travel, role } of actors.slice(0,limit)) {
        actor(draw,left,travel,time + role*2.83,role);
      }
    }, economical);
    canvas.style.visibility = "visible";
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
  const px = parseFloat(getComputedStyle(canvas).height);
  if (!px || !canvas.clientWidth) return;
  const unit = px/5.34;
  width = canvas.clientWidth/unit;
  height = px/unit;
  const capacity = canvas.clientWidth < 610 ? 2 : 4;
  for (const [role, card] of row.entries()) {
    if (card.offsetTop !== row[0].offsetTop || role >= 4 || actors.length >= capacity) break;
    const space = card.offsetWidth/unit;
    if (space < 4.65 || card.classList.contains("used")) continue;
    const travel = Math.min(2.42,space-2.95);
    actors.push({ left:card.offsetLeft/unit + (space-travel)/2, travel, role });
  }
  cards.classList.toggle("with-crew", actors.length > 0);
  const dpr = Math.min(devicePixelRatio, small ? 1 : 2, 2200/canvas.clientWidth);
  const w = Math.round(canvas.clientWidth*dpr), h = Math.round(px*dpr);
  if (w !== canvas.width || h !== canvas.height) {
    canvas.width = w;
    canvas.height = h;
  }
  sync();
}

if (window.IntersectionObserver && window.ResizeObserver) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  const resize = new ResizeObserver(layout);
  resize.observe(cards);
  resize.observe(canvas);
  new MutationObserver(layout).observe(root, { attributes:true, attributeFilter:["data-game-mode","data-game-view"] });
  new MutationObserver(records => {
    if (records.some(r => r.target === cards && r.removedNodes.length)) layout();
    else if (records.some(r => r.target.matches(".card"))) sync();
  }).observe(cards, { childList:true, subtree:true, attributes:true, attributeFilter:["class"] });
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
