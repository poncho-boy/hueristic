import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Legibility is not decoration in this app. D-13 removed the explanatory
 * sentences from the result card, so the labels on the axis meters carry the
 * entire explanation of a verdict — if they are hard to read, the verdict is
 * unreadable.
 *
 * This parses the real stylesheet rather than a copy of the values, so the
 * assertion cannot drift away from what actually ships.
 */

const CSS_PATH = join(process.cwd(), "src/app/globals.css");
const WCAG_AA_NORMAL_TEXT = 4.5;

function readThemeTokens(): Map<string, string> {
  const css = readFileSync(CSS_PATH, "utf8");
  const root = css.match(/:root\s*\{([^}]*)\}/);
  if (!root) throw new Error(`No :root block found in ${CSS_PATH}`);

  const tokens = new Map<string, string>();
  for (const [, name, value] of root[1].matchAll(
    /--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g,
  )) {
    tokens.set(name, value.toLowerCase());
  }
  return tokens;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return (
    0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
  );
}

export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

describe("contrast ratio maths", () => {
  it("returns 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("returns 1 for a colour against itself", () => {
    expect(contrastRatio("#856a49", "#856a49")).toBeCloseTo(1, 5);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#767066", "#faf8f4")).toBeCloseTo(
      contrastRatio("#faf8f4", "#767066"),
      10,
    );
  });
});

describe("theme tokens", () => {
  const tokens = readThemeTokens();
  const backgrounds = ["paper", "paper-raised"] as const;
  const textTokens = ["ink", "ink-muted", "ink-faint", "accent"] as const;

  it("defines every token the test expects to check", () => {
    for (const name of [...backgrounds, ...textTokens]) {
      expect(tokens.get(name), `--${name} is missing`).toMatch(
        /^#[0-9a-f]{6}$/,
      );
    }
  });

  for (const text of textTokens) {
    for (const background of backgrounds) {
      it(`--${text} is readable on --${background}`, () => {
        const ratio = contrastRatio(tokens.get(text)!, tokens.get(background)!);

        expect(
          Number(ratio.toFixed(2)),
          `--${text} on --${background} is ${ratio.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
      });
    }
  }
});
