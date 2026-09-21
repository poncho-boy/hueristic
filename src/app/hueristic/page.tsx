import type { Metadata } from "next";

import { HueristicApp } from "@/components/hueristic-app";

export const metadata: Metadata = {
  title: "Hueristic — should I buy this?",
  description:
    "Drop in a photo of a garment and see how well its colours fit your colour season. Runs entirely in your browser.",
};

export default function Hueristic() {
  return <HueristicApp />;
}
