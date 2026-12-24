import styles from "./NightwingDivider.module.css";

export default function NightwingDivider() {
  return (
    <div className={styles.divider}>
      <span
        className={styles.mark}
        role="img"
        aria-label="Nightwing"
        tabIndex={0}
      >
        <img
          src="/nightwing.webp"
          alt=""
          width={900}
          height={655}
          draggable={false}
        />
        <span className={styles.label} aria-hidden="true">
          Nightwing
        </span>
      </span>
    </div>
  );
}
