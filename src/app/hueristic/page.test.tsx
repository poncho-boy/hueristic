import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Hueristic from "./page";

describe("app shell", () => {
  it("leads with the question the app exists to answer", () => {
    render(<Hueristic />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeInTheDocument();
  });

  it("states that processing is local, which is the product's core promise", () => {
    render(<Hueristic />);

    expect(
      screen.getByText(/your photos are never uploaded/i),
    ).toBeInTheDocument();
  });

  it("uses header, main and footer landmarks so the page is navigable", () => {
    render(<Hueristic />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
