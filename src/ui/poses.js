import { poses } from "../config/poses.js";
export function createPoseButtons(container) {
  const icons = poses.map(({ id, label: name }, i) => {
    const wave = id === "wave",
      hop = id === "jump",
      flip = id === "flip",
      nap = id === "sleep";
    const tilt = wave ? 10 : hop ? -8 : flip ? 180 : nap ? -17 : 0;
    const label = document.createElement("button");
    label.type = "button";
    label.setAttribute("aria-pressed", String(!i));
    label.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#603c30" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
 <g transform="rotate(${tilt} 40 40) translate(0 ${hop ? -4 : nap ? 3 : 0})">
 <g fill="#fff0bd">
 <path d="M33 24C31 13 31 3 35 3C39 3 39 12 39 23L41 23C41 13 42 3 46 3C50 3 49 14 47 24C66 27 74 48 59 58Q57 67 50 70L49 74Q46 78 44 74L43 71H36Q34 78 31 75L30 70Q23 66 21 58C7 48 14 27 33 24Z"/>
 <path d="${hop ? "M20 60Q9 59 8 51Q8 47 12 48L20 54M60 60Q68 59 71 51Q72 46 67 47L60 54" : wave ? "M21 54Q12 60 16 63Q18 64 22 60M57 56Q62 48 68 47Q75 49 61 61" : nap ? "M26 60Q34 53 33 60Q32 63 29 63M51 61Q47 55 46 60L48 63" : "M20 55Q12 62 16 64Q18 65 22 60M60 55Q68 62 64 64Q61 65 58 59"}"/>
 </g>
 <path d="M35 10L36 23M45 10L44 23" stroke="#ffb8b2" stroke-width="2.6"/>
 <g stroke="none" fill="#ffa8a3"><ellipse cx="25" cy="49.5" rx="5" ry="3.4"/><ellipse cx="55" cy="49.5" rx="5" ry="3.4"/></g>
 <path d="M23 41Q24 35 32 33M48 33Q56 35 57 41" stroke-width="2.25"/>
 ${nap || hop ? `<path d="M29 45q3 ${nap ? 4 : -5} 6 0M45 45q3 ${nap ? 4 : -5} 6 0"/>` : '<g fill="#4b3027" stroke="none"><circle cx="32" cy="45" r="3.2"/><circle cx="48" cy="45" r="3.2"/></g>'}
 <path d="M36 50q2 4 4 0q2 4 4 0" stroke-width="2.1"/>
 ${nap ? "" : '<path d="M38 52q2 8 4 0" fill="#ff8c8e" stroke-width="1.9"/>'}
 </g>${nap ? '<path d="M56 29h6l-6 7h6M64 14h9l-9 10h9" stroke="#779bce" stroke-width="3.4"/>' : wave ? '<path d="M67 30Q75 35 72 44M73 27Q80 32 79 38" stroke="#ee9960"/>' : hop ? '<path d="M18 77Q40 72 62 77" stroke="#c9a477" stroke-width="2.3" stroke-dasharray="5 5"/>' : ""}
 </svg><span>${name}</span>`;
    container.append(label);
    return label;
  });
  return icons;
}
