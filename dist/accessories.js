import { extended, folded, thumb, palm, leftLens, rightLens } from "./cool-geometry.js";

const accessorySvg = `
  <defs>
    <linearGradient id="web-hand-gold" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="62" y2="766">
      <stop stop-color="#fff8dc"/><stop offset=".55" stop-color="#fff1be"/><stop offset="1" stop-color="#ffe58a"/>
    </linearGradient>
    <linearGradient id="web-lens" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="278" y2="356">
      <stop stop-color="#302016"/><stop offset=".42" stop-color="#584024"/><stop offset="1" stop-color="#c08a39"/>
    </linearGradient>
    <filter id="web-gesture-glow" x="-70%" y="-70%" width="240%" height="240%">
      <feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#efb65a" flood-opacity=".63"/>
    </filter>
    <clipPath id="web-gesture-clip"><rect x="0" y="0" width="360" height="235"/></clipPath>
  </defs>
  <g clip-path="url(#web-gesture-clip)">
    <g id="web-glasses" display="none" filter="url(#web-gesture-glow)">
      <g transform="translate(180 87) scale(.458715596) translate(-535 -210)">
        <path fill="none" stroke="#ffe8a4" stroke-width="10" stroke-linecap="round"
          d="M332 282 Q342 282 349 292 M499 301 C510 312 516 299 533 300 C549 299 553 312 563 301 M718 291 Q727 282 737 282"/>
        <circle cx="329" cy="282" r="10" fill="#ffe8a4"/><circle cx="737" cy="282" r="10" fill="#ffe8a4"/>
        <path fill="url(#web-lens)" stroke="#fff0b5" stroke-width="8" d="${leftLens} ${rightLens}"/>
        <path fill="none" stroke="#ffe4a0" stroke-width="6" stroke-linecap="round"
          d="M356 294 L363 287 M366 312 L387 292 M388 318 L402 303 M654 313 L676 292 M677 317 L692 303"/>
      </g>
    </g>
    <g id="web-hand" display="none" filter="url(#web-gesture-glow)">
      <g transform="translate(-44.8165 -67.0413) scale(.1404679)" fill="url(#web-hand-gold)">
        <path id="web-fingers"/><path id="web-thumb" d="${thumb}"/><path d="${palm}"/>
      </g>
    </g>
    <g id="web-palm" display="none" filter="url(#web-gesture-glow)" fill="url(#gold)">
      <path d="M-11 5C-17-1-20-11-16-13C-12-15-8-7-6-7L-10-25C-11-31-5-33-3-27L0-16L1-31C2-37 8-37 8-31L7-16L12-26C15-30 20-27 17-22L13-10L21-16C25-18 28-13 24-9C18 0 15 13 5 15C-2 16-7 12-11 5Z"/>
    </g>
    <use id="web-other-hand" href="#web-palm" display="none"/>
  </g>`;

const mix = (a, b, amount) => a + (b - a) * amount;
const phase = (time, start, end) => {
  const t = Math.min(1, Math.max(0, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
};
const handPath = (amount) => extended.map((point, index) =>
  (index ? "C" : "M") + point.map((value, coordinate) => mix(folded[index][coordinate], value, amount).toFixed(2)).join(" ")
).join(" ") + " Z";

export function mountAccessories(root) {
  root.innerHTML = accessorySvg;
  const glasses = root.querySelector("#web-glasses");
  const hand = root.querySelector("#web-hand");
  const fingers = root.querySelector("#web-fingers");
  const oval = root.querySelector("#web-thumb");
  const palm = root.querySelector("#web-palm");
  const other = root.querySelector("#web-other-hand");
  const parts = [glasses, hand, palm, other];
  const show = (part) => part.removeAttribute("display");

  return (expression, time, amount) => {
    for (const part of parts) part.setAttribute("display", "none");
    if (expression === "cool") {
      const glassesIn = phase(time, .13, .63);
      const glassesOut = phase(time, 2.55, 3.27);
      const descent = mix(150, -27, glassesIn) + phase(time, .57, .92) * 27 + 153 * glassesOut;
      if (glassesIn > 0 && glassesOut < 1) {
        show(glasses);
        glasses.setAttribute("transform", "translate(" + (-13 * (1 - glassesIn)) + " " + descent + ") rotate(" + (-5 * (1 - glassesIn) + 5 * glassesOut) + " 179 135)");
      }
      const arrive = phase(time, .1, .68);
      const leave = phase(time, 2.54, 3.27);
      if (arrive <= 0 || leave >= 1) return;
      const pose = phase(time, .77, 1.19) * (1 - phase(time, 2.15, 2.55));
      const open = phase(time, .93, 1.33) * (1 - phase(time, 1.99, 2.36));
      const x = mix(66.2, 53.85, pose) - 36 * (1 - arrive) - 29 * leave;
      const y = mix(136.5 + descent, 167.3, pose) + 92 * (1 - arrive) + 125 * leave;
      show(hand);
      hand.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + mix(-17.2, 0, pose) + ") scale(" + mix(.7, 1, pose) + ")");
      fingers.setAttribute("d", handPath(open));
      oval.setAttribute("transform", "rotate(" + (-6.875 * (1 - open)) + " 252 577)");
    } else if (expression === "peace" && amount > .005) {
      show(hand);
      hand.setAttribute("transform", "translate(63 " + mix(283, 165, amount) + ") rotate(" + mix(-17, -2, amount) + ") scale(.8)");
      fingers.setAttribute("d", handPath(phase(time, .42, .85) * (1 - phase(time, 1.52, 1.8))));
      oval.setAttribute("transform", "rotate(0)");
    } else if (["wave", "celebrate"].includes(expression) && amount > .005) {
      show(palm);
      const height = mix(289, expression === "wave" ? 139 : 143 + 8 * Math.cos(time * 14), amount);
      const rotation = expression === "wave" ? Math.sin(time * 13) * amount * 21 : -12;
      palm.setAttribute("transform", "translate(62 " + height + ") rotate(" + rotation + ")");
      if (expression === "celebrate") {
        show(other);
        other.setAttribute("transform", "translate(360 0) scale(-1 1)");
      }
    }
  };
}
