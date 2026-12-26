/** Generates the PixelMart editorial SVG cover and avatar set. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "public", "assets");
mkdirSync(join(root, "covers"), { recursive: true });
mkdirSync(join(root, "avatars"), { recursive: true });

const covers = [
  ["northlight", "Website Templates", "#12333a", "#e6d5c3", "#c45737", "browser"],
  ["gridline", "UI Kits", "#0f6b64", "#dff0eb", "#f0a36e", "grid"],
  ["orbit", "Source Code", "#16262e", "#c9e5df", "#86d8c9", "code"],
  ["signal", "Graphics", "#2f4858", "#f4ead8", "#c45737", "icons"],
  ["quiet-hours", "Illustrations", "#3c5a52", "#f7dfd0", "#e6a15c", "scene"],
  ["shipping", "E-books", "#5b3b2e", "#f5e8d5", "#0f6b64", "book"],
  ["framewise", "Presentation Templates", "#1e3d4a", "#e4eeeb", "#c45737", "slides"],
  ["monarch", "Website Templates", "#4a2d3a", "#f7e2d8", "#0f6b64", "browser"],
  ["prism", "UI Kits", "#124e57", "#e7e1f3", "#c45737", "grid"],
  ["relay", "Source Code", "#1b2c36", "#dce9e4", "#e6a15c", "code"],
  ["terrain", "Graphics", "#3c4742", "#f2e9d8", "#c45737", "texture"],
  ["field-notes", "E-books", "#274b43", "#f5e6d2", "#d98a5f", "book"],
];

function motif(kind, ink, paper, accent) {
  switch (kind) {
    case "browser":
      return `
        <rect x="90" y="130" width="620" height="340" rx="18" fill="${paper}"/>
        <rect x="90" y="130" width="620" height="44" rx="18" fill="${ink}" opacity=".9"/>
        <circle cx="122" cy="152" r="6" fill="${accent}"/><circle cx="144" cy="152" r="6" fill="${paper}" opacity=".55"/><circle cx="166" cy="152" r="6" fill="${paper}" opacity=".35"/>
        <rect x="120" y="200" width="230" height="240" rx="12" fill="${ink}" opacity=".14"/>
        <rect x="145" y="225" width="150" height="16" rx="8" fill="${ink}" opacity=".72"/>
        <rect x="145" y="255" width="190" height="10" rx="5" fill="${ink}" opacity=".32"/>
        <rect x="145" y="277" width="165" height="10" rx="5" fill="${ink}" opacity=".32"/>
        <rect x="145" y="320" width="110" height="34" rx="9" fill="${accent}"/>
        <rect x="380" y="200" width="295" height="110" rx="12" fill="${accent}" opacity=".85"/>
        <rect x="380" y="330" width="140" height="110" rx="12" fill="${ink}" opacity=".22"/>
        <rect x="535" y="330" width="140" height="110" rx="12" fill="${ink}" opacity=".12"/>`;
    case "grid":
      return `
        ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${100 + c * 155}" y="${140 + r * 112}" width="136" height="92" rx="14" fill="${(r + c) % 3 === 0 ? accent : paper}" opacity="${(r + c) % 3 === 0 ? 0.9 : 0.95}"/><rect x="${118 + c * 155}" y="${164 + r * 112}" width="44" height="44" rx="11" fill="${ink}" opacity=".25"/><rect x="${118 + c * 155}" y="${216 + r * 112}" width="88" height="8" rx="4" fill="${ink}" opacity=".45"/>`).join("")).join("")}`;
    case "code":
      return `
        <rect x="95" y="120" width="610" height="360" rx="18" fill="${paper}"/>
        <rect x="95" y="120" width="610" height="46" rx="18" fill="${ink}"/>
        <circle cx="126" cy="143" r="6" fill="${accent}"/><circle cx="148" cy="143" r="6" fill="${paper}" opacity=".5"/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${130 + (i % 3) * 26}" y="${196 + i * 36}" width="${[180, 290, 220, 340, 160, 260, 200][i]}" height="12" rx="6" fill="${i === 2 || i === 5 ? accent : ink}" opacity="${i === 2 || i === 5 ? 0.9 : 0.35 + (i % 3) * 0.14}"/>`).join("")}
        <rect x="500" y="290" width="165" height="150" rx="14" fill="${ink}" opacity=".12"/>
        <circle cx="582" cy="365" r="42" fill="none" stroke="${accent}" stroke-width="12"/>`;
    case "icons":
      return `
        ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => {
          const x = 130 + c * 140, y = 140 + r * 96;
          const fill = (r * 4 + c) % 4 === 0 ? accent : paper;
          return `<rect x="${x}" y="${y}" width="110" height="76" rx="16" fill="${fill}" opacity=".95"/><circle cx="${x + 55}" cy="${y + 38}" r="16" fill="none" stroke="${ink}" stroke-width="5" opacity=".65"/>`;
        }).join("")).join("")}`;
    case "scene":
      return `
        <circle cx="540" cy="215" r="92" fill="${accent}" opacity=".9"/>
        <path d="M90 430 C220 320 320 470 460 350 C560 270 650 360 710 330 L710 500 L90 500 Z" fill="${paper}" opacity=".9"/>
        <path d="M90 465 C240 390 360 490 520 410 C600 375 660 420 710 400 L710 500 L90 500 Z" fill="${ink}" opacity=".45"/>
        <rect x="145" y="150" width="130" height="170" rx="65" fill="${paper}" opacity=".55"/>`;
    case "book":
      return `
        <rect x="220" y="110" width="360" height="380" rx="14" fill="${paper}"/>
        <rect x="220" y="110" width="42" height="380" rx="10" fill="${ink}" opacity=".25"/>
        <rect x="285" y="165" width="230" height="22" rx="8" fill="${ink}" opacity=".8"/>
        <rect x="285" y="210" width="245" height="10" rx="5" fill="${ink}" opacity=".32"/>
        <rect x="285" y="234" width="210" height="10" rx="5" fill="${ink}" opacity=".32"/>
        <rect x="285" y="258" width="230" height="10" rx="5" fill="${ink}" opacity=".32"/>
        <rect x="285" y="310" width="150" height="110" rx="12" fill="${accent}" opacity=".9"/>
        <circle cx="585" cy="420" r="58" fill="${accent}" opacity=".35"/>`;
    case "slides":
      return `
        <rect x="110" y="155" width="440" height="260" rx="16" fill="${paper}" transform="rotate(-5 330 285)"/>
        <rect x="250" y="135" width="440" height="270" rx="16" fill="${paper}"/>
        <rect x="285" y="175" width="190" height="20" rx="8" fill="${ink}" opacity=".8"/>
        <rect x="285" y="212" width="320" height="11" rx="5" fill="${ink}" opacity=".3"/>
        <rect x="285" y="234" width="270" height="11" rx="5" fill="${ink}" opacity=".3"/>
        <rect x="285" y="278" width="160" height="82" rx="12" fill="${accent}"/>
        <rect x="465" y="278" width="160" height="82" rx="12" fill="${ink}" opacity=".18"/>`;
    case "texture":
      return `
        <rect x="110" y="120" width="580" height="360" rx="18" fill="${paper}"/>
        ${Array.from({ length: 36 }, (_, i) => `<circle cx="${150 + (i % 9) * 65}" cy="${160 + Math.floor(i / 9) * 85}" r="${14 + (i % 4) * 10}" fill="${i % 5 === 0 ? accent : ink}" opacity="${i % 5 === 0 ? 0.72 : 0.12}"/>`).join("")}`;
    default:
      return "";
  }
}

for (const [name, label, ink, paper, accent, kind] of covers) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="${label} cover">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity=".78"/></linearGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="${paper}" opacity=".18"/></pattern>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <rect width="800" height="600" fill="url(#dots)"/>
  <circle cx="700" cy="80" r="160" fill="${accent}" opacity=".18"/>
  <circle cx="80" cy="540" r="120" fill="${paper}" opacity=".1"/>
  ${motif(kind, ink, paper, accent)}
  <rect x="44" y="44" width="220" height="38" rx="19" fill="${paper}" opacity=".94"/>
  <text x="64" y="69" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="${ink}" letter-spacing="1">${label.toUpperCase()}</text>
  <rect x="44" y="520" width="120" height="7" rx="3" fill="${accent}"/>
</svg>`;
  writeFileSync(join(root, "covers", `${name}.svg`), svg, "utf8");
}

const avatars = [
  ["atelier", "#0f6b64", "#e0f0ec", "AN"],
  ["foundry", "#c45737", "#fbeae3", "FS"],
  ["paper", "#2f4858", "#e4eef0", "PP"],
  ["maya", "#5b3b2e", "#f5e8d5", "MR"],
];
for (const [name, bg, fg, initials] of avatars) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="${name} avatar">
  <rect width="160" height="160" rx="80" fill="${bg}"/>
  <circle cx="120" cy="36" r="42" fill="${fg}" opacity=".16"/>
  <text x="80" y="98" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="700" fill="${fg}">${initials}</text>
</svg>`;
  writeFileSync(join(root, "avatars", `${name}.svg`), svg, "utf8");
}
console.log(`Generated ${covers.length} covers and ${avatars.length} avatars in public/assets.`);
