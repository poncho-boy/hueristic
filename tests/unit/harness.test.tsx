import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

/**
 * Proves the test harness itself is wired up, so a misconfiguration fails here
 * with an obvious message rather than surfacing as a confusing failure in a
 * real test later. Each assertion covers one piece of the setup.
 */
describe("test harness", () => {
  it("renders React components into a DOM", () => {
    render(<p>Leaning yes</p>);

    expect(screen.getByText("Leaning yes")).toBeInTheDocument();
  });

  it("has jest-dom matchers available", () => {
    render(
      <button type="button" disabled>
        Evaluate
      </button>,
    );

    expect(screen.getByRole("button", { name: "Evaluate" })).toBeDisabled();
  });

  it("handles user interaction and state updates", async () => {
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <button type="button" onClick={() => setCount(count + 1)}>
          clicked {count}
        </button>
      );
    }

    render(<Counter />);
    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByRole("button")).toHaveTextContent("clicked 1");
  });
});
