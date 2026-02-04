import { CELL } from "./constants";
import { cloneGrid, clearPathStates } from "./grid";

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function inBounds(r, c, rows, cols) {
  return r > 0 && r < rows - 1 && c > 0 && c < cols - 1;
}

function blankMaze(rows, cols) {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => true));
}

function carveRecursiveBacktracking(rows, cols) {
  const walls = blankMaze(rows, cols);
  const stack = [[1, 1]];
  walls[1][1] = false;

  const dirs = [
    [0, 2],
    [0, -2],
    [2, 0],
    [-2, 0],
  ];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const candidates = [];

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc, rows, cols) && walls[nr][nc]) {
        candidates.push([nr, nc, r + dr / 2, c + dc / 2]);
      }
    }

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    const [nr, nc, br, bc] = randomItem(candidates);
    walls[nr][nc] = false;
    walls[br][bc] = false;
    stack.push([nr, nc]);
  }

  return walls;
}

function carvePrims(rows, cols) {
  const walls = blankMaze(rows, cols);
  const frontier = [];
  const visited = new Set();

  function key(r, c) {
    return `${r},${c}`;
  }

  function addFrontier(r, c) {
    const dirs = [
      [0, 2],
      [0, -2],
      [2, 0],
      [-2, 0],
    ];

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc, rows, cols) && !visited.has(key(nr, nc))) {
        frontier.push([nr, nc, r, c]);
      }
    }
  }

  const start = [1, 1];
  visited.add(key(start[0], start[1]));
  walls[start[0]][start[1]] = false;
  addFrontier(start[0], start[1]);

  while (frontier.length > 0) {
    const idx = Math.floor(Math.random() * frontier.length);
    const [r, c] = frontier.splice(idx, 1)[0];

    if (visited.has(key(r, c))) {
      continue;
    }

    const neighbors = [];
    const dirs = [
      [0, 2],
      [0, -2],
      [2, 0],
      [-2, 0],
    ];

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc, rows, cols) && visited.has(key(nr, nc))) {
        neighbors.push([nr, nc]);
      }
    }

    if (neighbors.length === 0) {
      continue;
    }

    const [pr, pc] = randomItem(neighbors);
    visited.add(key(r, c));

    walls[r][c] = false;
    walls[(r + pr) / 2][(c + pc) / 2] = false;

    addFrontier(r, c);
  }

  return walls;
}

export function generateMaze(grid, startPos, endPos, type = "recursive") {
  const rows = grid.length;
  const cols = grid[0].length;

  if (rows < 5 || cols < 5) {
    return cloneGrid(grid);
  }

  const normalizedRows = rows % 2 === 0 ? rows - 1 : rows;
  const normalizedCols = cols % 2 === 0 ? cols - 1 : cols;
  const carved = type === "prims" ? carvePrims(normalizedRows, normalizedCols) : carveRecursiveBacktracking(normalizedRows, normalizedCols);

  const next = clearPathStates(cloneGrid(grid));

  for (const row of next) {
    for (const cell of row) {
      if (cell.type !== CELL.START && cell.type !== CELL.END) {
        cell.weight = 1;
      }
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isStart = r === startPos.r && c === startPos.c;
      const isEnd = r === endPos.r && c === endPos.c;

      if (isStart) {
        next[r][c].type = CELL.START;
        continue;
      }

      if (isEnd) {
        next[r][c].type = CELL.END;
        continue;
      }

      const inCarveBounds = r < normalizedRows && c < normalizedCols;
      const open = inCarveBounds ? !carved[r][c] : false;
      next[r][c].type = open ? CELL.EMPTY : CELL.WALL;
    }
  }

  return next;
}
