import { ALGO, CELL, STORAGE_KEY, TOOL } from "./constants";
import { createInitialGrid } from "./grid";

function canUseStorage() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return !!window.localStorage;
  } catch {
    return false;
  }
}

function normalizeCellType(type) {
  if (Object.values(CELL).includes(type)) {
    return type;
  }
  return CELL.EMPTY;
}

function sanitizeGrid(payloadGrid, rows, cols, startPos, endPos) {
  const { grid } = createInitialGrid(rows, cols);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sourceCell = payloadGrid?.[r]?.[c];
      const nextCell = grid[r][c];

      if (!sourceCell) {
        continue;
      }

      const isStart = r === startPos.r && c === startPos.c;
      const isEnd = r === endPos.r && c === endPos.c;

      const type = normalizeCellType(sourceCell.type);
      const weight = sourceCell.weight && sourceCell.weight > 1 ? sourceCell.weight : 1;

      nextCell.weight = weight;

      if (isStart) {
        nextCell.type = CELL.START;
      } else if (isEnd) {
        nextCell.type = CELL.END;
      } else if ([CELL.WALL, CELL.WEIGHT, CELL.EMPTY].includes(type)) {
        nextCell.type = type;
      } else {
        nextCell.type = weight > 1 ? CELL.WEIGHT : CELL.EMPTY;
      }
    }
  }

  return grid;
}

export function loadPersistedState(rows, cols) {
  const fallback = {
    ...createInitialGrid(rows, cols),
    tool: TOOL.WALL,
    algo: ALGO.ASTAR,
    speed: 25,
    allowDiagonal: false,
  };

  if (!canUseStorage()) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw);

    const start = parsed?.startPos ?? fallback.start;
    const end = parsed?.endPos ?? fallback.end;

    const startPos = {
      r: Number.isInteger(start?.r) ? start.r : fallback.start.r,
      c: Number.isInteger(start?.c) ? start.c : fallback.start.c,
    };

    const endPos = {
      r: Number.isInteger(end?.r) ? end.r : fallback.end.r,
      c: Number.isInteger(end?.c) ? end.c : fallback.end.c,
    };

    const grid = sanitizeGrid(parsed?.grid, rows, cols, startPos, endPos);

    return {
      grid,
      start: startPos,
      end: endPos,
      tool: Object.values(TOOL).includes(parsed?.tool) ? parsed.tool : TOOL.WALL,
      algo: Object.values(ALGO).includes(parsed?.algo) ? parsed.algo : ALGO.ASTAR,
      speed: Number.isFinite(parsed?.speed) ? Math.max(5, Math.min(100, parsed.speed)) : 25,
      allowDiagonal: !!parsed?.allowDiagonal,
    };
  } catch {
    return fallback;
  }
}

export function serializeState({ grid, startPos, endPos, tool, algo, speed, allowDiagonal }) {
  return {
    grid: grid.map((row) =>
      row.map((cell) => ({
        type: cell.type,
        weight: cell.weight ?? 1,
      }))
    ),
    startPos,
    endPos,
    tool,
    algo,
    speed,
    allowDiagonal,
    version: 1,
  };
}

export function persistState(state) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState(state)));
  } catch {
    // Ignore storage issues (quota/private mode).
  }
}

export function exportStateToJson(state) {
  return JSON.stringify(serializeState(state), null, 2);
}

export function importStateFromJson(jsonText, rows, cols) {
  const parsed = JSON.parse(jsonText);
  const fallback = createInitialGrid(rows, cols);
  const startPos = parsed?.startPos ?? fallback.start;
  const endPos = parsed?.endPos ?? fallback.end;

  const grid = sanitizeGrid(parsed?.grid, rows, cols, startPos, endPos);

  return {
    grid,
    startPos,
    endPos,
    tool: Object.values(TOOL).includes(parsed?.tool) ? parsed.tool : TOOL.WALL,
    algo: Object.values(ALGO).includes(parsed?.algo) ? parsed.algo : ALGO.ASTAR,
    speed: Number.isFinite(parsed?.speed) ? Math.max(5, Math.min(100, parsed.speed)) : 25,
    allowDiagonal: !!parsed?.allowDiagonal,
  };
}
