import type { Length, Shape } from "./design";

/**
 * Nail outline in its own space (REQ-023): x runs −w/2 … w/2, the cuticle sits at y = 0 and the
 * nail grows towards negative y. `bed` is the part on the finger, `free` what grows past it.
 */
export type NailGeometry = { path: string; height: number };

const FREE_EDGE: Record<Length, number> = { kisa: 0.18, orta: 0.62, uzun: 1.2 };

const n = (value: number) => String(Math.round(value * 10) / 10);

export function nailGeometry(shape: Shape, length: Length, width: number): NailGeometry {
  const h = width * (1.22 + FREE_EDGE[length]);
  const x = width / 2;
  const cuticle = width * 0.42;
  const start = `M${n(-x)} ${n(-cuticle)}`;
  const end = `L${n(x)} ${n(-cuticle)}C${n(x)} ${n(width * 0.12)} ${n(-x)} ${n(width * 0.12)} ${n(-x)} ${n(-cuticle)}Z`;
  const side = (y: number) => `L${n(-x)} ${n(-y)}`;
  switch (shape) {
    case "kare": {
      const r = width * 0.14;
      return {
        height: h,
        path: `${start}${side(h - r)}Q${n(-x)} ${n(-h)} ${n(-x + r)} ${n(-h)}L${n(x - r)} ${n(-h)}Q${n(x)} ${n(-h)} ${n(x)} ${n(-h + r)}${end}`,
      };
    }
    case "oval": {
      const top = Math.max(cuticle, h - width * 0.62);
      return {
        height: h,
        path: `${start}${side(top)}C${n(-x)} ${n(-h - width * 0.14)} ${n(x)} ${n(-h - width * 0.14)} ${n(x)} ${n(-top)}${end}`,
      };
    }
    case "badem": {
      const top = h * 0.44;
      const tip = width * 0.13;
      return {
        height: h,
        path: `${start}${side(top)}C${n(-x)} ${n(-h * 0.76)} ${n(-tip * 2)} ${n(-h)} 0 ${n(-h)}C${n(tip * 2)} ${n(-h)} ${n(x)} ${n(-h * 0.76)} ${n(x)} ${n(-top)}${end}`,
      };
    }
    case "balerin": {
      const top = h * 0.46;
      const tip = width * 0.27;
      const r = width * 0.07;
      return {
        height: h,
        path: `${start}${side(top)}L${n(-tip)} ${n(-h + r)}Q${n(-tip)} ${n(-h)} ${n(-tip + r)} ${n(-h)}L${n(tip - r)} ${n(-h)}Q${n(tip)} ${n(-h)} ${n(tip)} ${n(-h + r)}L${n(x)} ${n(-top)}${end}`,
      };
    }
    case "stiletto": {
      const top = h * 0.4;
      return {
        height: h,
        path: `${start}${side(top)}C${n(-x)} ${n(-h * 0.62)} ${n(-width * 0.1)} ${n(-h * 0.92)} 0 ${n(-h * 1.05)}C${n(width * 0.1)} ${n(-h * 0.92)} ${n(x)} ${n(-h * 0.62)} ${n(x)} ${n(-top)}${end}`,
      };
    }
  }
}
