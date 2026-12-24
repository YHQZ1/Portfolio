import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import SiteStats from "../SiteStats";
import LocalTime from "./LocalTime";
import WorkTiles from "./WorkTiles";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <div className={`${styles.entrance} flex flex-col`}>
      <section aria-labelledby="hero-name" className={styles.hero}>
        <div className={styles.drawing}>
          <div className={styles.identity}>
            <h1
              id="hero-name"
              className={styles.name}
              aria-label="Uttkarsh Ruparel"
            >
              <span>Uttkarsh</span>
              <span> Ruparel</span>
            </h1>
            <p className={styles.focus}>
              I turn complex backend problems into services I can test, deploy,
              and debug end to end. I like understanding how requests move
              through a system, where bottlenecks form, and what happens when a
              dependency fails. My goal is to make those systems easier to run
              and maintain.
            </p>
          </div>

          <dl className={styles.annotations}>
            <div className={styles.annotation}>
              <dt className={styles.annotationIndex}>01 / Practice</dt>
              <dd>
                <p>Software engineer</p>
                <p className={styles.annotationDetail}>Services & APIs</p>
              </dd>
            </div>
            <div className={styles.annotation}>
              <dt className={styles.annotationIndex}>02 / Focus</dt>
              <dd>
                <p>Backend & infrastructure</p>
                <p className={styles.annotationDetail}>
                  Go · TypeScript · Rust
                </p>
              </dd>
            </div>
            <div className={styles.annotation}>
              <dt className={styles.annotationIndex}>03 / Currently</dt>
              <dd>
                <p>
                  <Link
                    to="/about#work-experience"
                    className={styles.detailLink}
                  >
                    TraceLink <FiArrowUpRight aria-hidden="true" />
                  </Link>
                </p>
                <p className={styles.annotationDetail}>
                  Software engineering intern
                </p>
              </dd>
            </div>
            <div className={styles.annotation}>
              <dt className={styles.annotationIndex}>04 / Based in</dt>
              <dd>
                <p>Pune, India</p>
                <p className={styles.coordinates}>18.5204° N / 73.8567° E</p>
              </dd>
            </div>
            <div className={styles.annotation}>
              <dt className={styles.annotationIndex}>05 / Local time</dt>
              <dd>
                <LocalTime />
                <p className={styles.annotationDetail}>UTC +05:30</p>
              </dd>
            </div>
            <SiteStats variant="annotation" label="06 / Visitors" />
          </dl>
        </div>
      </section>

      <div className={styles.workEntrance} data-page-reveal>
        <WorkTiles />
      </div>
    </div>
  );
}
