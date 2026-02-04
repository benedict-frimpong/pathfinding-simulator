import { CELL } from "./constants";
import {
  getNeighbors,
  getTraversalCost,
  keyForCell,
  manhattan,
  octile,
  resetCellMetadata,
} from "./grid";

function makeSortedOpenSet() {
  const arr = [];

  return {
    push(node) {
      arr.push(node);
    },
    popMin(compareFn) {
      arr.sort(compareFn);
      return arr.shift();
    },
    isEmpty() {
      return arr.length === 0;
    },
  };
}

function getHeuristic(a, b, allowDiagonal) {
  return allowDiagonal ? octile(a, b) : manhattan(a, b);
}

export function runDijkstra(grid, startPos, endPos, options = {}) {
  const { allowDiagonal = false } = options;
  const start = grid[startPos.r][startPos.c];
  const end = grid[endPos.r][endPos.c];

  resetCellMetadata(grid);
  start.g = 0;

  const open = makeSortedOpenSet();
  const events = [];
  const closed = new Set();

  open.push({ key: keyForCell(start), cell: start });

  while (!open.isEmpty()) {
    const currentWrap = open.popMin((a, b) => a.cell.g - b.cell.g);
    const current = currentWrap.cell;
    const key = currentWrap.key;

    if (closed.has(key)) {
      continue;
    }

    closed.add(key);
    events.push({ kind: "visit", cell: current });

    if (current.r === end.r && current.c === end.c) {
      return { events, foundEnd: true };
    }

    for (const { cell: neighbor, moveCost } of getNeighbors(current, grid, { allowDiagonal })) {
      if (neighbor.type === CELL.WALL) {
        continue;
      }

      const neighborKey = keyForCell(neighbor);
      if (closed.has(neighborKey)) {
        continue;
      }

      const tentativeG = current.g + moveCost * getTraversalCost(neighbor);
      if (tentativeG < neighbor.g) {
        neighbor.g = tentativeG;
        neighbor.parent = current;

        open.push({ key: neighborKey, cell: neighbor });
        events.push({ kind: "frontier", cell: neighbor });
      }
    }
  }

  return { events, foundEnd: false };
}

export function runAStar(grid, startPos, endPos, options = {}) {
  const { allowDiagonal = false } = options;
  const start = grid[startPos.r][startPos.c];
  const end = grid[endPos.r][endPos.c];

  resetCellMetadata(grid);
  start.g = 0;
  start.f = getHeuristic(start, end, allowDiagonal);

  const open = makeSortedOpenSet();
  const events = [];
  const closed = new Set();

  open.push({ key: keyForCell(start), cell: start });

  while (!open.isEmpty()) {
    const currentWrap = open.popMin((a, b) => a.cell.f - b.cell.f);
    const current = currentWrap.cell;
    const key = currentWrap.key;

    if (closed.has(key)) {
      continue;
    }

    closed.add(key);
    events.push({ kind: "visit", cell: current });

    if (current.r === end.r && current.c === end.c) {
      return { events, foundEnd: true };
    }

    for (const { cell: neighbor, moveCost } of getNeighbors(current, grid, { allowDiagonal })) {
      if (neighbor.type === CELL.WALL) {
        continue;
      }

      const neighborKey = keyForCell(neighbor);
      if (closed.has(neighborKey)) {
        continue;
      }

      const tentativeG = current.g + moveCost * getTraversalCost(neighbor);
      if (tentativeG < neighbor.g) {
        neighbor.g = tentativeG;
        neighbor.f = tentativeG + getHeuristic(neighbor, end, allowDiagonal);
        neighbor.parent = current;

        open.push({ key: neighborKey, cell: neighbor });
        events.push({ kind: "frontier", cell: neighbor });
      }
    }
  }

  return { events, foundEnd: false };
}

export function runBfs(grid, startPos, endPos, options = {}) {
  const { allowDiagonal = false } = options;
  const start = grid[startPos.r][startPos.c];
  const end = grid[endPos.r][endPos.c];

  resetCellMetadata(grid);
  start.g = 0;

  const queue = [start];
  const events = [];
  const discovered = new Set([keyForCell(start)]);

  while (queue.length > 0) {
    const current = queue.shift();

    events.push({ kind: "visit", cell: current });

    if (current.r === end.r && current.c === end.c) {
      return { events, foundEnd: true };
    }

    for (const { cell: neighbor } of getNeighbors(current, grid, { allowDiagonal })) {
      if (neighbor.type === CELL.WALL) {
        continue;
      }

      const neighborKey = keyForCell(neighbor);
      if (discovered.has(neighborKey)) {
        continue;
      }

      discovered.add(neighborKey);
      neighbor.g = current.g + 1;
      neighbor.parent = current;

      queue.push(neighbor);
      events.push({ kind: "frontier", cell: neighbor });
    }
  }

  return { events, foundEnd: false };
}
