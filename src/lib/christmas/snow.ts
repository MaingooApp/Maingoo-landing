// Falling snow in two canvases (behind and in front of the content) and the snow that settles on cards.
interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  spin: number;
}
interface Clump {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}
interface Layer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  flakes: Flake[];
  width: number;
}

const LEDGES = "#how li, #features article, #pricing article, #contact-form, #video .aspect-video, section figure, [data-snow]";
const NS = "http://www.w3.org/2000/svg";
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const isOn = () => root.classList.contains("xmas");

let clumps: Clump[] = [];
let wind = 0;
let targetWind = 0;
let sprites: HTMLCanvasElement[] = [];

/** Soft dot, blurred dot and six-armed crystal, painted once and stamped every frame. */
function paintSprites(): void {
  const dark = root.classList.contains("dark");
  const core = "255,255,255";
  const rim = dark ? "214,232,245" : "134,166,190";
  sprites = [0.55, 0.15].map((solid, i) => {
    const { canvas, ctx } = blank();
    const fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 31);
    fill.addColorStop(0, `rgba(${core},1)`);
    fill.addColorStop(solid, `rgba(${core},.95)`);
    fill.addColorStop(Math.min(0.98, solid + 0.25), `rgba(${i ? core : rim},.6)`);
    fill.addColorStop(1, `rgba(${i ? core : rim},0)`);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
  });
  const { canvas, ctx } = blank();
  ctx.translate(32, 32);
  ctx.strokeStyle = dark ? "#eef7fd" : "#8fb0c6";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate(Math.PI / 3);
    ctx.stroke(new Path2D("M0 0V-28M0-13l7-7M0-13l-7-7M0-21l5-5M0-21l-5-5"));
  }
  sprites.push(canvas);
}

function blank(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  return { canvas, ctx: canvas.getContext("2d")! };
}

function newFlake(front: boolean): Flake {
  const depth = Math.random() ** 2;
  const r = front ? 7 + Math.random() * 9 : 1.4 + depth * 4.6;
  return {
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r,
    speed: front ? 95 + Math.random() * 50 : 22 + r * 11,
    phase: Math.random() * 6.3,
    spin: (Math.random() - 0.5) * 1.2,
  };
}

function resize(layer: Layer, front: boolean): void {
  const ratio = Math.min(devicePixelRatio, 2);
  layer.canvas.width = innerWidth * ratio;
  layer.canvas.height = innerHeight * ratio;
  layer.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  // Phones resize when the address bar hides: keep the flakes where they are.
  if (layer.width === innerWidth) return;
  layer.width = innerWidth;
  const count = front ? Math.min(9, innerWidth / 150) : Math.min(230, (innerWidth * innerHeight) / 5600);
  layer.flakes = Array.from({ length: Math.round(count) }, () => newFlake(front));
}

function move(flake: Flake, dt: number, time: number): void {
  const reach = flake.r * 2;
  flake.y += flake.speed * dt;
  flake.x += (wind * (0.35 + flake.r / 7) + Math.sin(time + flake.phase) * 13) * dt;
  if (flake.y > innerHeight + reach) flake.y = -reach;
  if (flake.x > innerWidth + reach) flake.x = -reach;
  if (flake.x < -reach) flake.x = innerWidth + reach;
}

function stamp(ctx: CanvasRenderingContext2D, flake: Flake, front: boolean, time: number): void {
  const crystal = !front && flake.r > 4.2;
  const size = flake.r * (crystal ? 3.1 : 2);
  ctx.globalAlpha = front ? 0.42 : 0.95;
  if (!crystal) {
    ctx.drawImage(sprites[front ? 1 : 0], flake.x - size / 2, flake.y - size / 2, size, size);
    return;
  }
  ctx.save();
  ctx.translate(flake.x, flake.y);
  ctx.rotate(time * flake.spin + flake.phase);
  ctx.drawImage(sprites[2], -size / 2, -size / 2, size, size);
  ctx.restore();
}

function drawClumps(ctx: CanvasRenderingContext2D, dt: number): void {
  ctx.globalAlpha = 1;
  for (const clump of clumps) {
    clump.vy += 620 * dt;
    clump.x += clump.vx * dt;
    clump.y += clump.vy * dt;
    ctx.drawImage(sprites[0], clump.x - clump.r, clump.y - clump.r, clump.r * 2, clump.r * 2);
  }
  clumps = clumps.filter((clump) => clump.y < innerHeight + 20);
}

