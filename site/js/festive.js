// Seasonal decorations on the hero banner, from Mikołajki (6 Dec) to Trzech Króli (6 Jan):
// a string of lights, snow, a Santa hat on the pint and season's greetings.
import { $ } from "./ui.js";

const SVG = "http://www.w3.org/2000/svg";

export function decorate(now = new Date()) {
  const m = now.getMonth(), d = now.getDate();
  if (!((m === 11 && d >= 6) || (m === 0 && d <= 6))) return;
  const banner = document.querySelector(".hero-banner");
  banner.classList.add("festive");
  document.querySelector(".hero-banner .eyebrow").textContent = "🎄 Droga do miliona";

  const wish = document.createElement("div");
  wish.className = "hb-wish";
  wish.textContent = m === 0 ? "🎆 Do siego roku! Licznik sam się nie nabije" : "🎄 Wesołych Świąt i spienionego Nowego Roku";
  $("title").after(wish);

  const lights = document.createElement("div");
  lights.className = "garland";
  lights.setAttribute("aria-hidden", "true");
  lights.innerHTML = "<i></i>".repeat(24);
  banner.prepend(lights);

  santaHat();
  snow(banner);
}

// a hat sitting askew on the rim of the pint (the glass svg lets things overflow its box)
function santaHat() {
  const g = document.createElementNS(SVG, "g");
  g.setAttribute("class", "santa-hat");
  g.setAttribute("transform", "translate(78 6) rotate(16)");
  g.innerHTML = `<path d="M-26 0 Q-14 -44 14 -40 Q30 -36 34 -20 Q22 -30 12 -26 Q20 -14 24 0 Z" fill="#d6262c"/>
    <path d="M-26 0 Q-14 -44 14 -40 Q2 -30 -4 0 Z" fill="#b01c22"/>
    <rect x="-30" y="-6" width="58" height="12" rx="6" fill="#fbf7ef"/>
    <circle cx="34" cy="-20" r="7" fill="#fbf7ef"/>`;
  document.querySelector(".glass").append(g);
}

// light snow drifting over the banner; skipped for people who asked for less motion
function snow(banner) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "hb-snow";
  canvas.setAttribute("aria-hidden", "true");
  banner.append(canvas);
  const g = canvas.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  let w = 0, h = 0, flakes = [];
  const flake = (y) => ({ x: Math.random() * w, y, r: 0.8 + Math.random() * 2, v: 12 + Math.random() * 22, sway: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5 });
  const resize = () => {
    w = banner.clientWidth; h = banner.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.round(w / 14) }, () => flake(Math.random() * h));
  };
  new ResizeObserver(resize).observe(banner);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    g.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.v * dt; f.sway += dt; f.x += Math.sin(f.sway) * 8 * dt;
      if (f.y > h + 4) Object.assign(f, flake(-4));
      g.globalAlpha = f.a;
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fillStyle = "#fff"; g.fill();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
