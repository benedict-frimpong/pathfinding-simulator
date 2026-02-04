import { ALGO, TOOL } from "../pathfinding/constants";

export function ControlPanel({
  styles,
  tool,
  setTool,
  algo,
  setAlgo,
  speed,
  setSpeed,
  allowDiagonal,
  setAllowDiagonal,
  isRunning,
  run,
  runAll,
  stopRun,
  clearOnlyPath,
  clearOnlyWalls,
  clearOnlyWeights,
  buildMaze,
  resetAll,
  exportScenario,
  stats,
}) {
  return (
    <section className={styles.controls}>
      <div className={styles.controlGroup}>
        <label className={styles.label}>Tool</label>
        <div className={styles.seg}>
          <button className={tool === TOOL.START ? `${styles.segBtn} ${styles.active}` : styles.segBtn} onClick={() => setTool(TOOL.START)} disabled={isRunning}>
            Start
          </button>
          <button className={tool === TOOL.END ? `${styles.segBtn} ${styles.active}` : styles.segBtn} onClick={() => setTool(TOOL.END)} disabled={isRunning}>
            End
          </button>
          <button className={tool === TOOL.WALL ? `${styles.segBtn} ${styles.active}` : styles.segBtn} onClick={() => setTool(TOOL.WALL)} disabled={isRunning}>
            Wall
          </button>
          <button className={tool === TOOL.WEIGHT ? `${styles.segBtn} ${styles.active}` : styles.segBtn} onClick={() => setTool(TOOL.WEIGHT)} disabled={isRunning}>
            Weight
          </button>
          <button className={tool === TOOL.ERASE ? `${styles.segBtn} ${styles.active}` : styles.segBtn} onClick={() => setTool(TOOL.ERASE)} disabled={isRunning}>
            Erase
          </button>
        </div>
      </div>

      <div className={styles.controlGroup}>
        <label className={styles.label}>Algorithm</label>
        <select className={styles.select} value={algo} onChange={(e) => setAlgo(e.target.value)} disabled={isRunning}>
          <option value={ALGO.ASTAR}>A* (heuristic)</option>
          <option value={ALGO.DIJKSTRA}>Dijkstra</option>
          <option value={ALGO.BFS}>BFS (unweighted)</option>
        </select>
      </div>

      <div className={styles.controlGroup}>
        <label className={styles.label}>Speed (ms/step): {speed}</label>
        <input className={styles.range} type="range" min="5" max="100" step="5" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} disabled={isRunning} />
        <label className={styles.checkboxRow}>
          <input type="checkbox" checked={allowDiagonal} onChange={(e) => setAllowDiagonal(e.target.checked)} disabled={isRunning} />
          Allow diagonal movement
        </label>
      </div>

      <div className={`${styles.controlGroup} ${styles.actions}`}>
        <button className={`${styles.btn} ${styles.primary}`} onClick={run} disabled={isRunning}>
          Run
        </button>
        <button className={styles.btn} onClick={runAll} disabled={isRunning}>
          Run All
        </button>
        <button className={styles.btn} onClick={stopRun} disabled={!isRunning}>
          Stop
        </button>
        <button className={styles.btn} onClick={clearOnlyPath} disabled={isRunning}>
          Clear Path
        </button>
        <button className={styles.btn} onClick={clearOnlyWalls} disabled={isRunning}>
          Clear Walls
        </button>
        <button className={styles.btn} onClick={clearOnlyWeights} disabled={isRunning}>
          Clear Weights
        </button>
        <button className={styles.btn} onClick={() => buildMaze("recursive")} disabled={isRunning}>
          Maze: Recursive
        </button>
        <button className={styles.btn} onClick={() => buildMaze("prims")} disabled={isRunning}>
          Maze: Prim's
        </button>
        <button className={styles.btn} onClick={exportScenario} disabled={isRunning}>
          Export JSON
        </button>
        <button className={`${styles.btn} ${styles.danger}`} onClick={resetAll} disabled={isRunning}>
          Reset
        </button>
      </div>

      <div className={styles.stats} aria-live="polite">
        <div className={styles.stat}>
          <span className={styles.statLabel}>Status:</span> {stats.status}
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Visited:</span> {stats.visited}
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Path length:</span> {stats.pathLen}
        </div>
      </div>
    </section>
  );
}
