// Original conceptual plates. Recreate with node scripts/studies.mjs.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
mkdirSync("public/studies", { recursive: true });
const repeat = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const render = (slug, bg, art) =>
  writeFileSync(
    "public/studies/" + slug + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
<defs>
 <filter id="shade" x="-40%" y="-40%" width="190%" height="190%"><feDropShadow dx="8" dy="26" stdDeviation="24" flood-color="#10180e" flood-opacity=".32"/></filter>
 <linearGradient id="metal" x2=".7" y2="1"><stop stop-color="#9da5a4"/><stop offset=".5" stop-color="#e7e6dc"/><stop offset="1" stop-color="#a8aba3"/></linearGradient>
 <linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#946127"/><stop offset=".38" stop-color="#ffdb8c"/><stop offset=".69" stop-color="#c88b3b"/><stop offset="1" stop-color="#ffe0a7"/></linearGradient>
 <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" stroke="#fff" stroke-opacity=".15" fill="none"/></pattern>
</defs>
<path d="M0 0H1200V800H0Z" fill="${bg}"/>${art}</svg>`,
  );
render(
  "rotra-logistics",
  "#202e2a",
  `
<defs>
 <pattern id="blocks" width="378" height="265" patternTransform="matrix(1 .48 -1 .52 580 320)" patternUnits="userSpaceOnUse">
   <g fill="#2d3e37" stroke="#45534c" stroke-width="2">
    <rect x="8" y="8" width="125" height="84" rx="6"/><rect x="144" y="8" width="226" height="84" rx="5"/>
    <rect x="8" y="101" width="207" height="157" rx="7"/><rect x="230" y="101" width="140" height="157" rx="6"/>
   </g>
   <path stroke="#36473f" stroke-width="13" fill="none" d="M26 28H112V68H26V36 M63 122H22V227H187V182H159 M252 142H331V233H252Z"/>
 </pattern>
 <g id="wheel"><ellipse rx="32" ry="37" fill="#111916" stroke="#2d322e" stroke-width="7"/><circle r="21" fill="url(#metal)"/><circle r="13" fill="#313735"/><circle r="7" fill="#828783"/></g>
 <g id="pin"><ellipse rx="56" ry="29" fill="#eb7231" fill-opacity=".18" stroke="#ff9c5b" stroke-width="2"/><ellipse rx="24" ry="13" fill="#ff9c5b"/><path d="M0 -5Q-36 -48 -36 -70A36 36 0 0 1 36 -70Q36 -48 0 -5" fill="#ff8847"/><circle cy="-70" r="14" fill="#2a3a32"/></g>
</defs>
<path fill="url(#blocks)" d="M0 0H1200V800H0Z"/>
<path fill="none" stroke="#152421" stroke-width="142" d="M-90 780L1350 31M-65 94L1300 750"/>
<path fill="none" stroke="#637060" stroke-dasharray="25 15" stroke-width="3" d="M-60 774L1340 46M-65 94L1300 750"/>
<path id="road" fill="none" d="M-35 544L176 651L1029 207L1260 327"/>
<use href="#road" stroke="#fe853c" stroke-width="30" opacity=".14"/>
<use href="#road" stroke="#ff8847" stroke-width="8" stroke-linejoin="round"/>
<use href="#pin" x="176" y="651"/><use href="#pin" x="1029" y="207"/>
<g filter="url(#shade)" transform="translate(352 302)">
 <path fill="#101b18" d="M-28 202L173 363L570 152L373 3Z"/>
 <path fill="#dddcd2" d="M-14 53L270 -92L433 -13L145 138Z"/>
 <path fill="#85918b" d="M-14 53L145 138V273L-14 190Z"/>
 <path fill="url(#metal)" d="M145 138L433 -13V120L145 273Z"/>
 <g transform="matrix(1 -.524 0 1 145 138)">${repeat(28, (i) => `<path d="M${i * 10 + 8} 9v115" stroke="#66726a" stroke-width="3"/><path d="M${i * 10 + 10} 9v115" stroke="#f2f0e8" stroke-width="2"/>`)}
 <path fill="#232e2b" d="M0 135H352V164H0Z"/><path d="M105 135H240V163H105Z" fill="#868b82"/>
 <use href="#wheel" x="44" y="163"/><use href="#wheel" x="112" y="163"/><use href="#wheel" x="261" y="163"/>
 </g>
 <path d="M1 75L130 144V251L1 183ZM67 110V218M12 147l105 54" stroke="#4b544f" stroke-width="5" fill="none"/>
 <path d="M156 139L425 -1M156 267L426 126" stroke="#ef702f" stroke-width="7"/>
 <path fill="#ce4c19" d="M446 102V-19L433 -25V110Z"/>
 <path fill="#fc803e" d="M446 -19L510 -52L548 -8V80L446 134Z"/>
 <path fill="#ffab6b" d="M293 -92L356 -125L510 -52L446 -19Z"/>
 <path fill="#182d29" d="M459 -14L506 -38L534 -5L459 32Z"/>
 <path fill="#303e39" d="M453 54L543 8V54L453 101Z"/>
 <path stroke="#97a197" stroke-width="4" d="M462 66L536 28M462 80L536 42"/>
 <g transform="matrix(1 -.52 0 1 145 138)"><use href="#wheel" x="359" y="163"/></g>
</g>`,
);
render(
  "thetatracker",
  "#233caf",
  `
<defs><radialGradient id="blue"><stop stop-color="#5d85ef"/><stop offset="1" stop-color="#182987"/></radialGradient></defs>
<path d="M0 0H1200V800H0Z" fill="url(#blue)"/><path d="M0 0H1200V800H0Z" fill="url(#grid)"/>
<g transform="translate(600 400)">
 <circle r="327" fill="#22369e" stroke="#9eb4ff" stroke-width="2" filter="url(#shade)"/>
 <circle r="361" stroke="#fff" opacity=".5" stroke-dasharray="3 9" fill="none"/>
 ${repeat(60, (i) => `<path d="M0 -309v${i % 5 ? 10 : 24}" stroke="${i % 5 ? "#a8bdf8" : "#fff"}" stroke-width="${i % 5 ? 2 : 5}" transform="rotate(${i * 6})"/>`)}
 ${["#c9e9fb", "#c2b2f5", "#ffaf65"]
   .map(
     (color, k) => `<g transform="rotate(${k * 87 + 27})">
  <circle r="${250 - k * 61}" fill="none" stroke="#101f72" stroke-width="39"/>
  ${repeat(74, (i) => `<path d="M0 ${-269 + k * 61}v38" stroke="${color}" stroke-width="${[12, 9, 6][k]}" transform="rotate(${i * 3.75})"/>`)}
  <circle cy="${-250 + k * 61}" r="23" fill="${color}" stroke="#1b3088" stroke-width="6"/>
 </g>`,
   )
   .join("")}
 <circle r="80" fill="#edeefc" filter="url(#shade)"/>
 <path d="M-33 0L-9 25L36 -26" fill="none" stroke="#213497" stroke-width="13" stroke-linecap="round"/>
</g>
<g font-family="monospace" font-size="23" fill="#e8edff">
 <path d="M115 177H264L374 283M892 226L949 169H1100M790 575L889 666H1051" stroke="#e8edff" stroke-width="2" fill="none"/>
 <text x="115" y="158">Intern</text><text x="950" y="150">Supervisor</text><text x="890" y="649">Admin</text>
</g>`,
);
render(
  "certifypro",
  "#d2b295",
  `
<defs>
 <pattern id="paper" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8" stroke="#7b4929" opacity=".15"/></pattern>
</defs>
<path d="M0 0H1200V800H0Z" fill="url(#paper)"/>
<g filter="url(#shade)" transform="translate(600 410) rotate(-12)">
 ${repeat(7, (i) => `<rect x="-347" y="-217" width="694" height="448" transform="rotate(${26 - i * 4}) translate(0 ${36 - 6 * i})" fill="#fbf6e9" stroke="#af9677" stroke-width="2"/>`)}
 <rect x="-322" y="-192" width="644" height="398" fill="none" stroke="url(#gold)" stroke-width="4"/>
 <rect x="-311" y="-182" width="622" height="378" fill="none" stroke="#b19665"/>
 <g transform="translate(-16 -34)" fill="none" stroke="#bb9757" opacity=".34">${repeat(42, (i) => `<ellipse rx="123" ry="77" transform="rotate(${i * 4.29})"/>`)}</g>
 <text y="-43" font-size="65" font-family="Georgia,serif" text-anchor="middle" fill="#3d352e">Certificate</text>
 <path stroke="#b4976e" stroke-width="3" d="M-130 4H130M-204 39H204M-155 63H155M-55 134H55"/>
 <g transform="translate(-262 104)" fill="#493c2a">${repeat(16, (i) => repeat(16, (j) => ((i * 47 + j * 53 + i * j) % 13 > 6 ? `<rect x="${i * 4}" y="${j * 4}" width="4" height="4"/>` : "")))}</g>
 <g transform="translate(212 122)">
  <path d="M-42 50L-75 166L-21 142L12 172L28 56Z" fill="#9b3f27"/><path d="M-10 42L14 164L44 129L87 145L51 34Z" fill="#c46639"/>
  <circle r="82" fill="url(#gold)" stroke="#a06b2a" stroke-width="4"/>
  <circle r="69" fill="none" stroke="#93652e" stroke-width="10" stroke-dasharray="2 5"/>
  <circle r="56" fill="none" stroke="#fff0c6" stroke-width="3"/>
  <path d="M-25 0L-6 19L28 -21" stroke="#805925" stroke-width="9" fill="none"/>
 </g>
</g>`,
);

for (const slug of ["rotra-logistics", "thetatracker", "certifypro"]) {
  const svg = readFileSync("public/studies/" + slug + ".svg", "utf8");
  const wide = svg
    .replace("0 0 1200 800", "-380 0 1960 800")
    .replaceAll("M0 0H1200V800H0Z", "M-380 0H1580V800H-380Z")
    .replace(
      "M-90 780L1350 31M-65 94L1300 750",
      "M-500 994L1700 -151M-460 -96L1700 942",
    )
    .replace(
      "M-60 774L1340 46M-65 94L1300 750",
      "M-500 1003L1700 -141M-460 -96L1700 942",
    )
    .replace(
      "M-35 544L176 651L1029 207L1260 327",
      "M-441 337L176 651L1029 207L1650 530",
    );
  writeFileSync("public/studies/" + slug + "-wide.svg", wide);
}
