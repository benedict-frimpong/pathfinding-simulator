export function HelpPanel({ styles }) {
  return (
    <aside className={styles.help}>
      <h2 className={styles.helpTitle}>Quick Instructions</h2>

      <ol className={styles.helpList}>
        <li>
          <strong>Choose a Tool</strong>: Start, End, Wall, Weight, or Erase.
        </li>
        <li>
          <strong>Edit the Grid</strong>: Click/drag (mouse or touch) to paint. Weighted cells cost more to traverse.
        </li>
        <li>
          <strong>Pick an Algorithm</strong>: Use BFS for unweighted grids; use Dijkstra/A* when weighted cells are present.
        </li>
        <li>
          <strong>Run</strong>: Press <strong>Run</strong> for one algorithm, or <strong>Run All</strong> to compare BFS, Dijkstra, and A* on the same unchanged setup.
          <div className={styles.helpHint}>Purple = frontier, Blue = visited, Gold = shortest path, Orange = weighted cells.</div>
        </li>
        <li>
          <strong>Keyboard Support</strong>: Focus any cell, move with arrow keys, press Enter/Space to apply the selected tool.
        </li>
        <li>
          <strong>Save/Share</strong>: Export JSON scenarios from the control panel. Grid settings also auto-save locally.
        </li>
      </ol>

      <div className={styles.helpTip}>Tip: Try a weighted maze and compare A* vs Dijkstra. BFS ignores weighted costs by design.</div>
    </aside>
  );
}
