export type Layer = HTMLElement | SVGElement;

/**
 * rect  an element that paints a box (background, border or shadow): a frame
 * text  a block of text, including its inline pieces (bold words, links)
 * media an image, icon, video or canvas
 */
export type TaskKind = "rect" | "text" | "media";

export interface TaskSpec {
  el: Layer;
  kind: TaskKind;
  /** Index of the task this one waits for (its enclosing frame or text), or -1. */
  parent: number;
}

export const MEDIA_SELECTOR = "img,svg,video,canvas,picture";
const IGNORED_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);

export function isMedia(el: Element): boolean {
  return el.matches(MEDIA_SELECTOR);
}

function hasOwnText(el: Element): boolean {
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      return true;
    }
  }
  return false;
}

/** False for fully transparent colors in any of the forms browsers report. */
export function isVisibleColor(color: string): boolean {
  const c = color.trim();
  if (!c || c === "transparent") return false;
  if (/^rgba\(.*,\s*0(\.0+)?\)$/.test(c)) return false;
  if (/\/\s*0(\.0+)?%?\s*\)$/.test(c)) return false;
  return true;
}

/** Does this element draw a visible box of its own? */
export function paintsBox(cs: CSSStyleDeclaration, pageBg: string): boolean {
  if (cs.backgroundImage && cs.backgroundImage !== "none") return true;
  // A real shadow always has pixel offsets; "none" (or "currentcolor none"
  // in some engines) has none.
  if (/\dpx/.test(cs.boxShadow ?? "")) return true;

  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    const width = Number.parseFloat(
      cs.getPropertyValue(`border-${side.toLowerCase()}-width`)
    );
    const color = cs.getPropertyValue(`border-${side.toLowerCase()}-color`);
    const style = cs.getPropertyValue(`border-${side.toLowerCase()}-style`);
    if (width > 0 && style !== "none" && isVisibleColor(color)) return true;
  }

  // A background the same as the page's is invisible, so it is not a frame.
  const bg = cs.backgroundColor;
  return isVisibleColor(bg) && bg !== pageBg;
}

/**
 * Walks the rendered page and returns the build tasks in document order, so a
 * task's parent always comes before it. Subtrees marked `data-swarm-skip` are
 * left alone.
 */
export function collectTasks(root: Element): TaskSpec[] {
  const out: TaskSpec[] = [];
  const pageBg = getComputedStyle(document.body).backgroundColor;

  const push = (el: Layer, kind: TaskKind, parent: number) => {
    out.push({ el, kind, parent });
    return out.length - 1;
  };

  const walk = (el: Element, parent: number, insideTextBlock: boolean) => {
    if (IGNORED_TAGS.has(el.tagName)) return;
    if (el.hasAttribute("data-swarm-skip")) return;
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;

    const cs = getComputedStyle(el);
    if (cs.display === "none") return;

    if (isMedia(el)) {
      push(el, "media", parent);
      return;
    }

    // Inline pieces of a text block are typed along with it; only a piece
    // with its own box (an inline code chip) gets a frame of its own.
    if (insideTextBlock && cs.display.startsWith("inline")) {
      if (paintsBox(cs, pageBg)) push(el, "rect", parent);
      return;
    }

    let current = parent;
    if (paintsBox(cs, pageBg)) current = push(el, "rect", current);

    const ownsText = hasOwnText(el);
    if (ownsText) current = push(el, "text", current);

    for (const child of el.children) walk(child, current, ownsText);
  };

  walk(root, -1, false);
  return out;
}
