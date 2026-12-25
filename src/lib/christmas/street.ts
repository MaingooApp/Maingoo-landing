import { seeded } from "./random";

// The snowy street under the hero: one venue per business type of the headline, in the same order.
export const GROUND = 300;
export const STREET_HEIGHT = 350;

type Kind = "house" | "truck" | "hut";
type Roof = "gable" | "flat" | "mansard";

interface Venue {
  name: string;
  w: number;
  h: number;
  wall: string;
  accent: string;
  roof: Roof;
  icon: string;
  kind?: Kind;
}

const venues: Venue[] = [
  { name: "Restaurante", w: 168, h: 200, wall: "#c9705a", accent: "#2f5a44", roof: "mansard", icon: "M7 3v7a2 2 0 004 0V3M9 12v9M17 3c-2 2-3 5-3 8h3zM17 11v10" },
  { name: "Bar", w: 112, h: 158, wall: "#e2b36a", accent: "#a63a3a", roof: "gable", icon: "M6 3h12l-2 9a4 4 0 01-8 0zM12 16v5M8 21h8" },
  { name: "Cafetería", w: 136, h: 184, wall: "#7fa79a", accent: "#7a4a2e", roof: "flat", icon: "M4 9h12v6a4 4 0 01-4 4H8a4 4 0 01-4-4zM16 10h2a2 2 0 010 5h-2M8 3v3M12 3v3" },
  { name: "Buffet", w: 128, h: 150, wall: "#d9c7a8", accent: "#3a7154", roof: "gable", icon: "M4 16a8 8 0 0116 0zM3 19h18M12 8V6" },
  { name: "Coctelería", w: 124, h: 214, wall: "#5d6f9a", accent: "#b8863a", roof: "flat", icon: "M4 4h16l-8 9zM12 13v8M8 21h8M15 4l3-2" },
  { name: "Catering", w: 126, h: 166, wall: "#cf8f7a", accent: "#274838", roof: "mansard", icon: "M3 17h18M5 17a7 7 0 0114 0M12 10V8M6 21h12" },
  { name: "Cervecería", w: 144, h: 194, wall: "#b5563f", accent: "#c08a2c", roof: "gable", icon: "M5 7h10v13H5zM15 10h3a2 2 0 012 2v3a2 2 0 01-2 2h-3M5 7a3 3 0 013-3 3 3 0 015 0 2 2 0 012 3" },
  { name: "Foodtruck", w: 170, h: 92, wall: "#4a8c68", accent: "#c8443c", roof: "flat", icon: "", kind: "truck" },
  { name: "Chiringuito", w: 138, h: 98, wall: "#b98a55", accent: "#2f7d8c", roof: "gable", icon: "", kind: "hut" },
  { name: "Heladería", w: 114, h: 176, wall: "#e6a9b0", accent: "#3f8c8a", roof: "flat", icon: "M7 11l5 10 5-10zM7 11a5 5 0 0110 0" },
  { name: "Panadería", w: 134, h: 156, wall: "#e0c08a", accent: "#8a4b2a", roof: "gable", icon: "M4 15c0-5 4-8 8-8s8 3 8 8c-2 1-4 0-5-2-2 1-4 1-6 0-1 2-3 3-5 2z" },
  { name: "Pizzería", w: 142, h: 202, wall: "#d8d2c2", accent: "#b8322e", roof: "mansard", icon: "M3 6c6-3 12-3 18 0l-9 15zM9 9h.01M14 9h.01M12 14h.01" },
  { name: "Hamburguesería", w: 156, h: 172, wall: "#86a06a", accent: "#a63a3a", roof: "flat", icon: "M4 11a8 6 0 0116 0zM4 14h16M5 17h14a3 3 0 01-3 3H8a3 3 0 01-3-3z" },
];

const BULBS = ["#e5484d", "#f4c04e", "#5fc08a", "#6fb7e8"];

/** Snow lying on a horizontal edge, with soft drips below it. */
export function snowLedge(x: number, y: number, w: number, thick: number, random: () => number): string {
  const steps = Math.max(3, Math.round(w / 13));
  const step = w / steps;
  let path = `M${x} ${y + 2}Q${x} ${y - thick} ${x + thick} ${y - thick}H${x + w - thick}Q${x + w} ${y - thick} ${x + w} ${y + 2}`;
  for (let i = steps; i > 0; i--) {
    const drop = 2 + random() * thick * 0.8;
    path += `Q${(x + step * (i - 0.5)).toFixed(1)} ${(y + 2 + drop * 2).toFixed(1)} ${(x + step * (i - 1)).toFixed(1)} ${y + 2}`;
  }
  return `<path class="x-snow" d="${path}Z"/>`;
}

