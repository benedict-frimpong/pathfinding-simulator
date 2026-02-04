import { describe, expect, it } from "vitest";
import { CELL } from "./constants";
import { createInitialGrid } from "./grid";
import { exportStateToJson, importStateFromJson } from "./persistence";

describe("scenario persistence", () => {
  it("exports and imports weighted walls consistently", () => {
    const { grid, start, end } = createInitialGrid(8, 8);

    grid[1][1].type = CELL.WALL;
    grid[2][2].type = CELL.WEIGHT;
    grid[2][2].weight = 5;

    const json = exportStateToJson({
      grid,
      startPos: start,
      endPos: end,
      tool: "wall",
      algo: "astar",
      speed: 25,
      allowDiagonal: true,
    });

    const imported = importStateFromJson(json, 8, 8);

    expect(imported.grid[1][1].type).toBe(CELL.WALL);
    expect(imported.grid[2][2].type).toBe(CELL.WEIGHT);
    expect(imported.grid[2][2].weight).toBe(5);
    expect(imported.allowDiagonal).toBe(true);
  });
});
