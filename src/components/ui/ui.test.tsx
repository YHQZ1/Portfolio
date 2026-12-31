import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Organization from "../about/Organization";
import LinkRow from "./LinkRow";
import ThemedImage from "./ThemedImage";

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
