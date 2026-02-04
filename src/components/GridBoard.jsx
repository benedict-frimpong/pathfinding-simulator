import { useEffect, useRef } from "react";
import { CELL } from "../pathfinding/constants";
import { getCellAriaLabel } from "../pathfinding/grid";

export function GridBoard({
  styles,
  grid,
  cols,
  rows,
  focusCell,
  setFocusCell,
  handlePointerDown,
  handlePointerEnter,
  handlePointerUp,
  handleGridKeyDown,
}) {
  const activeCellRef = useRef(null);

  useEffect(() => {
    activeCellRef.current?.focus();
  }, [focusCell]);

  return (
    <section className={styles.gridWrap}>
      <div
        className={styles.grid}
        role="grid"
        aria-label="Pathfinding grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, 18px)`,
          gridTemplateRows: `repeat(${rows}, 18px)`,
        }}
      >
        {grid.map((row) =>
          row.map((cell) => {
            const isFocused = focusCell.r === cell.r && focusCell.c === cell.c;
            const classes = [styles.cell, styles[cell.type] || "", isFocused ? styles.focusedCell : ""].filter(Boolean).join(" ");

            return (
              <button
                key={`${cell.r}-${cell.c}`}
                ref={isFocused ? activeCellRef : null}
                type="button"
                className={classes}
                role="gridcell"
                aria-label={getCellAriaLabel(cell)}
                aria-current={cell.type === CELL.START || cell.type === CELL.END ? "true" : undefined}
                tabIndex={isFocused ? 0 : -1}
                onFocus={() => setFocusCell({ r: cell.r, c: cell.c })}
                onKeyDown={handleGridKeyDown}
                onPointerDown={() => handlePointerDown(cell.r, cell.c)}
                onPointerEnter={() => handlePointerEnter(cell.r, cell.c)}
                onPointerUp={handlePointerUp}
                title={`(${cell.r}, ${cell.c})`}
              />
            );
          })
        )}
      </div>
    </section>
  );
}
