import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { StackGroupData } from "../../data/types";
import Organization from "../about/Organization";
import BookingLink from "./BookingLink";
import LinkRow from "./LinkRow";
import StackIndex from "./StackIndex";
import ThemedImage from "./ThemedImage";
import ToolIndex from "./ToolIndex";

const cal = vi.hoisted(() => ({ getCalApi: vi.fn() }));
vi.mock("@calcom/embed-react", () => cal);

afterEach(() => {
  vi.restoreAllMocks();
  cal.getCalApi.mockReset();
  document.head.querySelectorAll("script").forEach((node) => node.remove());
});

describe("BookingLink", () => {
  const link = () => screen.getByRole("link");

  it("leaves modified clicks to the browser", () => {
    render(<BookingLink>Book</BookingLink>);

    for (const extra of [
      { button: 1 },
      { metaKey: true },
      { ctrlKey: true },
      { shiftKey: true },
      { altKey: true },
    ]) {
      expect(fireEvent.click(link(), extra)).toBe(true);
    }
    expect(cal.getCalApi).not.toHaveBeenCalled();
  });

  it("opens the calendar, then falls back if its script fails", async () => {
    const api = vi.fn();
    let resolve!: (value: unknown) => void;
    cal.getCalApi.mockReturnValue(new Promise((done) => (resolve = done)));
    const script = document.createElement("script");
    script.src = "https://app.cal.com/embed/embed.js";
    document.head.append(script);
    render(<BookingLink>Book</BookingLink>);

    fireEvent.click(link());
    expect(screen.getByText("Loading calendar")).toBeTruthy();
    fireEvent.click(link());
    await vi.waitFor(() => expect(cal.getCalApi).toHaveBeenCalledTimes(1));
    await act(async () => resolve(api));
    expect(api).toHaveBeenCalledWith("modal", {
      calLink: "uttkarsh-ruparel/connect",
    });

    act(() => void script.dispatchEvent(new Event("error")));
    expect(screen.getByText("Open in new tab")).toBeTruthy();
    expect(fireEvent.click(link())).toBe(true);
  });

  it("falls back when the calendar cannot load", async () => {
    cal.getCalApi.mockRejectedValue(new Error("offline"));
    render(<BookingLink>Book</BookingLink>);

    fireEvent.click(link());

    expect(await screen.findByText("Open in new tab")).toBeTruthy();
  });
});

describe("LinkRow", () => {
  it("renders as a route, an outside link or a button", () => {
    const onClick = vi.fn();
    render(
      <MemoryRouter>
        <LinkRow label="Inside" to="/about" hint="here" hideHintOnMobile />
        <LinkRow label="Outside" href="https://example.com" hint="there" />
        <LinkRow label="Action" onClick={onClick} />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: /Inside/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Outside/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Action" }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe("ThemedImage", () => {
  it("uses one image unless the dark one differs", () => {
    const { container, rerender } = render(
      <ThemedImage light="a.svg" alt="a" />
    );
    expect(container.querySelectorAll("img")).toHaveLength(1);

    rerender(<ThemedImage light="a.svg" dark="a.svg" alt="a" eager />);
    expect(container.querySelectorAll("img")).toHaveLength(1);

    rerender(<ThemedImage light="a.svg" dark="b.svg" alt="a" />);
    expect(container.querySelectorAll("img")).toHaveLength(2);
  });
});

const groups: StackGroupData[] = [
  {
    label: "Mixed",
    blurb: "About these.",
    items: [
      {
        name: "Full",
        logo: "a.svg",
        tier: "core",
        meta: "Daily",
        tags: ["x", "y"],
        tagsLabel: "Uses",
      },
      { name: "Tagged", logo: "a.svg", tags: ["z"] },
      { name: "Noted", logo: "a.svg", meta: "Sometimes" },
      { name: "Bare", logo: "a.svg" },
    ],
  },
  { label: "Plain", items: [{ name: "Only", logo: "a.svg" }] },
];

describe("StackIndex", () => {
  const item = (name: string) =>
    screen.getByRole("button", { name: new RegExp(`^${name}`) });
  const place = (left: number) =>
    vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockReturnValue({ left, width: 20 } as DOMRect);

  it("shows details for the item in use and hides them again", () => {
    render(<StackIndex groups={groups} />);

    place(500);
    fireEvent.mouseEnter(item("Full"));
    expect(screen.getByRole("tooltip").textContent).toContain("Uses: x · y");
    fireEvent.mouseLeave(item("Full"));
    expect(screen.queryByRole("tooltip")).toBeNull();

    place(0);
    fireEvent.focus(item("Tagged"));
    expect(screen.getByRole("tooltip").className).toContain("left-0");
    fireEvent.blur(item("Tagged"));

    place(window.innerWidth - 20);
    fireEvent.click(item("Noted"));
    expect(screen.getByRole("tooltip").className).toContain("right-0");

    fireEvent.pointerDown(item("Noted"));
    expect(screen.getByRole("tooltip")).toBeTruthy();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.click(item("Bare"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("ToolIndex", () => {
  it("counts tiers only for groups that have them", () => {
    render(<ToolIndex groups={groups} />);

    expect(screen.getAllByText("Core")).toHaveLength(1);
    expect(screen.queryByText("Applied")).toBeNull();
    expect(screen.getByText("About these.")).toBeTruthy();
  });
});

describe("Organization", () => {
  it("shows the logo, link and span only when given", () => {
    const { rerender } = render(
      <Organization name="Acme" place="Pune">
        body
      </Organization>
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();

    rerender(
      <Organization
        name="Acme"
        place="Pune"
        logo="/a.webp"
        href="https://example.com"
        span="2026"
      >
        body
      </Organization>
    );
    expect(screen.getByRole("img")).toBeTruthy();
    expect(screen.getByRole("link")).toBeTruthy();
    expect(screen.getByText("2026")).toBeTruthy();
  });
});