function lights(x: number, y: number, w: number): string {
  const count = Math.round(w / 12);
  return Array.from({ length: count + 1 }, (_, i) => {
    const sag = Math.sin((i / count) * Math.PI * 3) ** 2 * 5;
    return `<circle class="x-bulb" cx="${(x + (w / count) * i).toFixed(1)}" cy="${(y + sag).toFixed(1)}" r="2.1" fill="${BULBS[i % 4]}"/>`;
  }).join("");
}

function awning(x: number, y: number, w: number, color: string, random: () => number): string {
  const count = Math.round(w / 12);
  const step = w / count;
  const stripes = Array.from({ length: count }, (_, i) => {
    const left = x + i * step;
    return `<path fill="${i % 2 ? "#f6f1e7" : color}" d="M${left} ${y}h${step}v17a${step / 2} 5 0 01${-step} 0z"/>`;
  }).join("");
  return `<g class="x-paint">${stripes}</g>${snowLedge(x - 2, y, w + 4, 7, random)}`;
}

function wreath(cx: number, cy: number, r: number): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2f6b49" stroke-width="3.6"/><circle cx="${cx - r}" cy="${cy}" r="1.3" fill="#e5484d"/><circle cx="${cx + r * 0.7}" cy="${cy - r * 0.7}" r="1.3" fill="#e5484d"/><path d="M${cx - 4} ${cy + r + 2}l4-3 4 3-4 1z" fill="#d23c40"/>`;
}

const ROOFS: Record<Roof, (v: Venue, top: number, random: () => number) => string> = {
  gable: ({ w }, top) => {
    const peak = top - w * 0.36;
    return `<path class="x-roof" d="M-7 ${top + 3}L${w / 2} ${peak}L${w + 7} ${top + 3}z"/>
      <circle class="x-window" cx="${w / 2}" cy="${top - w * 0.12}" r="7"/>
      <path class="x-snow" d="M-11 ${top + 6}Q-9 ${top - 3} -2 ${top - 6}L${w / 2 - 6} ${peak - 9}Q${w / 2} ${peak - 14} ${w / 2 + 6} ${peak - 9}L${w + 2} ${top - 6}Q${w + 9} ${top - 3} ${w + 11} ${top + 6}Q${w + 3} ${top + 10} ${w - 6} ${top - 1}L${w / 2} ${peak + 9}L6 ${top - 1}Q-3 ${top + 10} -11 ${top + 6}z"/>`;
  },
  flat: ({ w }, top, random) =>
    `<rect class="x-roof" x="-4" y="${top - 9}" width="${w + 8}" height="12" rx="1.5"/>${snowLedge(-6, top - 9, w + 12, 11, random)}`,
  mansard: ({ w }, top, random) =>
    `<path class="x-roof" d="M-4 ${top + 2}L10 ${top - 38}H${w - 10}L${w + 4} ${top + 2}z"/>
      ${[0.28, 0.72].map((at) => `<path class="x-paint" fill="#efe6d6" d="M${w * at - 11} ${top - 2}v-20l11-9 11 9v20z"/><rect class="x-window" x="${w * at - 6}" y="${top - 20}" width="12" height="17" rx="1"/><path class="x-snow" d="M${w * at - 14} ${top - 19}L${w * at} ${top - 34}L${w * at + 14} ${top - 19}L${w * at} ${top - 28}z"/>`).join("")}
      ${snowLedge(8, top - 38, w - 16, 11, random)}${snowLedge(-6, top + 2, w + 12, 5, random)}`,
};

function upperWindows({ w }: Venue, top: number): string {
  const cols = w > 130 ? 3 : 2;
  const rows = Math.max(0, Math.floor((GROUND - 130 - top) / 36));
  const gap = w / cols;
  let out = "";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = gap * (col + 0.5) - 9;
      const y = top + 14 + row * 36;
      out += `<rect class="x-frame" x="${x - 2}" y="${y - 2}" width="22" height="26" rx="2"/><rect class="x-window" x="${x}" y="${y}" width="18" height="22" rx="1"/><path class="x-bars" d="M${x + 9} ${y}v22M${x} ${y + 10}h18"/><path class="x-snow" d="M${x - 5} ${y + 25}q2-5 7-4h14q5-1 7 4z"/>`;
    }
  }
  return out;
}

