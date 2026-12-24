/**
 * Girih, the star pattern of Central Asian tilework, drawn the way its builders planned it: polygons
 * in contact (E. H. Hankin, 1925). From the middle of every side two lines run inwards at the same
 * angle and stop where they meet the neighbour's line.
 *
 * The grid is made of octagons and squares. With the angle near 0 the lines lie on the grid itself;
 * as it grows, eight-pointed stars open up inside.
 */
const TAU = Math.PI * 2;

/** The strands inside one regular polygon with `n` sides. `apothem` is the distance to a side. */
function star(cx: number, cy: number, n: number, apothem: number, turn: number, angle: number) {
  const half = Math.PI / n;
  // Distance to the point where two neighbouring lines meet, on the way to a corner.
  const inner = (apothem * Math.cos(angle)) / Math.cos(angle - half);
  let d = "";
  for (let i = 0; i < n; i++) {
    const side = turn + (i * TAU) / n;
    const at = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    d += `${i ? "L" : "M"}${at(apothem, side)}L${at(inner, side + half)}`;
  }
  return `${d}Z`;
}

/** One repeating tile of size `size`: an octagon in the middle and a quarter of a square in each corner. */
export function girihTile(size: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  const side = size / (1 + Math.SQRT2);
  const corners = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ];
  return star(size / 2, size / 2, 8, size / 2, 0, angle) + corners.map(([x, y]) => star(x, y, 4, side / 2, Math.PI / 4, angle)).join("");
}

/** The grid under the pattern: the octagon's own outline. */
export function girihGrid(size: number) {
  const r = size / 2 / Math.cos(Math.PI / 8);
  const p = Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (i * TAU) / 8;
    return `${(size / 2 + r * Math.cos(a)).toFixed(2)} ${(size / 2 + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${p.join("L")}Z`;
}