/** The outline of the snow on a card: uneven on top, dripping over the edge. */
function capPath(width: number): string {
  const seed = Math.random() * 9;
  const top: string[] = [];
  const bottom: string[] = [];
  const steps = Math.max(6, Math.round(width / 16));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const edge = Math.min(1, Math.min(t, 1 - t) * steps * 0.28);
    const swell = 11 + Math.sin(t * 7 + seed) * 5 + Math.sin(t * 17 + seed * 2) * 2.5;
    const drip = 4 + Math.max(0, Math.sin(t * steps * 0.9 + seed)) * 7 * edge;
    top.push(`${(t * width).toFixed(1)} ${(26 - swell * Math.sqrt(edge)).toFixed(1)}`);
    bottom.unshift(`${(t * width).toFixed(1)} ${(26 + drip).toFixed(1)}`);
  }
  return `M${smooth(top)}L${smooth(bottom)}Z`;
}

function smooth(points: string[]): string {
  const xy = points.map((point) => point.split(" ").map(Number));
  let path = points[0];
  for (let i = 1; i < xy.length; i++) {
    const [ax, ay] = xy[i - 1];
    const [bx, by] = xy[i];
    path += `Q${ax} ${ay} ${(ax + bx) / 2} ${(ay + by) / 2}`;
  }
  return `${path}L${points[points.length - 1]}`;
}

function addCap(card: HTMLElement): void {
  const clipped = getComputedStyle(card).overflow !== "visible";
  const host = clipped ? card.parentElement! : card;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const svg = document.createElementNS(NS, "svg");
  const path = document.createElementNS(NS, "path");
  svg.setAttribute("class", "xmas-only xmas-cap");
  svg.setAttribute("aria-hidden", "true");
  svg.append(path);
  host.append(svg);
  let drawn = 0;
  new ResizeObserver(() => {
    const width = card.offsetWidth;
    if (!width) return;
    svg.style.left = `${clipped ? card.offsetLeft - 3 : -4}px`;
    svg.style.top = `${(clipped ? card.offsetTop : -1) - 25}px`;
    if (width === drawn) return;
    drawn = width;
    svg.setAttribute("width", String(width + 6));
    path.setAttribute("d", capPath(width + 6));
  }).observe(card);
  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") shake(card, svg);
  });
}

/** Passing the mouse over a card shakes its snow off; it settles again little by little. */
function shake(card: HTMLElement, cap: SVGElement): void {
  if (!isOn() || reduced.matches || cap.classList.contains("is-shaken")) return;
  const box = card.getBoundingClientRect();
  for (let i = 0; i < Math.min(46, box.width / 9); i++) {
    clumps.push({
      x: box.left + Math.random() * box.width,
      y: box.top - Math.random() * 12,
      vx: (Math.random() - 0.5) * 90,
      vy: -Math.random() * 120,
      r: 2 + Math.random() * 5,
    });
  }
  cap.classList.add("is-shaken");
  setTimeout(() => cap.classList.remove("is-shaken"), 900);
}

export function startChristmas(): void {
  const canvases = ["snow-back", "snow-front"].map((id) => document.getElementById(id) as HTMLCanvasElement);
  const layers: Layer[] = canvases.map((canvas) => ({ canvas, ctx: canvas.getContext("2d")!, flakes: [], width: 0 }));
  let last = 0;
  let frame = 0;

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;
    wind += (targetWind + Math.sin(time / 5) * 16 - wind) * Math.min(1, dt * 1.5);
    layers.forEach(({ ctx, flakes }, i) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const flake of flakes) {
        move(flake, dt, time);
        stamp(ctx, flake, i === 1, time);
      }
    });
    drawClumps(layers[1].ctx, dt);
    if (isOn() && !reduced.matches) frame = requestAnimationFrame(draw);
  };
  const restart = () => {
    cancelAnimationFrame(frame);
    if (!isOn()) return;
    if (!document.querySelector(".xmas-cap")) document.querySelectorAll<HTMLElement>(LEDGES).forEach(addCap);
    paintSprites();
    layers.forEach((layer, i) => resize(layer, i === 1));
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };

  addEventListener("resize", restart);
  addEventListener("pointermove", (event) => {
    targetWind = (event.clientX / innerWidth - 0.5) * 90;
  }, { passive: true });
  reduced.addEventListener("change", restart);
  document.addEventListener("maingoo:christmas", restart);
  document.getElementById("theme-toggle")?.addEventListener("click", () => requestAnimationFrame(restart));
  restart();
}