function house(v: Venue, random: () => number): string {
  const top = GROUND - v.h;
  const sign = GROUND - 122;
  const glass = v.w - 56;
  const size = v.name.length > 11 ? 14 : 15;
  return `
    <rect x="${v.w * 0.7}" y="${top - 58}" width="16" height="50" class="x-roof"/>${snowLedge(v.w * 0.7 - 2, top - 58, 20, 6, random)}
    <rect class="x-paint" fill="${v.wall}" x="0" y="${top}" width="${v.w}" height="${v.h}"/>
    ${ROOFS[v.roof](v, top, random)}
    ${upperWindows(v, top)}
    <rect class="x-paint" fill="${v.accent}" x="6" y="${sign}" width="${v.w - 12}" height="23" rx="3"/>
    <text class="x-sign" x="${v.w / 2}" y="${sign + 16.5}" font-size="${size}">${v.name}</text>
    <rect class="x-frame" x="8" y="${GROUND - 70}" width="${glass + 4}" height="58" rx="2"/>
    <rect class="x-window x-shop" x="10" y="${GROUND - 68}" width="${glass}" height="54" rx="1"/>
    <g class="x-icon" transform="translate(${10 + glass / 2 - 17} ${GROUND - 53}) scale(1.4)"><path d="${v.icon}"/></g>
    <rect class="x-paint" fill="${v.accent}" x="${v.w - 38}" y="${GROUND - 68}" width="28" height="68" rx="2"/>
    <rect class="x-window" x="${v.w - 33}" y="${GROUND - 62}" width="18" height="32" rx="1"/>
    ${wreath(v.w - 24, GROUND - 46, 7)}
    ${awning(4, GROUND - 88, v.w - 8, v.accent, random)}
    ${lights(8, sign - 5, v.w - 16)}
    ${snowLedge(6, GROUND - 10, glass + 8, 5, random)}`;
}

function truck(v: Venue, random: () => number): string {
  const y = GROUND - 104;
  return `
    <rect class="x-paint" fill="${v.wall}" x="0" y="${y}" width="124" height="88" rx="8"/>
    <path class="x-paint" fill="${v.wall}" d="M122 ${y + 26}h24q6 0 9 7l12 24v31h-45z"/>
    <path class="x-window" d="M130 ${y + 33}h14q4 0 6 5l8 18h-28z"/>
    <rect class="x-frame" x="12" y="${y + 30}" width="94" height="34" rx="2"/><rect class="x-window x-shop" x="14" y="${y + 32}" width="90" height="30"/>
    <rect class="x-paint" fill="#f6f1e7" x="8" y="${y + 64}" width="102" height="5" rx="2"/>
    <text class="x-sign" x="86" y="${y + 82}" font-size="12">${v.name}</text>
    ${awning(8, y + 16, 102, v.accent, random)}
    ${lights(6, y + 5, 112)}
    ${[34, 138].map((cx) => `<circle cx="${cx}" cy="${GROUND - 14}" r="15" fill="#1d2a2c"/><circle cx="${cx}" cy="${GROUND - 14}" r="6" fill="#9fb0b2"/>`).join("")}
    ${snowLedge(-2, y, 128, 13, random)}${snowLedge(122, y + 26, 30, 7, random)}`;
}

function hut(v: Venue): string {
  const top = GROUND - 92;
  return `
    <path class="x-paint" fill="#8a6238" d="M10 ${top}h7v92h-7zM121 ${top}h7v92h-7z"/>
    <rect class="x-window x-shop" x="17" y="${top + 6}" width="104" height="50"/>
    <g class="x-icon" transform="translate(52 ${top + 14}) scale(1.4)"><path d="M12 21c0-6 0-9 1-13M13 8c-3-3-7-3-9 0 4-1 6 0 9 0zM13 8c0-4 3-6 7-5-3 1-5 2-7 5zM13 8c4-1 7 1 8 5-3-2-5-4-8-5z"/></g>
    <rect class="x-paint" fill="${v.wall}" x="6" y="${GROUND - 38}" width="126" height="38" rx="2"/>
    <path class="x-bars" d="M30 ${GROUND - 38}v38M54 ${GROUND - 38}v38M78 ${GROUND - 38}v38M102 ${GROUND - 38}v38"/>
    <rect class="x-paint" fill="${v.accent}" x="22" y="${GROUND - 31}" width="94" height="21" rx="3"/>
    <text class="x-sign" x="69" y="${GROUND - 15.5}" font-size="14">${v.name}</text>
    <path class="x-paint" fill="#c79a5b" d="M-8 ${top + 8}L30 ${top - 40}H108L146 ${top + 8}z"/>
    ${lights(0, top + 10, 138)}
    <path class="x-snow" d="M-14 ${top + 8}Q-12 ${top - 2} -2 ${top - 10}L22 ${top - 42}Q28 ${top - 52} 40 ${top - 52}H98Q110 ${top - 52} 116 ${top - 42}L140 ${top - 10}Q150 ${top - 2} 152 ${top + 8}Q142 ${top + 12} 132 ${top - 2}Q120 ${top - 12} 108 ${top - 4}Q92 ${top - 18} 78 ${top - 6}Q62 ${top - 20} 46 ${top - 6}Q32 ${top - 16} 18 ${top - 2}Q-2 ${top + 14} -14 ${top + 8}z"/>`;
}

