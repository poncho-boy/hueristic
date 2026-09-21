import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { HueristicApp } from "@/components/hueristic-app";
import { createProfile } from "@/lib/profile";
import {
  resetProfileCacheForTests,
  STORAGE_KEY,
} from "@/lib/profile-store";

beforeEach(() => {
  window.localStorage.clear();
  resetProfileCacheForTests();
});

function storeSeason(season: "spring" | "summer" | "autumn" | "winter") {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(createProfile(season)),
  );
  resetProfileCacheForTests();
}

describe("first visit", () => {
  it("asks for a season before anything else", () => {
    render(<HueristicApp />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Which colour season are you?",
      }),
    ).toBeInTheDocument();
  });

  it("offers all four seasons, none of them marked current", () => {
    render(<HueristicApp />);

    const group = screen.getByRole("group", {
      name: /choose your colour season/i,
    });
    const options = within(group).getAllByRole("button");

    expect(options).toHaveLength(4);
    expect(
      options.some((option) => option.getAttribute("aria-current") === "true"),
    ).toBe(false);
  });

  it("says the season is never worked out from a photo (D-06)", () => {
    render(<HueristicApp />);

    expect(
      screen.getByText(/never tries to work this out from a photo of you/i),
    ).toBeInTheDocument();
  });

  it("offers no way to dismiss the picker, since there is nothing to go back to", () => {
    render(<HueristicApp />);

    expect(
      screen.queryByRole("button", { name: /keep the season i had/i }),
    ).not.toBeInTheDocument();
  });
});

describe("choosing a season", () => {
  it("moves on to the main view and names the chosen season", async () => {
    render(<HueristicApp />);

    await userEvent.click(screen.getByRole("button", { name: /Autumn/ }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/sit against Autumn/)).toBeInTheDocument();
  });

  it("persists the choice so a later visit skips the picker", async () => {
    const { unmount } = render(<HueristicApp />);
    await userEvent.click(screen.getByRole("button", { name: /Winter/ }));
    unmount();

    render(<HueristicApp />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeInTheDocument();
  });
});

describe("a returning visitor", () => {
  beforeEach(() => storeSeason("summer"));

  it("goes straight to the main view", () => {
    render(<HueristicApp />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeInTheDocument();
  });

  it("shows the active season, so a verdict is never ambiguous", () => {
    render(<HueristicApp />);

    expect(
      screen.getByRole("button", { name: /currently Summer/i }),
    ).toBeInTheDocument();
  });

  it("can reopen the picker from the chip and back out again", async () => {
    render(<HueristicApp />);

    await userEvent.click(screen.getByRole("button", { name: /currently Summer/i }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Change your colour season" }),
    ).toBeInTheDocument();
    // Scoped to the picker: the chip's label also mentions Summer.
    const group = screen.getByRole("group", {
      name: /choose your colour season/i,
    });
    expect(
      within(group).getByRole("button", { name: /Summer/ }),
    ).toHaveAttribute("aria-current", "true");

    await userEvent.click(
      screen.getByRole("button", { name: /keep the season i had/i }),
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Should I buy this?" }),
    ).toBeInTheDocument();
  });

  it("switches season from the picker", async () => {
    render(<HueristicApp />);

    await userEvent.click(screen.getByRole("button", { name: /currently Summer/i }));
    await userEvent.click(screen.getByRole("button", { name: /Spring/ }));

    expect(
      screen.getByRole("button", { name: /currently Spring/i }),
    ).toBeInTheDocument();
  });
});

describe("chrome", () => {
  it("keeps the local-processing promise visible in every state", () => {
    render(<HueristicApp />);

    expect(
      screen.getByText(/your photos are never uploaded/i),
    ).toBeInTheDocument();
  });

  it("uses header, main and footer landmarks", () => {
    render(<HueristicApp />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
