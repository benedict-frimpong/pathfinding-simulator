export const DEFAULT_ROWS = 22;
export const DEFAULT_COLS = 32;

export const CELL = {
  EMPTY: "empty",
  START: "start",
  END: "end",
  WALL: "wall",
  WEIGHT: "weight",
  FRONTIER: "frontier",
  VISITED: "visited",
  PATH: "path",
};

export const TOOL = {
  START: "start",
  END: "end",
  WALL: "wall",
  WEIGHT: "weight",
  ERASE: "erase",
};

export const ALGO = {
  ASTAR: "astar",
  DIJKSTRA: "dijkstra",
  BFS: "bfs",
};

export const STORAGE_KEY = "pathfinding-simulator-state-v1";
export const WEIGHT_COST = 5;
