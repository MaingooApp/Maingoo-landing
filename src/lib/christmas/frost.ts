/** One arm of an ice crystal, with its side needles; six turned copies make the crystal. */
export function crystalArm(length: number): string {
  let path = `M0 0V${-length}`;
  for (let at = 0.22; at < 0.95; at += 0.13) {
    const y = -length * at;
    const side = length * 0.36 * (1 - Math.abs(at - 0.45));
    for (const dir of [-1, 1]) {
      path += `M0 ${y.toFixed(1)}l${(dir * side).toFixed(1)} ${(-side * 0.6).toFixed(1)}`;
      path += `M${(dir * side * 0.55).toFixed(1)} ${(y - side * 0.33).toFixed(1)}l${(dir * side * 0.05).toFixed(1)} ${(-side * 0.36).toFixed(1)}`;
    }
  }
  return path;
}

export function icicles(width: number, random: () => number): string {
  let path = "M0 0";
  let x = 0;
  while (x < width) {
    const w = 9 + random() * 17;
    const h = random() < 0.25 ? 44 + random() * 34 : 10 + random() * 24;
    path += `L${x.toFixed(1)} 7Q${(x + w * 0.42).toFixed(1)} 9 ${(x + w * 0.5).toFixed(1)} ${h.toFixed(1)}Q${(x + w * 0.58).toFixed(1)} 9 ${(x + w).toFixed(1)} 7`;
    x += w;
  }
  return `${path}V0Z`;
}
