import { describe, expect, it } from "vitest";
import { collectTasks, isVisibleColor } from "./collect";

function mount(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  document.body.appendChild(root);
  return root;
}

const summary = (root: HTMLElement) =>
  collectTasks(root).map((t) => `${t.el.tagName.toLowerCase()}:${t.kind}`);

describe("collectTasks", () => {
  it("finds text blocks and media, not plain wrappers", () => {
    const root = mount(
      `<section><h1>Title</h1><div><p>Body</p></div><img alt="" /></section>`
    );
    expect(summary(root)).toEqual(["h1:text", "p:text", "img:media"]);
  });

  it("turns elements that paint a box into frames that come first", () => {
    const root = mount(
      `<div style="border: 1px solid rgb(10, 10, 10)"><p>Inside</p></div>`
    );
    const tasks = collectTasks(root);
    expect(tasks.map((t) => t.kind)).toEqual(["rect", "text"]);
    expect(tasks[1].parent).toBe(0); // the text waits for its frame
  });

  it("gives an element with both a box and text two tasks, box first", () => {
    const root = mount(
      `<button style="background-color: rgb(200, 0, 0)">Go</button>`
    );
    const tasks = collectTasks(root);
    expect(tasks.map((t) => t.kind)).toEqual(["rect", "text"]);
    expect(tasks[1].parent).toBe(0);
  });

  it("folds inline pieces into the text block that owns them", () => {
    const root = mount(`<p>Body <b>bold</b> and <a href="#">a link</a></p>`);
    expect(summary(root)).toEqual(["p:text"]);
  });

  it("chains nested tasks to their nearest enclosing task", () => {
    const root = mount(`<div>Intro<p>Nested</p></div>`);
    const tasks = collectTasks(root);
    expect(tasks.map((t) => t.el.tagName)).toEqual(["DIV", "P"]);
    expect(tasks[1].parent).toBe(0);
  });

  it("does not descend into media", () => {
    const root = mount(`<svg><text>label</text></svg>`);
    expect(collectTasks(root)).toHaveLength(1);
  });

  it("skips data-swarm-skip subtrees, empty text and display:none", () => {
    const root = mount(
      `<div data-swarm-skip><p>skip me</p></div><p>   </p><p style="display:none">x</p><p>keep</p>`
    );
    expect(collectTasks(root).map((t) => t.el.textContent)).toEqual(["keep"]);
  });
});

describe("isVisibleColor", () => {
  it("treats every transparent spelling as invisible", () => {
    expect(isVisibleColor("transparent")).toBe(false);
    expect(isVisibleColor("rgba(0, 0, 0, 0)")).toBe(false);
    expect(isVisibleColor("oklch(0.5 0.1 200 / 0)")).toBe(false);
    expect(isVisibleColor("rgb(10, 10, 10)")).toBe(true);
    expect(isVisibleColor("oklch(0.5 0.1 200 / 0.4)")).toBe(true);
  });
});
