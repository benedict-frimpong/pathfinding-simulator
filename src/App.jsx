import styles from "./App.module.css";
import { ControlPanel } from "./components/ControlPanel";
import { GridBoard } from "./components/GridBoard";
import { HelpPanel } from "./components/HelpPanel";
import { Legend } from "./components/Legend";
import { RunHistoryPanel } from "./components/RunHistoryPanel";
import { usePathfindingSimulator } from "./hooks/usePathfindingSimulator";
import { DEFAULT_COLS, DEFAULT_ROWS } from "./pathfinding/constants";

export default function App() {
  const rows = DEFAULT_ROWS;
  const cols = DEFAULT_COLS;

  const {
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
  } = usePathfindingSimulator(rows, cols);

  return (
    <div className={styles.page} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Pathfinding Algorithm Simulator</h1>
          <p className={styles.subtitle}>Edit the grid, choose an algorithm, and compare search strategies visually.</p>
        </div>
      </header>

      <ControlPanel
        styles={styles}
        tool={tool}
        setTool={setTool}
        algo={algo}
        setAlgo={setAlgo}
        speed={speed}
        setSpeed={setSpeed}
        allowDiagonal={allowDiagonal}
        setAllowDiagonal={setAllowDiagonal}
        isRunning={isRunning}
        run={run}
        runAll={runAll}
        stopRun={stopRun}
        clearOnlyPath={clearOnlyPath}
        clearOnlyWalls={clearOnlyWalls}
        clearOnlyWeights={clearOnlyWeights}
        buildMaze={buildMaze}
        resetAll={resetAll}
        exportScenario={exportScenario}
        stats={stats}
      />

      <Legend styles={styles} />

      <main className={styles.main}>
        <HelpPanel styles={styles} />
        <div className={styles.boardArea}>
          <GridBoard
            styles={styles}
            grid={grid}
            rows={rows}
            cols={cols}
            focusCell={focusCell}
            setFocusCell={setFocusCell}
            handlePointerDown={handlePointerDown}
            handlePointerEnter={handlePointerEnter}
            handlePointerUp={handlePointerUp}
            handleGridKeyDown={handleGridKeyDown}
          />
          <RunHistoryPanel
            styles={styles}
            runHistory={runHistory}
            currentScenarioKey={currentScenarioKey}
            clearRunHistory={clearRunHistory}
            setAlgo={setAlgo}
          />
        </div>
      </main>
    </div>
  );
}
