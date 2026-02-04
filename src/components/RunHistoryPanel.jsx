import { ALGO } from "../pathfinding/constants";

const ALGO_LABEL = {
  [ALGO.ASTAR]: "A*",
  [ALGO.DIJKSTRA]: "Dijkstra",
  [ALGO.BFS]: "BFS",
};

export function RunHistoryPanel({ styles, runHistory, currentScenarioKey, clearRunHistory, setAlgo }) {
  return (
    <aside className={styles.historyPanel}>
      <div className={styles.historyHeader}>
        <h2 className={styles.historyTitle}>Run Results</h2>
        <button className={styles.smallBtn} onClick={clearRunHistory} disabled={runHistory.length === 0}>
          Clear
        </button>
      </div>

      <div className={styles.historyHint}>Run different algorithms on the same setup and compare rows.</div>

      <div className={styles.historyList}>
        {runHistory.length === 0 ? (
          <div className={styles.historyEmpty}>No runs yet. Press Run to start collecting results.</div>
        ) : (
          runHistory.map((row) => {
            const sameScenario = row.scenarioKey === currentScenarioKey;

            return (
              <div key={row.id} className={`${styles.historyRow} ${sameScenario ? styles.historyMatch : ""}`}>
                <div className={styles.historyRowTop}>
                  <strong>{ALGO_LABEL[row.algo] ?? row.algo}</strong>
                  <button className={styles.smallBtn} onClick={() => setAlgo(row.algo)}>
                    Use
                  </button>
                </div>
                <div className={styles.historyMeta}>Visited: {row.visited}</div>
                <div className={styles.historyMeta}>Path: {row.pathLen === null ? "No path" : row.pathLen}</div>
                <div className={styles.historyMeta}>Diagonal: {row.allowDiagonal ? "On" : "Off"}</div>
                {!sameScenario && <div className={styles.historyWarn}>Different grid conditions</div>}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
