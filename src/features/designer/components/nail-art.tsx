import type { Finish, Nail } from "../domain/design";
import type { NailGeometry } from "../domain/shapes";

/** Fixed places for glitter: the same nail always looks the same. */
const GLITTER = [
  [-0.32, 0.2, 0.05],
  [0.1, 0.12, 0.035],
  [0.3, 0.3, 0.055],
  [-0.1, 0.36, 0.04],
  [-0.36, 0.5, 0.035],
  [0.2, 0.5, 0.045],
  [0.02, 0.62, 0.06],
  [0.36, 0.66, 0.035],
  [-0.24, 0.72, 0.05],
  [0.14, 0.8, 0.04],
  [-0.04, 0.92, 0.045],
  [0.28, 0.9, 0.05],
] as const;

/** Everything on one nail, clipped to its outline. Drawn in the nail's own space (shapes.ts). */
export function NailArt({
  id,
  nail,
  finish,
  geometry,
  width: w,
}: {
  id: string;
  nail: Nail;
  finish: Finish;
  geometry: NailGeometry;
  width: number;
}) {
  const { height: h, path } = geometry;
  const top = -h * 1.08;
  const full = h * 1.2;
  return (
    <g>
      <clipPath id={`${id}-k`}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#${id}-k)`} className="polish">
        <rect x={-w} y={top} width={w * 2} height={full} style={{ fill: nail.base }} />
        <Pattern id={id} nail={nail} w={w} h={h} top={top} />
        {finish === "simli" &&
          GLITTER.map(([x, y, r]) => (
            <circle
              key={`${String(x)}-${String(y)}`}
              cx={x * w}
              cy={-y * h}
              r={r * w}
              className="fill-white/75"
            />
          ))}
        {finish === "krom" && (
          <>
            <path
              d={`M${String(-w * 0.5)} ${String(-h * 0.2)}L${String(w * 0.5)} ${String(-h * 0.62)}V${String(-h * 0.8)}L${String(-w * 0.5)} ${String(-h * 0.38)}Z`}
              className="fill-white/60"
            />
            <path
              d={`M${String(-w * 0.5)} ${String(-h * 0.46)}L${String(w * 0.5)} ${String(-h * 0.88)}V${String(-h * 0.93)}L${String(-w * 0.5)} ${String(-h * 0.51)}Z`}
              className="fill-white/40"
            />
          </>
        )}
        {(finish === "parlak" || finish === "simli") && (
          <path
            d={`M${String(-w * 0.27)} ${String(-h * 0.3)}V${String(-h * 0.7)}`}
            strokeWidth={w * 0.11}
            strokeLinecap="round"
            className="fill-none stroke-white/60"
          />
        )}
      </g>
      <path d={path} strokeWidth={1.5} className="fill-none stroke-black/25" />
    </g>
  );
}

function Pattern({
  id,
  nail,
  w,
  h,
  top,
}: {
  id: string;
  nail: Nail;
  w: number;
  h: number;
  top: number;
}) {
  const paint = { fill: nail.accent };
  const line = { stroke: nail.accent };
  switch (nail.pattern) {
    case "duz":
      return null;
    case "french":
      return (
        <path
          d={`M${String(-w)} ${String(top)}H${String(w)}V${String(-h * 0.62)}Q0 ${String(-h * 0.86)} ${String(-w)} ${String(-h * 0.62)}Z`}
          style={paint}
        />
      );
    case "yarimay":
      return <ellipse cx={0} cy={0} rx={w * 0.42} ry={h * 0.26} style={paint} />;
    case "ombre":
      return (
        <>
          <linearGradient id={`${id}-o`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.1" style={{ stopColor: nail.accent }} />
            <stop offset="0.85" style={{ stopColor: nail.accent, stopOpacity: 0 }} />
          </linearGradient>
          <rect x={-w} y={top} width={w * 2} height={h * 1.2} fill={`url(#${id}-o)`} />
        </>
      );
    case "cizgi":
      return (
        <g style={line} strokeWidth={w * 0.09}>
          {[-0.28, 0, 0.28].map((x) => (
            <path key={x} d={`M${String(x * w)} ${String(top)}V${String(h * 0.2)}`} />
          ))}
        </g>
      );
    case "puan":
      return (
        <g style={paint}>
          {[0.12, 0.32, 0.52, 0.72, 0.92].flatMap((y, row) =>
            (row % 2 ? [-0.2, 0.2] : [-0.4, 0, 0.4]).map((x) => (
              <circle
                key={`${String(x)}-${String(y)}`}
                cx={x * w}
                cy={-y * h}
                r={Math.min(w * 0.085, h * 0.07)}
              />
            )),
          )}
        </g>
      );
    case "dama": {
      const size = w / 4;
      const rows = Math.ceil((h * 1.1) / size);
      return (
        <g style={paint}>
          {Array.from({ length: rows }, (_, row) =>
            [0, 1, 2, 3].map((column) =>
              (row + column) % 2 ? null : (
                <rect
                  key={`${String(row)}-${String(column)}`}
                  x={-w / 2 + column * size}
                  y={-(row + 1) * size}
                  width={size}
                  height={size}
                />
              ),
            ),
          )}
        </g>
      );
    }
    case "dalga":
      return (
        <g style={line} strokeWidth={w * 0.13} className="fill-none">
          {[0.18, 0.46, 0.74, 1.02].map((y) => (
            <path
              key={y}
              d={`M${String(-w * 0.6)} ${String(-y * h)}q${String(w * 0.3)} ${String(-w * 0.34)} ${String(w * 0.6)} 0t${String(w * 0.6)} 0`}
            />
          ))}
        </g>
      );
    case "blok":
      return (
        <path
          d={`M${String(w)} ${String(top)}H${String(-w * 0.1)}L${String(-w * 0.5)} ${String(-h * 0.36)}L${String(w)} ${String(-h * 0.52)}Z`}
          style={paint}
        />
      );
    case "cicek": {
      const y = -h * 0.55;
      const r = w * 0.15;
      return (
        <g style={paint}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle
              key={angle}
              cx={Math.round(Math.sin((angle * Math.PI) / 180) * r * 1.35 * 10) / 10}
              cy={Math.round((y - Math.cos((angle * Math.PI) / 180) * r * 1.35) * 10) / 10}
              r={r}
            />
          ))}
          <circle cx={0} cy={y} r={r * 0.62} style={{ fill: nail.base }} />
        </g>
      );
    }
  }
}
