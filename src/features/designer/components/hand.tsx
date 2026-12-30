import type { Design, SkinTone } from "../domain/design";
import { nailGeometry } from "../domain/shapes";
import { NailArt } from "./nail-art";

/** Six skin tones, light to dark, with the line that draws the knuckles. */
export const skinColours: Record<SkinTone, { fill: string; line: string }> = {
  1: { fill: "#f5dccb", line: "#dfb9a2" },
  2: { fill: "#ecc6a9", line: "#d0a07f" },
  3: { fill: "#d9a783", line: "#b9835f" },
  4: { fill: "#b97f58", line: "#965f3c" },
  5: { fill: "#8a573a", line: "#6b3f28" },
  6: { fill: "#5a382a", line: "#40261b" },
};

/**
 * Back of a left hand, thumb first. Every finger is one thick round line from the palm to the
 * tip; the nail stands on the tip, turned with the finger.
 */
const FINGERS = [
  { from: [236, 640], via: [158, 580], to: [92, 452], width: 94, nail: 70 },
  { from: [246, 540], via: [214, 400], to: [196, 264], width: 86, nail: 65 },
  { from: [330, 520], via: [322, 360], to: [316, 212], width: 88, nail: 67 },
  { from: [414, 535], via: [426, 400], to: [436, 256], width: 85, nail: 64 },
  { from: [480, 575], via: [520, 470], to: [548, 366], width: 73, nail: 54 },
] as const;

/**
 * The hand with a design on its nails (REQ-023). No hooks and no "use client": the server draws
 * it on the booking page and in the panel, the designer draws it live.
 */
export function Hand({
  design,
  id,
  label,
  selected,
  onPick,
  className,
}: {
  design: Design;
  /** Unique on the page: clip paths are looked up by it. */
  id: string;
  /** What the picture shows; leave out where the text next to it says it. */
  label?: string;
  selected?: number | null;
  onPick?: (finger: number) => void;
  className?: string;
}) {
  const skin = skinColours[design.skin];
  return (
    <svg
      viewBox="0 36 628 706"
      preserveAspectRatio="xMidYMax meet"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <g
        style={{ stroke: skin.fill, fill: skin.fill }}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="skin"
      >
        {FINGERS.map((finger) => (
          <path
            key={finger.to[0]}
            d={`M${finger.from.join(" ")}Q${finger.via.join(" ")} ${finger.to.join(" ")}`}
            strokeWidth={finger.width}
            className="fill-none"
          />
        ))}
        <path
          d="M250 552Q330 520 412 540T474 584Q474 660 446 720T428 850H268Q272 760 244 716T226 640Z"
          strokeWidth="66"
        />
      </g>
      <g
        style={{ stroke: skin.line }}
        strokeWidth="3"
        strokeLinecap="round"
        className="skin fill-none"
      >
        <path d="M284 572q-4-26-8-46M370 562q3-24 4-44M452 580q8-24 13-40" />
        <path d="M186 402q20-9 42-4M190 418q17-7 34-4M298 362q21-7 42 0M303 378q16-5 32 0M406 400q21-4 42 4M410 416q16-3 32 4M502 474q17-1 34 8M126 546q16-16 38-22" />
      </g>
      {FINGERS.map((finger, index) => {
        const nail = design.nails[index];
        if (!nail) return null;
        const geometry = nailGeometry(design.shape, design.length, finger.nail);
        const [x1, y1] = finger.via;
        const [x2, y2] = finger.to;
        const angle = Math.round((Math.atan2(x2 - x1, y1 - y2) * 180) / Math.PI);
        // The cuticle sits a little behind the tip, so the bed lies on the finger.
        return (
          <g
            key={finger.to[0]}
            transform={`translate(${String(x2)} ${String(y2)}) rotate(${String(angle)}) translate(0 ${String(Math.round(finger.nail * 0.52))})`}
            data-finger={index}
            className={onPick ? "cursor-pointer" : undefined}
            onClick={
              onPick
                ? () => {
                    onPick(index);
                  }
                : undefined
            }
          >
            {selected === index && (
              <path
                d={geometry.path}
                strokeWidth="13"
                strokeLinejoin="round"
                className="fill-none stroke-ring"
              />
            )}
            <NailArt
              id={`${id}-${String(index)}`}
              nail={nail}
              finish={design.finish}
              geometry={geometry}
              width={finger.nail}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** The five nails side by side, without the hand: small previews (presets, board, booking). */
export function NailRow({
  design,
  id,
  label,
  className,
}: {
  design: Design;
  id: string;
  label?: string;
  className?: string;
}) {
  const width = 46;
  return (
    <svg
      viewBox="0 0 300 140"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {design.nails.map((nail, index) => {
        const geometry = nailGeometry(design.shape, design.length, width);
        return (
          <g key={String(index)} transform={`translate(${String(34 + index * 58)} 126)`}>
            <NailArt
              id={`${id}-${String(index)}`}
              nail={nail}
              finish={design.finish}
              geometry={geometry}
              width={width}
            />
          </g>
        );
      })}
    </svg>
  );
}