const DRAW: Record<Kind, (v: Venue, random: () => number) => string> = { house, truck, hut };

export function pine(x: number, base: number, h: number): string {
  const tiers = [0, 1, 2].map((i) => {
    const y = base - h * 0.12 - i * h * 0.25;
    const half = h * (0.32 - i * 0.075);
    const tip = y - h * 0.4;
    return `<path class="x-pine" d="M${x - half} ${y}Q${x} ${y + h * 0.05} ${x + half} ${y}L${x} ${tip}z"/><path class="x-snow" d="M${x} ${tip - 2}L${x + half * 0.62} ${y - h * 0.13}Q${x + half * 0.3} ${y - h * 0.17} ${x + half * 0.12} ${y - h * 0.1}Q${x - half * 0.15} ${y - h * 0.2} ${x - half * 0.55} ${y - h * 0.14}z"/>`;
  });
  return `<rect x="${x - 3}" y="${base - h * 0.14}" width="6" height="${h * 0.14}" fill="#5b4030"/>${tiers.join("")}`;
}

function lamp(x: number): string {
  return `<circle class="x-halo" cx="${x}" cy="${GROUND - 104}" r="62"/><path class="x-iron" d="M${x} ${GROUND}v-94M${x - 6} ${GROUND}h12M${x - 7} ${GROUND - 94}h14"/><path class="x-window x-lit" d="M${x - 6} ${GROUND - 95}l-3-18h18l-3 18z"/><path class="x-snow" d="M${x - 12} ${GROUND - 112}q2-10 12-12 10 2 12 12z"/>`;
}

export interface Street {
  width: number;
  centers: number[];
  markup: string;
}

export function buildStreet(): Street {
  const random = seeded(24);
  let x = 60;
  const centers: number[] = [];
  let markup = `<defs><radialGradient id="lamp"><stop stop-color="#ffe3a3" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>` + pine(24, GROUND + 4, 118);
  venues.forEach((venue, i) => {
    const smoke = venue.kind ? "" : `<g class="x-smoke" style="animation-delay:${-i * 1.3}s" transform-origin="${venue.w * 0.7 + 8} ${GROUND - venue.h - 64}"><circle cx="${venue.w * 0.7 + 8}" cy="${GROUND - venue.h - 70}" r="6"/><circle cx="${venue.w * 0.7 + 15}" cy="${GROUND - venue.h - 82}" r="8"/></g>`;
    markup += `<g class="x-venue" data-venue transform="translate(${x} 0)">${smoke}${DRAW[venue.kind ?? "house"](venue, random)}</g>`;
    centers.push(x + venue.w / 2);
    x += venue.w;
    const decorated = i % 2 === 0;
    markup += decorated ? lamp(x + 21) : pine(x + 24, GROUND + 5, 74 + random() * 34);
    x += decorated ? 42 : 48;
  });
  markup += pine(x + 16, GROUND + 4, 126);
  return { width: x + 60, centers, markup };
}

/** A pine wood on the hills, wide enough for any screen. */
export function buildWood(width: number, y: number, seed: number, size: number): string {
  const random = seeded(seed);
  let path = "";
  for (let x = 0; x < width; x += size * (0.35 + random() * 0.9)) {
    const h = size * (0.7 + random() * 0.8);
    const base = y + Math.sin(x / 190) * 14 + 16;
    path += `M${x.toFixed(0)} ${(base - h).toFixed(0)}l${(h * 0.26).toFixed(1)} ${h.toFixed(0)}h${(-h * 0.52).toFixed(1)}z`;
  }
  return path;
}
