import { encodeDesign, presets } from "../domain/design";
import { Hand } from "./hand";

/**
 * Ideas that stand out on the cobalt room (the studio's cobalt set would vanish there), the
 * yellow one first.
 */
const ideas = [...presets.slice(2), ...presets.slice(1, 2)];

export type TeaserIdea = { name: string; code: string };

export function teaserIdea(at: number): TeaserIdea {
  const { name, design } = ideas[at % ideas.length] ?? presets[0];
  return { name, code: encodeDesign(design) };
}

/** Drawn by the server for the first idea, in the browser from the second on. */
export function TeaserHand({ at }: { at: number }) {
  const { name, design } = ideas[at % ideas.length] ?? presets[0];
  return (
    <Hand
      design={design}
      id="vitrin"
      label={`${name} tasarımı elde`}
      className="h-auto w-full max-w-[34rem]"
    />
  );
}
