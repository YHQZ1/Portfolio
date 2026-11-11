import { AGENTS, type AgentSpec } from "./agents";
import type { Layer, TaskKind, TaskSpec } from "./collect";
import type { SoundName } from "../../lib/sounds";

/** Class that hides each kind of task until an agent builds it. */
export const PENDING: Record<TaskKind, string> = {
  rect: "swarm-box-pending",
  text: "swarm-text-pending",
  media: "swarm-media-pending",
};
const FADE_BOX = "swarm-box-in";
const FADE_TEXT = "swarm-text-in";

/** Multiplies every animation duration. Higher is calmer. */
const CALM = 1.4;

/** Crew size: a few always around, more join as work piles up or you scroll fast. */
const MIN_AGENTS = 8;
const MAX_AGENTS = 40;
const INTRO_AGENTS = 14;
/** An agent with nothing to do for this long wanders off (while the crew is above minimum). */
const IDLE_LEAVE_MS = 2500;

/** Silence kept between one gear burst and the next. */
const BURST_GAP_MS = 55;

const TICK_MS = 90;

const CURSOR_SVG =
  '<svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">' +
  '<path d="M1.5 1.5v16l4.6-4.2 3.3 6.9 2.9-1.4-3.3-6.8 6.3-.4z" ' +
  'fill="currentColor" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>';

export interface Swarm {
  /** Reveal everything immediately and tear the overlay down. */
  skip: () => void;
}

export interface SwarmSound {
  isOn: () => boolean;
  toggle: () => void;
  play: (name: SoundName) => void;
}

interface Options {
  host: HTMLElement;
  /** Tasks in document order (parents before children). */
  tasks: TaskSpec[];
  /** Viewport point the swarm spawns from (the BUILD button). */
  origin: { x: number; y: number };
  sound: SwarmSound;
  onDone: () => void;
}

interface Task {
  el: Layer;
  kind: TaskKind;
  parent: Task | null;
  /** Top edge in document coordinates. */
  docTop: number;
  /** Becomes available once the scroll frontier passes this point. */
  gate: number;
  /** For media: the opacity to fade back up to. */
  opacity: number;
  /** For text: the same element also has a frame, so fade rather than wipe. */
  onFrame: boolean;
  state: "wait" | "active" | "done";
}

interface Agent {
  spec: AgentSpec;
  cursor: HTMLElement;
  sel: HTMLElement;
  dim: HTMLElement;
  caret: HTMLElement;
  selAnim?: Animation;
  caretAnim?: Animation;
  busy: boolean;
  leaving: boolean;
  idleSince: number;
  x: number;
  y: number;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  html?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

/** The tight box around an element's text, so selections hug it. */
function textBox(layer: Layer, box: Box): Box {
  const range = document.createRange();
  range.selectNodeContents(layer);
  const r = range.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return box;

  const left = Math.max(box.left, r.left);
  const top = Math.max(box.top, r.top);
  const right = Math.min(box.right, r.right);
  const bottom = Math.min(box.bottom, r.bottom);
  if (right - left < 2 || bottom - top < 2) return box;
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

export function startSwarm({
  host,
  tasks: specs,
  origin,
  sound,
  onDone,
}: Options): Swarm {
  let cancelled = false;
  let completed = false;
  let tornDown = false;
  let done = 0;

  // ------------------------------------------------ read pass, then write pass
  // Every measurement happens before any class change, so the browser only
  // computes style and layout once instead of once per task.
  const scroll0 = window.scrollY;
  const tasks: Task[] = [];
  const framed = new Set<Layer>();
  for (const spec of specs) {
    const rect = spec.el.getBoundingClientRect();
    const opacity =
      spec.kind === "media"
        ? Number.parseFloat(getComputedStyle(spec.el).opacity)
        : 1;
    if (spec.kind === "rect") framed.add(spec.el);
    tasks.push({
      el: spec.el,
      kind: spec.kind,
      parent: spec.parent >= 0 ? tasks[spec.parent] : null,
      docTop: rect.top + scroll0,
      gate: rect.top + scroll0,
      opacity: Number.isNaN(opacity) ? 1 : opacity,
      onFrame: spec.kind === "text" && framed.has(spec.el),
      state: "wait",
    });
  }
  // A frame must be ready as soon as anything inside it is needed.
  for (let i = tasks.length - 1; i >= 0; i--) {
    const parent = tasks[i].parent;
    if (parent && tasks[i].gate < parent.gate) parent.gate = tasks[i].gate;
  }
  for (const task of tasks) task.el.classList.add(PENDING[task.kind]);

  const total = tasks.length;

  // ------------------------------------------------------------- timing
  const sleepers = new Set<{ id: number; resolve: () => void }>();
  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      if (cancelled) return resolve();
      const entry = { id: 0, resolve };
      entry.id = window.setTimeout(() => {
        sleepers.delete(entry);
        resolve();
      }, ms);
      sleepers.add(entry);
    });

