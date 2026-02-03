export const GRID = 8;
export const SHIPS = [2, 3, 4, 5];

export function inBounds(r, c) {
  return r >= 0 && r < GRID && c >= 0 && c < GRID;
}

export function key(r, c) {
  return `${r},${c}`;
}

export function neighbors4(r, c) {
  return [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ];
}

export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
