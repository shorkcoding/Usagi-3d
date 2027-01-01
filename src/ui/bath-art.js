// Biểu tượng trên khay và dụng cụ dưới tay dùng chung hình vẽ.
const soap = `<g transform="rotate(-9 38 39)">
 <path fill="#ee7794" d="M7 33 Q7 20 20 20H56Q69 20 69 33V46Q69 58 55 58H21Q7 58 7 46Z"/>
 <rect x="7" y="17" width="62" height="34" rx="13" fill="#ffadbd"/>
 <path d="M13 32Q13 23 24 23H41M47 23H49" fill="none" stroke="#ffe8eb" stroke-width="4"/>
 <path d="M35 31C34 22 46 23 45 31C54 28 56 40 48 40C54 49 41 52 40 44C35 52 24 45 31 39C20 37 28 26 35 31Z" fill="#fffdf1" stroke="#bd5a63" stroke-width="2"/>
 <circle cx="40" cy="36" r="4.8" fill="#ffd35d" stroke="#bf7455" stroke-width="1.7"/>
 </g>
 <g fill="#f4feff" stroke="#548ba5" stroke-width="2">
 <circle cx="57" cy="13" r="6.3"/><circle cx="68" cy="22" r="3.5"/>
 <path d="M10 62C1 60 3 49 11 50C12 42 24 43 24 51C36 49 36 62 28 62Z"/></g>`;
const shower = `<path d="M66 60Q70 67 62 72" fill="none" stroke="#5484a8" stroke-width="6"/>
 <path d="M34 13Q46 8 53 20L70 55Q72 63 61 64Q57 64 54 58L39 31 26 31Z" fill="#7fc5f1"/>
 <path d="M47 19L64 54" fill="none" stroke="#ddfcff" stroke-width="4"/>
 <g transform="rotate(32 28 27)">
 <path d="M9 28Q10 9 28 9Q46 9 47 28Z" fill="#aae0ff"/>
 <path d="M15 23Q16 15 24 14" stroke="#fff" stroke-width="3.6" fill="none"/>
 <rect x="5" y="24" width="45" height="10" rx="5" fill="#fffdf5"/>
 <path d="M11 31H43" stroke="#8fb5c6" stroke-width="2"/>
 </g>`;
const bath = `<path d="M17 56L14 64Q18 68 22 65L26 58 M53 58L57 65Q62 68 65 63L62 54" fill="#ffbf70"/>
 <path d="M9 36Q11 60 27 60H49Q65 60 67 36" fill="#fffdeb"/>
 <path d="M18 48Q21 55 29 55H49Q55 54 58 49" fill="none" stroke="#92d9f1" stroke-width="4"/>
 <path d="M11 33C6 24 16 19 21 23C24 13 37 16 37 24C45 19 52 24 53 31" fill="#fff"/>
 <path d="M39 36Q31 30 32 24Q37 28 43 25C37 12 56 4 61 18Q64 25 58 31L57 36" fill="#ffda5c"/>
 <circle cx="55" cy="19" r="1.8" fill="#5b392b" stroke="none"/>
 <path d="M60 21Q77 23 60 27Z" fill="#ff9c54" stroke-width="2"/>
 <rect x="4" y="30" width="68" height="11" rx="5" fill="#e5faff"/>
 <circle cx="14" cy="13" r="5" fill="#fff"/><circle cx="25" cy="7" r="2.7" fill="#fff"/>`;
const head = (content) =>
  `<svg viewBox="0 0 76 76" aria-hidden="true" fill="none" stroke="#603f34" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8">${content}</svg>`;
const drizzle = `<path stroke="#4db7ea" stroke-width="4" d="M11 35L6 42M19 40L11 54M28 46L18 65M36 50L30 63M9 60L6 64"/>`;
export function setBathArt(toggle, soapButton, showerButton, cursor) {
  toggle.insertAdjacentHTML("afterbegin", head(bath));
  soapButton.insertAdjacentHTML("afterbegin", head(soap));
  showerButton.insertAdjacentHTML("afterbegin", head(shower + drizzle));
  let jets = "";
  for (let j = -3; j <= 3; j++) {
    const a = 25 + 5 * j,
      b = -69 + 3 * j,
      x = 10 * j,
      y = 2 + 4 * Math.sin(j * 6.7);
    const curve = "M" + a + " " + b + " Q" + (x + 1) + " -35 " + x + " " + y;
    jets +=
      '<path d="' +
      curve +
      '" stroke="#45b8ee" opacity=".8" stroke-width="3.7"/><path d="' +
      curve +
      '" stroke="white" stroke-width="2" stroke-dasharray="6 9" style="animation-delay:' +
      j * 0.048 +
      's"/>';
  }
  cursor.innerHTML =
    head(`<g class="bar" transform="translate(0 -3)">${soap}</g>
 <g class="spray" transform="translate(38 38)">
 <path d="M7 -77L45 -56L30 5Q-4 9 -30 0Z" fill="#9cefff" fill-opacity=".43" stroke="none"/>
 ${jets}
 <g transform="translate(2 -100)">${shower}</g>
 </g>`);
}