  const timeouts = new Set<number>();
  const later = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      if (!cancelled) fn();
    }, ms);
    timeouts.add(id);
  };

  // ---------------------------------------------------- frontier & tempo
  // Work unlocks as the bottom of the screen passes it, and stays unlocked.
  let frontier = scroll0 + window.innerHeight;
  let lastScroll = scroll0;
  let lastTick = performance.now();
  let velocity = 0; // px per second, smoothed
  let availableCount = 0;

  const available = () =>
    tasks.filter(
      (t) =>
        t.state === "wait" &&
        t.gate <= frontier &&
        (!t.parent || t.parent.state === "done")
    );

  // Builds speed up as you scroll faster or as unlocked work piles up.
  const pace = () => {
    const crew = Math.max(1, liveAgents());
    const boost = clamp(
      1 + velocity / 1900 + (availableCount / crew) * 0.24,
      1,
      2.15
    );
    return CALM / boost;
  };

  /** Prefers on-screen work, top to bottom, close to where the agent is. */
  const pick = (agent: Agent): Task | undefined => {
    const scrollY = window.scrollY;
    const top = -40;
    const bottom = window.innerHeight;
    let best: Task | undefined;
    let bestScore = Infinity;
    for (const t of available()) {
      const y = t.docTop - scrollY;
      const zone = y >= top && y <= bottom ? 0 : y < top ? 1 : 2;
      const score =
        zone * 1e6 +
        (zone === 1 ? top - y : y) * 0.6 +
        Math.abs(y - agent.y) * 0.4;
      if (score < bestScore) {
        bestScore = score;
        best = t;
      }
    }
    return best;
  };

  // ------------------------------------------------------------- sound
  // Each build gives one short "trr"; bursts never overlap, so many agents at
  // once stay a rhythm instead of one constant whirr.
  let burstFreeAt = 0;
  const tickBurst = (count: number, span: number) => {
    const now = performance.now();
    if (now < burstFreeAt) return;
    burstFreeAt = now + span + BURST_GAP_MS;
    for (let i = 0; i < count; i++) {
      later(count > 1 ? (i / (count - 1)) * span : 0, () => sound.play("gear"));
    }
  };

  // ---------------------------------------------------------------- HUD
  const hud = el("div", "sw-hud");
  const faces = el("div", "sw-faces");
  const agentCount = el("b", "sw-n", "0");
  const doneCount = el("b", "sw-d", "0");
  const totalCount = el("span", "sw-t", String(total));
  const bar = el("i", "sw-bar");
  const barFill = el("i", "");
  bar.appendChild(barFill);
  const hint = el("span", "sw-hint", "scroll to keep building");
  const soundBtn = el("button", "sw-sound");
  soundBtn.type = "button";
  const skipBtn = el("button", "sw-skip", "Skip");
  skipBtn.type = "button";

  for (const spec of AGENTS.slice(0, 5)) {
    const face = el("span", "sw-face");
    face.style.background = spec.color;
    faces.appendChild(face);
  }

  const agentsLabel = el("span", "sw-lbl");
  agentsLabel.append(agentCount, " agents");
  const layersLabel = el("span", "sw-lbl");
  layersLabel.append(doneCount, "/", totalCount, " layers");
  hud.append(faces, agentsLabel, layersLabel, bar, hint, soundBtn, skipBtn);
  host.appendChild(hud);

  const renderSoundLabel = (on: boolean) => {
    soundBtn.textContent = on ? "Sound on" : "Sound off";
    soundBtn.setAttribute("aria-pressed", String(on));
  };
  renderSoundLabel(sound.isOn());
  soundBtn.addEventListener("click", () => {
    const next = !sound.isOn();
    sound.toggle();
    renderSoundLabel(next);
  });

  const updateHud = () => {
    agentCount.textContent = String(liveAgents());
    doneCount.textContent = String(done);
    barFill.style.width = `${total ? (done / total) * 100 : 100}%`;
    const busy = agents.some((a) => a.busy);
    const below = tasks.some((t) => t.state === "wait" && t.gate > frontier);
    hint.style.opacity = !completed && !busy && below ? "1" : "0";
  };

  // ------------------------------------------------------------- agents
  const agents: Agent[] = [];
  let spawned = 0;
  const liveAgents = () => agents.filter((a) => !a.leaving).length;

  const place = (agent: Agent, x: number, y: number) => {
    agent.x = x;
    agent.y = y;
    agent.cursor.style.transitionDuration = "0ms";
    agent.cursor.style.transform = `translate(${x}px, ${y}px)`;
  };

  const moveTo = (agent: Agent, x: number, y: number, ms: number) => {
    agent.x = x;
    agent.y = y;
    agent.cursor.style.transitionDuration = `${ms}ms`;
    agent.cursor.style.transform = `translate(${x}px, ${y}px)`;
    return sleep(ms);
  };

  const spawn = (x: number, y: number, delay = 0) => {
    const spec = AGENTS[spawned++ % AGENTS.length];
    const cursor = el(
      "div",
      "sw-cur",
      `${CURSOR_SVG}<span class="sw-tag">${spec.name}</span>`
    );
    const sel = el("div", "sw-sel");
    const dim = el("span", "sw-dim");
    sel.appendChild(dim);
    const caret = el("div", "sw-caret");
    for (const node of [cursor, sel, caret])
      node.style.setProperty("--c", spec.color);
    host.append(sel, caret, cursor);

    const agent: Agent = {
      spec,
      cursor,
      sel,
      dim,
      caret,
      busy: false,
      leaving: false,
      idleSince: performance.now(),
      x,
      y,
    };
    place(agent, x, y);
    agents.push(agent);
    void runAgent(agent, delay);
  };

  /** Agents join from the left or right edge, part way down the screen. */
  const spawnFromEdge = () => {
    const left = Math.random() < 0.5;
    spawn(
      left ? -30 : window.innerWidth + 30,
      rand(0.2, 0.8) * window.innerHeight
    );
  };

  const despawn = (agent: Agent) => {
    agent.cursor.remove();
    agent.sel.remove();
    agent.caret.remove();
    const i = agents.indexOf(agent);
    if (i >= 0) agents.splice(i, 1);
  };

  // ------------------------------------------------------------- building
  const finish = (task: Task) => {
    task.state = "done";
    done += 1;
    updateHud();
    if (done >= total) complete();
  };

  /** Shows a task's real content, with or without an entrance. */
  const reveal = (
    task: Task,
    ms: number,
    steps = 1,
    clip?: [number, number]
  ) => {
    const { el: node, kind } = task;
    if (!node.classList.contains(PENDING[kind])) return;

    if (ms <= 0 || typeof node.animate !== "function") {
      node.classList.remove(PENDING[kind]);
      return;
    }

    if (kind === "rect") {
      node.classList.add(FADE_BOX);
      node.classList.remove(PENDING.rect);
      later(ms + 60, () => node.classList.remove(FADE_BOX));
    } else if (kind === "media") {
      node.classList.remove(PENDING.media);
      node.animate([{ opacity: 0 }, { opacity: task.opacity }], {
        duration: ms,
        easing: "ease-out",
      });
    } else if (task.onFrame || !clip) {
      node.classList.add(FADE_TEXT);
      node.classList.remove(PENDING.text);
      later(ms + 60, () => node.classList.remove(FADE_TEXT));
    } else {
      // Typing wipes left to right across the text itself, in step with the caret.
      node.classList.remove(PENDING.text);
      const wipe = (right: number) => `inset(-20px ${right}px -20px -20px)`;
      node.animate([{ clipPath: wipe(clip[0]) }, { clipPath: wipe(clip[1]) }], {
        duration: ms,
        easing: `steps(${steps}, end)`,
      });
    }
  };

  const build = async (agent: Agent, task: Task) => {
    const box = task.el.getBoundingClientRect();
    const onScreen = box.bottom > 0 && box.top < window.innerHeight;
    if (box.width < 2 || box.height < 2 || !onScreen) {
      // Scrolled past or collapsed: nobody is watching, so skip the show.
      reveal(task, 0);
      finish(task);
      await sleep(8);
      return;
    }

    const k = pace();
    const target = task.kind === "text" ? textBox(task.el, box) : box;

    // 1. Glide to the top-left corner; short hops are quick.
    const hop = Math.hypot(target.left - agent.x, target.top - agent.y);
    await moveTo(
      agent,
      target.left,
      target.top,
      clamp(150 + hop * 0.4, 160, 620) * k
    );
    if (cancelled) return;

    // 2. Drag out the box. Frames and media get a gray placeholder fill.
    const { sel, dim, caret } = agent;
    const drag =
      clamp(140 + (target.width + target.height) * 0.2, 160, 380) * k;
    sel.classList.toggle("is-placeholder", task.kind !== "text");
    sel.style.left = `${target.left}px`;
    sel.style.top = `${target.top}px`;
    sel.style.opacity = "1";
    dim.textContent = `${Math.round(target.width)} × ${Math.round(target.height)}`;
    agent.selAnim?.cancel();
    agent.selAnim = sel.animate(
      [
        { width: "0px", height: "0px" },
        { width: `${target.width}px`, height: `${target.height}px` },
      ],
      { duration: drag, easing: "ease-out", fill: "forwards" }
    );
    await moveTo(agent, target.right, target.bottom, drag);
    if (cancelled) return;

    // 3. Fill it in.
    let ms: number;
    if (task.kind === "text") {
      const chars = (task.el.textContent ?? "").trim().length;
      const steps = Math.max(1, Math.min(chars, 32));
      ms = clamp(chars * 16, 260, 900) * k;

      caret.style.left = `${target.left}px`;
      caret.style.top = `${target.top}px`;
      caret.style.height = `${Math.min(target.height, 22)}px`;
      caret.style.opacity = "1";
      agent.caretAnim?.cancel();
      agent.caretAnim = caret.animate(
        [
          { transform: "translateX(0)" },
          { transform: `translateX(${target.width}px)` },
        ],
        { duration: ms, easing: `steps(${steps}, end)`, fill: "forwards" }
      );

      tickBurst(Math.min(steps, 4), 80);
      reveal(task, ms, steps, [
        Math.max(0, box.right - target.left),
        Math.max(0, box.right - target.right),
      ]);
    } else {
      ms = (task.kind === "rect" ? 380 : 420) * k;
      tickBurst(task.kind === "rect" ? 2 : 3, task.kind === "rect" ? 40 : 70);
      reveal(task, ms);
    }

    finish(task); // children may start now
    await sleep(ms + 100 * k);
    caret.style.opacity = "0";
    sel.style.opacity = "0";
  };

  const runAgent = async (agent: Agent, delay: number) => {
    await sleep(delay + 34); // let the spawn position commit before gliding
    agent.cursor.style.opacity = "1";

    while (!cancelled) {
      const task = pick(agent);

      if (task) {
        task.state = "active";
        agent.busy = true;
        await build(agent, task);
        agent.busy = false;
        agent.idleSince = performance.now();
        continue;
      }

      // Nothing to do. Hang around a moment, then leave if the crew is big.
      const idle = performance.now() - agent.idleSince;
      if (idle > IDLE_LEAVE_MS && liveAgents() > MIN_AGENTS) {
        agent.leaving = true;
        const exitLeft = agent.x < window.innerWidth / 2;
        await moveTo(
          agent,
          exitLeft ? -40 : window.innerWidth + 40,
          agent.y,
          600
        );
        despawn(agent);
        updateHud();
        return;
      }

      // Drift a little while waiting, so idle agents still feel alive.
      if (Math.random() < 0.3) {
        void moveTo(
          agent,
          clamp(agent.x + rand(-60, 60), 10, window.innerWidth - 10),
          clamp(agent.y + rand(-40, 40), 10, window.innerHeight - 10),
          700
        );
      }
      await sleep(160);
    }
  };

  // -------------------------------------------------------------- the tick
  const tick = () => {
    if (cancelled) return;
    const now = performance.now();
    const dt = Math.max((now - lastTick) / 1000, 0.001);
    lastTick = now;

    const scrollY = window.scrollY;
    const instant = Math.abs(scrollY - lastScroll) / dt;
    lastScroll = scrollY;
    velocity = Math.max(
      velocity * Math.exp(-dt * 1.2),
      velocity * 0.7 + instant * 0.3
    );
    frontier = Math.max(frontier, scrollY + window.innerHeight);

    availableCount = available().length;

    // Grow the crew when work piles up or you scroll fast.
    const want = clamp(
      MIN_AGENTS + Math.floor(velocity / 40) + Math.floor(availableCount / 2),
      MIN_AGENTS,
      MAX_AGENTS
    );
    const idle = agents.filter((a) => !a.leaving && !a.busy).length;
    for (let n = 0; n < 3; n++) {
      if (liveAgents() >= want || availableCount <= idle + n) break;
      spawnFromEdge();
    }

    updateHud();
  };
  const ticker = window.setInterval(tick, TICK_MS);

  // ----------------------------------------------------------- lifecycle
  const teardown = () => {
    if (tornDown) return;
    tornDown = true;
    cancelled = true;
    window.clearInterval(ticker);
    for (const s of sleepers) {
      window.clearTimeout(s.id);
      s.resolve();
    }
    sleepers.clear();
    for (const id of timeouts) window.clearTimeout(id);
    timeouts.clear();

    // The overlay host is reused for the next page, so remove everything this
    // swarm drew.
    hud.remove();
    for (const agent of [...agents]) despawn(agent);
  };

  const revealAll = () => {
    for (const task of tasks) {
      task.el.classList.remove(PENDING[task.kind], FADE_BOX, FADE_TEXT);
    }
  };

  function complete() {
    if (completed) return;
    completed = true;
    hint.style.opacity = "0";
    hud.classList.add("is-done");
    window.setTimeout(() => {
      teardown();
      onDone();
    }, 1400);
  }

  const skip = () => {
    teardown();
    revealAll();
    onDone();
  };

  skipBtn.addEventListener("click", skip);

  updateHud();
  if (total === 0) {
    complete();
  } else {
    // The opening crew bursts out of the BUILD button.
    for (let i = 0; i < INTRO_AGENTS; i++) spawn(origin.x, origin.y, i * 40);
  }

  return { skip };
}
