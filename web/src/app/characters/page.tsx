import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import SelectScreen from "./SelectScreen";

export const metadata: Metadata = { title: "Characters", description: "Choose a fighter to see play style, strengths, weaknesses and demo analytics." };

export default function CharactersPage() {
  return (
    <>
      <PageHeader kicker="Character select" title="Choose your fighter"
        sub="15 fighters. Use the arrow keys and Enter, or click a card, to open the full breakdown." />
      <SelectScreen />
    </>
  );
}
