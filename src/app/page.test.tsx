import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("landing page", () => {
  it("shows the site owner's name as the page heading", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Shannon Goad" }),
    ).toBeInTheDocument();
  });

  it("links through to the app so the bare domain is never a dead end", () => {
    render(<Home />);

    expect(screen.getByRole("link", { name: /Hueristic/ })).toHaveAttribute(
      "href",
      "/hueristic",
    );
  });
});
