// Interactive components for visitors, without Zod: safe to use on any public page.
export { Designer } from "./components/designer";
export { DesignerTeaser } from "./components/designer-teaser";
export { Hand, NailRow } from "./components/hand";
export { NailArt } from "./components/nail-art";
export {
  decodeDesign,
  type Design,
  encodeDesign,
  type Hex,
  type Pattern,
  singleColour,
} from "./domain/design";
export { nailGeometry } from "./domain/shapes";
