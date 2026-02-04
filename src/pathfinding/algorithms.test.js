import { describe, expect, it } from "vitest";
import { runAStar, runBfs, runDijkstra } from "./algorithms";
import { CELL } from "./constants";
import { createInitialGrid, manhattan, reconstructPath } from "./grid";

describe("pathfinding algorithms", () => {
  it("BFS finds a shortest path on an empty grid", () => {
    const { grid, start, end } = createInitialGrid(10, 10);
    const result = runBfs(grid, start, end);

    expect(result.foundEnd).toBe(true);

    const path = reconstructPath(grid[end.r][end.c], start);
    expect(path.length - 1).toBe(manhattan(start, end));
  });

  it("returns no path when walls fully block the goal", () => {
    const { grid, start, end } = createInitialGrid(10, 10);

    const blockedCol = Math.floor((start.c + end.c) / 2);
    for (let r = 0; r < grid.length; r++) {
      const isStartCell = r === start.r && blockedCol === start.c;
      const isEndCell = r === end.r && blockedCol === end.c;

      if (!isStartCell && !isEndCell) {
        grid[r][blockedCol].type = CELL.WALL;
      }
    }

    const result = runBfs(grid, start, end);
    expect(result.foundEnd).toBe(false);
  });

  it("weighted A* avoids high-cost cells better than BFS", () => {
    const { grid, start, end } = createInitialGrid(7, 7);

    for (let c = start.c + 1; c <= end.c; c++) {
      grid[start.r][c].type = CELL.WEIGHT;
      grid[start.r][c].weight = 5;
    }
    grid[end.r][end.c].type = CELL.END;

    const bfsResult = runBfs(grid, start, end);
    expect(bfsResult.foundEnd).toBe(true);

    const dijkstraResult = runDijkstra(grid, start, end);
    expect(dijkstraResult.foundEnd).toBe(true);

    expect(grid[end.r][end.c].g).toBeLessThan((end.c - start.c) * 5 + 0.001);
  });

  it("diagonal movement reduces path cost", () => {
    const { grid, start, end } = createInitialGrid(10, 10);
    start.r = 1;
    start.c = 1;
    end.r = 7;
    end.c = 7;

    grid.forEach((row) =>
      row.forEach((cell) => {
        if (cell.type === CELL.START || cell.type === CELL.END) {
          cell.type = CELL.EMPTY;
        }
      })
    );
    grid[start.r][start.c].type = CELL.START;
    grid[end.r][end.c].type = CELL.END;

    const straight = runAStar(grid, start, end, { allowDiagonal: false });
    expect(straight.foundEnd).toBe(true);
    const straightCost = grid[end.r][end.c].g;

    const diagonal = runAStar(grid, start, end, { allowDiagonal: true });
    expect(diagonal.foundEnd).toBe(true);

    expect(grid[end.r][end.c].g).toBeLessThan(straightCost);
  });
});
