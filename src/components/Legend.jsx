export function Legend({ styles }) {
  return (
    <section className={styles.legend}>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.start}`} /> Start
      </div>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.end}`} /> End
      </div>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.wall}`} /> Wall
      </div>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.weight}`} /> Weight
      </div>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.frontier}`} /> Frontier
      </div>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.visited}`} /> Visited
      </div>
      <div className={styles.legendItem}>
        <span className={`${styles.swatch} ${styles.path}`} /> Path
      </div>
    </section>
  );
}
