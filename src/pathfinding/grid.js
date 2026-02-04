import { CELL, WEIGHT_COST } from "./constants";

export function inBounds(r, c, rows, cols) {
  return r >= 0 && r < rows && c >= 0 && c < cols;
}

export function manhattan(a, b) {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

export function octile(a, b) {
  const dx = Math.abs(a.r - b.r);
  const dy = Math.abs(a.c - b.c);
  const f = Math.SQRT2 - 1;
  return dx < dy ? f * dx + dy : f * dy + dx;
}

export function createInitialGrid(rows, cols) {
  const grid = [];

  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        r,
        c,
        type: CELL.EMPTY,
        weight: 1,
        g: Infinity,
        f: Infinity,
        parent: null,
      });
    }
    grid.push(row);
  }

  const start = { r: Math.floor(rows / 2), c: Math.floor(cols / 4) };
  const end = { r: Math.floor(rows / 2), c: Math.floor((cols * 3) / 4) };

  grid[start.r][start.c].type = CELL.START;
  grid[end.r][end.c].type = CELL.END;

  return { grid, start, end };
}

export function cloneGrid(grid) {
  return grid.map((row) => row.map((cell) => ({ ...cell })));
}

export function clearPathStates(grid) {
  const next = cloneGrid(grid);

  for (const row of next) {
    for (const cell of row) {
      if ([CELL.FRONTIER, CELL.VISITED, CELL.PATH].includes(cell.type)) {
        cell.type = cell.weight > 1 ? CELL.WEIGHT : CELL.EMPTY;
      }
      cell.g = Infinity;
      cell.f = Infinity;
      cell.parent = null;
    }
  }

  return next;
}

export function clearWalls(grid) {
  const next = cloneGrid(grid);

  for (const row of next) {
    for (const cell of row) {
      if (cell.type === CELL.WALL) {
        cell.type = CELL.EMPTY;
      }
    }
  }

  return next;
}

export function clearWeights(grid) {
  const next = cloneGrid(grid);

  for (const row of next) {
    for (const cell of row) {
      if (cell.type === CELL.WEIGHT) {
        cell.type = CELL.EMPTY;
        cell.weight = 1;
      }
    }
  }

  return next;
}

export function getNeighbors(cell, grid, { allowDiagonal = false } = {}) {
  const dirs = allowDiagonal
    ? [
        { dr: -1, dc: 0 },
        { dr: 1, dc: 0 },
        { dr: 0, dc: -1 },
        { dr: 0, dc: 1 },
        { dr: -1, dc: -1 },
        { dr: -1, dc: 1 },
        { dr: 1, dc: -1 },
        { dr: 1, dc: 1 },
      ]
    : [
        { dr: -1, dc: 0 },
        { dr: 1, dc: 0 },
        { dr: 0, dc: -1 },
        { dr: 0, dc: 1 },
      ];

  const rows = grid.length;
  const cols = grid[0].length;
  const neighbors = [];

  for (const { dr, dc } of dirs) {
    const nr = cell.r + dr;
    const nc = cell.c + dc;

    if (inBounds(nr, nc, rows, cols)) {
      const neighbor = grid[nr][nc];
      const moveCost = Math.abs(dr) + Math.abs(dc) === 2 ? Math.SQRT2 : 1;
      neighbors.push({ cell: neighbor, moveCost });
    }
  }

  return neighbors;
}

export function getTraversalCost(cell) {
  return cell.weight > 1 ? WEIGHT_COST : 1;
}

export function reconstructPath(endCell, startPos) {
  const path = [];
  let cur = endCell;

  while (cur) {
    path.push(cur);
    if (cur.r === startPos.r && cur.c === startPos.c) {
      break;
    }
    cur = cur.parent;
  }

  path.reverse();
  return path;
}

export function resetCellMetadata(grid) {
  for (const row of grid) {
    for (const cell of row) {
      cell.g = Infinity;
      cell.f = Infinity;
      cell.parent = null;
    }
  }
}

export function keyForCell(cell) {
  return `${cell.r},${cell.c}`;
}

export function getCellAriaLabel(cell) {
  const base = `Row ${cell.r + 1}, Column ${cell.c + 1}`;

  if (cell.type === CELL.START) return `${base}, start node`;
  if (cell.type === CELL.END) return `${base}, end node`;
  if (cell.type === CELL.WALL) return `${base}, wall`;
  if (cell.type === CELL.WEIGHT) return `${base}, weighted terrain cost ${WEIGHT_COST}`;
  if (cell.type === CELL.PATH) return `${base}, shortest path`;
  if (cell.type === CELL.VISITED) return `${base}, visited`;
  if (cell.type === CELL.FRONTIER) return `${base}, frontier`;
  return `${base}, empty`;
}
