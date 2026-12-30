import { isCalm } from "./motion";

/**
 * Every control answers when it is used (21-hareket §4). One set of listeners for the page, so
 * a control needs no code of its own and a new one cannot be forgotten:
 * - click or Enter: a ring runs out from the finger, clipped to the control
 * - chosen (aria-pressed, aria-current …): the choice settles; a frame travels from the old one
 * - tick boxes and lists: answer the change; a list that has just been unlocked announces itself
 * - refused (aria-invalid): the field shakes its head
 * The look lives in motion.css; `scale` and `translate` are used so `transform` stays free.
 */
const CONTROL =
  'button, summary, select, a[href], label:has(input:is([type="checkbox"], [type="radio"])), [role="button"], [role="option"]';
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const STATES = ["aria-pressed", "aria-checked", "aria-selected", "aria-current"];

const isOn = (value: string | null) => value !== null && value !== "false";

/** Above everything, also inside an open dialog or menu (those are drawn over the page). */
const hostOf = (element: Element) =>
  element.closest("dialog[open], [popover]:popover-open") ?? document.body;

/** The light is `--tap` (motion.css); a filled button sets its own, or it would not show. */
function layer(over: HTMLElement, box: DOMRect, className: string, reach = 0) {
  const element = document.createElement("span");
  element.className = className;
  element.ariaHidden = "true";
  const style = getComputedStyle(over);
  Object.assign(element.style, {
    left: `${String(box.left - reach)}px`,
    top: `${String(box.top - reach)}px`,
    width: `${String(box.width + reach * 2)}px`,
    height: `${String(box.height + reach * 2)}px`,
    borderRadius: style.borderRadius === "0px" ? "6px" : style.borderRadius,
    color: style.getPropertyValue("--tap") || style.color,
  });
  hostOf(over).append(element);
  return element;
}

function play(element: Element, frames: Keyframe[], duration: number, after?: () => void) {
  const animation = element.animate(frames, { duration, easing: EASE });
  if (after) {
    animation.onfinish = after;
    animation.oncancel = after;
  }
}

function ring(control: HTMLElement, event: MouseEvent) {
  const box = control.getBoundingClientRect();
  if (box.width === 0) return;
  const byKeyboard = event.detail === 0;
  const x = byKeyboard ? box.width / 2 : event.clientX - box.left;
  const y = byKeyboard ? box.height / 2 : event.clientY - box.top;
  const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
  const clip = layer(control, box, "tap-layer");
  const wave = document.createElement("span");
  wave.className = "tap-ring";
  Object.assign(wave.style, {
    left: `${String(x - reach)}px`,
    top: `${String(y - reach)}px`,
    width: `${String(reach * 2)}px`,
    height: `${String(reach * 2)}px`,
  });
  clip.append(wave);
  play(
    wave,
    [
      { transform: "scale(0.08)", opacity: 0.55 },
      { transform: "scale(1)", opacity: 0 },
    ],
    620,
    () => {
      clip.remove();
    },
  );
}

const settle = (element: Element, depth = 0.93) => {
  play(
    element,
    [{ scale: depth }, { scale: 1 + (1 - depth) / 2, offset: 0.45 }, { scale: 1 }],
    440,
  );
};

/** The frame of the choice goes from the old one to the new one. */
function travel(from: HTMLElement, to: HTMLElement) {
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (a.width === 0 || b.width === 0) return;
  const frame = layer(to, b, "tap-frame", 4);
  play(
    frame,
    [
      {
        transform: `translate(${String(a.left - b.left)}px, ${String(a.top - b.top)}px) scale(${String(a.width / b.width)}, ${String(a.height / b.height)})`,
        opacity: 0.9,
      },
      { transform: "none", opacity: 0.9, offset: 0.75 },
      { transform: "none", opacity: 0 },
    ],
    460,
    () => {
      frame.remove();
    },
  );
}

const groupOf = (element: Element) =>
  element.closest('[role="group"], [role="listbox"], [role="tablist"], ul, nav, fieldset') ??
  element.parentElement;

function onStates(records: MutationRecord[]) {
  if (isCalm()) return;
  const left: HTMLElement[] = [];
  const taken: HTMLElement[] = [];
  for (const { target, attributeName, oldValue } of records) {
    if (!(target instanceof HTMLElement) || !attributeName || !target.isConnected) continue;
    const value = target.getAttribute(attributeName);
    if (attributeName === "disabled") {
      if (value === null && target.matches("select, input"))
        settle(target.parentElement ?? target, 0.97);
    } else if (attributeName === "aria-invalid") {
      if (isOn(value) && !isOn(oldValue))
        play(
          target,
          ["0", "-7px", "6px", "-4px", "2px", "0"].map((translate) => ({ translate })),
          420,
        );
    } else if (isOn(value) !== isOn(oldValue)) (isOn(value) ? taken : left).push(target);
  }
  for (const element of taken) {
    if (element.role === "option") {
      play(element, [{ translate: "-6px" }, { translate: "0" }], 260);
      continue;
    }
    settle(element);
    const before = left.find((other) => other !== element && groupOf(other) === groupOf(element));
    if (before) travel(before, element);
  }
}

export function startTouchMotion(): () => void {
  let last: Element | null = null;
  const onClick = (event: MouseEvent) => {
    if (isCalm() || !(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLElement>(CONTROL);
    // A label clicks its own box again; a link inside a sentence has its line instead.
    if (!control || control === last || getComputedStyle(control).display === "inline") return;
    last = control;
    setTimeout(() => {
      last = null;
    }, 60);
    ring(control, event);
  };
  const onChange = ({ target }: Event) => {
    if (isCalm()) return;
    if (target instanceof HTMLSelectElement) {
      // Without a frame of its own only the text is new, so only the text moves.
      if (getComputedStyle(target).borderTopWidth === "0px")
        play(
          target,
          [
            { translate: "0 45%", opacity: 0 },
            { translate: "0", opacity: 1 },
          ],
          380,
        );
      else settle(target, 0.97);
    } else if (target instanceof HTMLInputElement && /checkbox|radio/.test(target.type))
      settle(target.labels?.[0] ?? target, 0.97);
  };
  const onFocus = ({ target }: FocusEvent) => {
    if (isCalm() || !(target instanceof HTMLElement)) return;
    if (target.matches("a, button, summary") && target.matches(":focus-visible"))
      play(target, [{ outlineOffset: "9px" }, { outlineOffset: "2px" }], 260);
  };
  const states = new MutationObserver(onStates);
  states.observe(document.body, {
    subtree: true,
    attributeOldValue: true,
    attributeFilter: [...STATES, "aria-invalid", "disabled"],
  });
  document.addEventListener("click", onClick, true);
  document.addEventListener("change", onChange, true);
  document.addEventListener("focusin", onFocus);
  return () => {
    states.disconnect();
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("change", onChange, true);
    document.removeEventListener("focusin", onFocus);
  };
}
