import { ANNOUNCEMENT_KEY, MOTION_KEY } from "@/lib/motion-key";

/**
 * Runs before the first paint, so nothing flashes (the motion choice, a notice already closed). `?hareket=acik` in a link turns motion on for
 * that visitor. If the page's own script never arrives, everything is shown after four seconds.
 */
const code = `(function(){var d=document.documentElement,k="${MOTION_KEY}",m=null;try{var q=new URLSearchParams(location.search).get("hareket");if(q==="acik"||q==="kapali")localStorage.setItem(k,q);m=q||localStorage.getItem(k);var a=sessionStorage.getItem("${ANNOUNCEMENT_KEY}");if(a)d.dataset.duyuru=a}catch(e){}
d.dataset.motion=m==="acik"?"full":m==="kapali"?"calm":matchMedia("(prefers-reduced-motion: reduce)").matches?"calm":"full";
setTimeout(function(){if(!d.dataset.live)d.dataset.motion="off"},4000)})()`;

/** A fixed string written by us; the panel passes its CSP nonce. */
export function MotionScript({ nonce }: { nonce?: string | undefined }) {
  return (
    // eslint-disable-next-line no-restricted-syntax -- our own constant string, no data in it
    <script suppressHydrationWarning nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />
  );
}
