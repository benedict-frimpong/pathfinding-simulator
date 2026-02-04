import { useEffect, useMemo, useRef, useState } from "react";
import { ALGO, CELL, TOOL, WEIGHT_COST } from "../pathfinding/constants";
import { runAStar, runBfs, runDijkstra } from "../pathfinding/algorithms";
import {
  clearPathStates,
  clearWalls,
  clearWeights,
  cloneGrid,
  createInitialGrid,
  reconstructPath,
} from "../pathfinding/grid";
import { generateMaze } from "../pathfinding/maze";
import { exportStateToJson, loadPersistedState, persistState } from "../pathfinding/persistence";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function usePathfindingSimulator(rows, cols) {
  const initialState = useMemo(() => loadPersistedState(rows, cols), [rows, cols]);

  const [grid, setGrid] = useState(initialState.grid);
  const [startPos, setStartPos] = useState(initialState.start);
  const [endPos, setEndPos] = useState(initialState.end);
  const [tool, setTool] = useState(initialState.tool);
  const [algo, setAlgo] = useState(initialState.algo);
  const [speed, setSpeed] = useState(initialState.speed);
  const [allowDiagonal, setAllowDiagonal] = useState(initialState.allowDiagonal);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState({ visited: 0, pathLen: 0, status: "Ready" });
  const [focusCell, setFocusCell] = useState(initialState.start);
  const [runHistory, setRunHistory] = useState([]);

  const isPointerDownRef = useRef(false);
  const stopRef = useRef(false);
  const frontierTimeoutsRef = useRef([]);
  const runIdRef = useRef(1);

  useEffect(() => {
    return () => {
      stopRef.current = true;
      for (const id of frontierTimeoutsRef.current) {
        clearTimeout(id);
      }
      frontierTimeoutsRef.current = [];
    };
  }, []);

  useEffect(() => {
    persistState({
      grid,
      startPos,
      endPos,
      tool,
      algo,
      speed,
      allowDiagonal,
    });
  }, [grid, startPos, endPos, tool, algo, speed, allowDiagonal]);

  function clearFrontierTimers() {
    for (const id of frontierTimeoutsRef.current) {
      clearTimeout(id);
    }
    frontierTimeoutsRef.current = [];
  }

  function buildScenarioKey(sourceGrid, sourceStart, sourceEnd, diagonal) {
    const compact = sourceGrid.map((row) =>
      row
        .map((cell) => {
          const isStart = cell.r === sourceStart.r && cell.c === sourceStart.c;
          const isEnd = cell.r === sourceEnd.r && cell.c === sourceEnd.c;
          if (isStart) return "S";
          if (isEnd) return "E";
          if (cell.type === CELL.WALL) return "W";
          if (cell.weight > 1 || cell.type === CELL.WEIGHT) return `T${cell.weight ?? WEIGHT_COST}`;
          return ".";
        })
        .join("")
    );

    return `${diagonal ? "D1" : "D0"}|${sourceStart.r},${sourceStart.c}|${sourceEnd.r},${sourceEnd.c}|${compact.join("/")}`;
  }

  function appendRunResult({ scenarioKey, visited, pathLen, status, selectedAlgo }) {
    const row = {
      id: runIdRef.current++,
      algo: selectedAlgo,
      allowDiagonal,
      visited,
      pathLen,
      status,
      scenarioKey,
    };

    setRunHistory((prev) => [row, ...prev].slice(0, 20));
  }

  function normalizeStaticCells(next) {
    next[startPos.r][startPos.c].type = CELL.START;
    next[startPos.r][startPos.c].weight = 1;
    next[endPos.r][endPos.c].type = CELL.END;
    next[endPos.r][endPos.c].weight = 1;
  }

  function scheduleFrontierDecay(r, c) {
    const decayMs = Math.max(60, speed * 3);

    const timeoutId = setTimeout(() => {
      if (stopRef.current) {
        return;
      }

      setGrid((prev) => {
        const next = cloneGrid(prev);
        const cell = next[r][c];
        const isStart = r === startPos.r && c === startPos.c;
        const isEnd = r === endPos.r && c === endPos.c;

        if (!isStart && !isEnd && cell.type === CELL.FRONTIER) {
          cell.type = cell.weight > 1 ? CELL.WEIGHT : CELL.EMPTY;
        }

        normalizeStaticCells(next);
        return next;
      });
    }, decayMs);

    frontierTimeoutsRef.current.push(timeoutId);
  }

  function applyTool(r, c) {
    setGrid((prev) => {
      const next = clearPathStates(prev);
      const cell = next[r][c];
      const isStart = r === startPos.r && c === startPos.c;
      const isEnd = r === endPos.r && c === endPos.c;

      if (tool === TOOL.START) {
        if (isEnd) {
          return next;
        }
        next[startPos.r][startPos.c].type = next[startPos.r][startPos.c].weight > 1 ? CELL.WEIGHT : CELL.EMPTY;
        cell.type = CELL.START;
        cell.weight = 1;
        setStartPos({ r, c });
      } else if (tool === TOOL.END) {
        if (isStart) {
          return next;
        }
        next[endPos.r][endPos.c].type = next[endPos.r][endPos.c].weight > 1 ? CELL.WEIGHT : CELL.EMPTY;
        cell.type = CELL.END;
        cell.weight = 1;
        setEndPos({ r, c });
      } else if (tool === TOOL.WALL) {
        if (isStart || isEnd) {
          return next;
        }
        cell.weight = 1;
        cell.type = cell.type === CELL.WALL ? CELL.EMPTY : CELL.WALL;
      } else if (tool === TOOL.WEIGHT) {
        if (isStart || isEnd) {
          return next;
        }
        if (cell.type === CELL.WEIGHT) {
          cell.type = CELL.EMPTY;
          cell.weight = 1;
        } else {
          cell.type = CELL.WEIGHT;
          cell.weight = WEIGHT_COST;
        }
      } else if (tool === TOOL.ERASE) {
        if (isStart || isEnd) {
          return next;
        }
        cell.type = CELL.EMPTY;
        cell.weight = 1;
      }

      normalizeStaticCells(next);
      return next;
    });

    setFocusCell({ r, c });
    setStats((prev) => ({ ...prev, visited: 0, pathLen: 0, status: "Edited grid (cleared path)" }));
  }

  function handlePointerDown(r, c) {
    if (isRunning) {
      return;
    }
    isPointerDownRef.current = true;
    applyTool(r, c);
  }

  function handlePointerEnter(r, c) {
    if (isRunning || !isPointerDownRef.current) {
      return;
    }

    if (tool === TOOL.WALL || tool === TOOL.ERASE || tool === TOOL.WEIGHT) {
      applyTool(r, c);
    }
  }

  function handlePointerUp() {
    isPointerDownRef.current = false;
  }

  function focusMove(dr, dc) {
    setFocusCell((prev) => {
      const nr = Math.max(0, Math.min(rows - 1, prev.r + dr));
      const nc = Math.max(0, Math.min(cols - 1, prev.c + dc));
      return { r: nr, c: nc };
    });
  }

  function handleGridKeyDown(event) {
    if (isRunning) {
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      focusMove(-1, 0);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusMove(1, 0);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusMove(0, -1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusMove(0, 1);
      return;
    }

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      applyTool(focusCell.r, focusCell.c);
    }
  }

  function resetAll() {
    if (isRunning) {
      return;
    }

    clearFrontierTimers();

    const fresh = createInitialGrid(rows, cols);
    setGrid(fresh.grid);
    setStartPos(fresh.start);
    setEndPos(fresh.end);
    setFocusCell(fresh.start);
    setTool(TOOL.WALL);
    setAlgo(ALGO.ASTAR);
    setAllowDiagonal(false);
    setStats({ visited: 0, pathLen: 0, status: "Reset complete" });
  }

  function clearOnlyPath() {
    if (isRunning) {
      return;
    }

    clearFrontierTimers();

    setGrid((prev) => {
      const next = clearPathStates(prev);
      normalizeStaticCells(next);
      return next;
    });

    setStats((prev) => ({ ...prev, visited: 0, pathLen: 0, status: "Cleared path/visited/frontier" }));
  }

  function clearOnlyWalls() {
    if (isRunning) {
      return;
    }

    clearFrontierTimers();

    setGrid((prev) => {
      const next = clearWalls(prev);
      normalizeStaticCells(next);
      return next;
    });

    setStats((prev) => ({ ...prev, status: "Cleared walls" }));
  }

  function clearOnlyWeights() {
    if (isRunning) {
      return;
    }

    clearFrontierTimers();

    setGrid((prev) => {
      const next = clearWeights(prev);
      normalizeStaticCells(next);
      return next;
    });

    setStats((prev) => ({ ...prev, status: "Cleared weighted terrain" }));
  }

  function buildMaze(type) {
    if (isRunning) {
      return;
    }

    clearFrontierTimers();

    setGrid((prev) => generateMaze(prev, startPos, endPos, type));
    setStats((prev) => ({ ...prev, visited: 0, pathLen: 0, status: `Generated ${type === "prims" ? "Prim's" : "recursive backtracking"} maze` }));
  }

  function stopRun() {
    clearFrontierTimers();
    stopRef.current = true;
    setIsRunning(false);
    setStats((prev) => ({ ...prev, status: "Stopped" }));
  }

  function runSelectedAlgorithm(workGrid, selectedAlgo) {
    const options = { allowDiagonal };

    if (selectedAlgo === ALGO.DIJKSTRA) {
      return runDijkstra(workGrid, startPos, endPos, options);
    }

    if (selectedAlgo === ALGO.BFS) {
      return runBfs(workGrid, startPos, endPos, options);
    }

    return runAStar(workGrid, startPos, endPos, options);
  }

  async function executeRun(selectedAlgo, sourceGrid) {
    clearFrontierTimers();
    stopRef.current = false;
    setIsRunning(true);
    setAlgo(selectedAlgo);

    const cleanGrid = clearPathStates(cloneGrid(sourceGrid));
    normalizeStaticCells(cleanGrid);
    const scenarioKey = buildScenarioKey(cleanGrid, startPos, endPos, allowDiagonal);
    let visitedCount = 0;

    setGrid(cleanGrid);
    setStats({
      visited: 0,
      pathLen: 0,
      status: selectedAlgo === ALGO.BFS ? "Running... (BFS ignores weighted costs)" : `Running... (${selectedAlgo.toUpperCase()})`,
    });

    const workGrid = cloneGrid(cleanGrid);
    normalizeStaticCells(workGrid);

    const result = runSelectedAlgorithm(workGrid, selectedAlgo);

    for (const event of result.events) {
      if (stopRef.current) {
        setIsRunning(false);
        return false;
      }

      const cell = event.cell;
      const isStart = cell.r === startPos.r && cell.c === startPos.c;
      const isEnd = cell.r === endPos.r && cell.c === endPos.c;

      setGrid((prev) => {
        const next = cloneGrid(prev);
        const cur = next[cell.r][cell.c];

        if (cur.type === CELL.WALL || isStart || isEnd) {
          normalizeStaticCells(next);
          return next;
        }

        if (event.kind === "frontier") {
          if (![CELL.VISITED, CELL.PATH].includes(cur.type)) {
            cur.type = CELL.FRONTIER;
          }
        } else if (event.kind === "visit") {
          cur.type = CELL.VISITED;
        }

        normalizeStaticCells(next);
        return next;
      });

      if (event.kind === "frontier") {
        scheduleFrontierDecay(cell.r, cell.c);
      }

      if (event.kind === "visit") {
        visitedCount += 1;
        setStats((prev) => ({ ...prev, visited: visitedCount }));
      }

      await sleep(speed);
    }

    if (!result.foundEnd) {
      setIsRunning(false);
      setStats((prev) => ({ ...prev, status: "No path found (blocked)" }));
      appendRunResult({ scenarioKey, visited: visitedCount, pathLen: null, status: "No path", selectedAlgo });
      return true;
    }

    const endCell = workGrid[endPos.r][endPos.c];
    const path = reconstructPath(endCell, startPos);

    for (const cell of path) {
      if (stopRef.current) {
        setIsRunning(false);
        return false;
      }

      const isStart = cell.r === startPos.r && cell.c === startPos.c;
      const isEnd = cell.r === endPos.r && cell.c === endPos.c;

      setGrid((prev) => {
        const next = cloneGrid(prev);
        const cur = next[cell.r][cell.c];

        if (!isStart && !isEnd && cur.type !== CELL.WALL) {
          cur.type = CELL.PATH;
        }

        normalizeStaticCells(next);
        return next;
      });

      await sleep(Math.max(10, Math.floor(speed * 0.8)));
    }

    setIsRunning(false);
    const pathLen = Math.max(0, path.length - 1);
    setStats((prev) => ({ ...prev, pathLen, status: "Done" }));
    appendRunResult({ scenarioKey, visited: visitedCount, pathLen, status: "Done", selectedAlgo });
    return true;
  }

  async function run() {
    if (isRunning) {
      return;
    }

    await executeRun(algo, grid);
  }

  async function runAll() {
    if (isRunning) {
      return;
    }

    const baseline = clearPathStates(cloneGrid(grid));
    normalizeStaticCells(baseline);
    const originalAlgo = algo;
    const queue = [ALGO.BFS, ALGO.DIJKSTRA, ALGO.ASTAR];

    for (const selectedAlgo of queue) {
      if (stopRef.current) {
        break;
      }

      const completed = await executeRun(selectedAlgo, baseline);
      if (!completed) {
        break;
      }
    }

    setAlgo(originalAlgo);
  }

  function exportScenario() {
    const json = exportStateToJson({ grid, startPos, endPos, tool, algo, speed, allowDiagonal });
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pathfinding-scenario.json";
    anchor.click();

    URL.revokeObjectURL(url);
    setStats((prev) => ({ ...prev, status: "Exported scenario JSON" }));
  }

  const currentScenarioKey = useMemo(
    () => buildScenarioKey(grid, startPos, endPos, allowDiagonal),
    [grid, startPos, endPos, allowDiagonal]
  );

  function clearRunHistory() {
    setRunHistory([]);
    setStats((prev) => ({ ...prev, status: "Cleared run history" }));
  }

  return {
    grid,
    tool,
    setTool,
    algo,
    setAlgo,
    speed,
    setSpeed,
    allowDiagonal,
    setAllowDiagonal,
    isRunning,
    stats,
    focusCell,
    setFocusCell,
    handlePointerDown,
    handlePointerEnter,
    handlePointerUp,
    handleGridKeyDown,
    run,
    runAll,
    stopRun,
    clearOnlyPath,
    clearOnlyWalls,
    clearOnlyWeights,
    buildMaze,
    resetAll,
    exportScenario,
    runHistory,
    currentScenarioKey,
    clearRunHistory,
  };
}
