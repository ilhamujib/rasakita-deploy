// Ilustrasi visual lokal (SVG data URI) yang ringan, selalu tersedia offline,
// dan selaras dengan tampilan Mockup-01 untuk 4 menu utama serta menu tambahan Admin.

function toSvgDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

const NASI_GORENG_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#F8FAFC"/>
  <circle cx="200" cy="155" r="112" fill="#E2E8F0"/>
  <circle cx="200" cy="150" r="105" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="3"/>
  <circle cx="200" cy="150" r="84" fill="#B45309"/>
  <circle cx="185" cy="155" r="70" fill="#C2610C"/>
  <circle cx="235" cy="130" r="34" fill="#FFFFFF"/>
  <circle cx="238" cy="130" r="16" fill="#F59E0B"/>
  <circle cx="145" cy="112" r="15" fill="#22C55E"/>
  <circle cx="165" cy="100" r="15" fill="#16A34A"/>
  <ellipse cx="265" cy="175" rx="22" ry="15" fill="#FDE68A" stroke="#F59E0B" stroke-width="2"/>
  <circle cx="165" cy="170" r="5" fill="#DC2626"/>
  <circle cx="195" cy="185" r="4" fill="#16A34A"/>
  <circle cx="215" cy="165" r="4" fill="#DC2626"/>
  <circle cx="180" cy="140" r="4" fill="#FDE047"/>
</svg>
`);

const MIE_GORENG_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#F8FAFC"/>
  <circle cx="200" cy="155" r="112" fill="#E2E8F0"/>
  <circle cx="200" cy="150" r="105" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="3"/>
  <circle cx="200" cy="150" r="82" fill="#92400E"/>
  <path d="M135 140 Q170 110 205 140 T265 140" fill="none" stroke="#F59E0B" stroke-width="10" stroke-linecap="round"/>
  <path d="M130 160 Q175 130 215 160 T270 155" fill="none" stroke="#D97706" stroke-width="10" stroke-linecap="round"/>
  <path d="M145 180 Q190 150 230 180 T260 175" fill="none" stroke="#FBBF24" stroke-width="9" stroke-linecap="round"/>
  <path d="M150 125 Q200 100 250 125" fill="none" stroke="#F59E0B" stroke-width="9" stroke-linecap="round"/>
  <circle cx="165" cy="135" r="9" fill="#16A34A"/>
  <circle cx="235" cy="165" r="9" fill="#16A34A"/>
  <circle cx="205" cy="128" r="6" fill="#EF4444"/>
  <circle cx="180" cy="172" r="6" fill="#EF4444"/>
</svg>
`);

const ES_TEH_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#F8FAFC"/>
  <ellipse cx="200" cy="252" rx="68" ry="12" fill="#E2E8F0"/>
  <circle cx="252" cy="82" r="28" fill="#FACC15" stroke="#EAB308" stroke-width="4"/>
  <circle cx="252" cy="82" r="20" fill="#FEF08A"/>
  <polygon points="145,75 255,75 238,245 162,245" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="4"/>
  <polygon points="152,102 248,102 234,238 166,238" fill="#B45309"/>
  <polygon points="156,102 244,102 238,160 162,160" fill="#D97706" opacity="0.85"/>
  <rect x="168" y="112" width="26" height="24" rx="5" fill="#FFFFFF" opacity="0.55" transform="rotate(-10 181 124)"/>
  <rect x="206" y="120" width="24" height="24" rx="5" fill="#FFFFFF" opacity="0.55" transform="rotate(12 218 132)"/>
  <rect x="186" y="152" width="25" height="24" rx="5" fill="#FFFFFF" opacity="0.45" transform="rotate(-6 198 164)"/>
  <path d="M162 75 Q148 52 174 58 Q182 72 162 75Z" fill="#16A34A"/>
  <path d="M174 75 Q190 50 202 66 Q188 76 174 75Z" fill="#22C55E"/>
</svg>
`);

const KENTANG_GORENG_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#F8FAFC"/>
  <circle cx="200" cy="155" r="110" fill="#E2E8F0"/>
  <circle cx="200" cy="150" r="102" fill="#92400E"/>
  <circle cx="200" cy="150" r="92" fill="#B45309"/>
  <g fill="#FBBF24" stroke="#D97706" stroke-width="2">
    <rect x="135" y="110" width="16" height="95" rx="4" transform="rotate(-18 143 157)"/>
    <rect x="160" y="95" width="16" height="105" rx="4" transform="rotate(-6 168 147)"/>
    <rect x="186" y="92" width="16" height="110" rx="4" transform="rotate(4 194 147)"/>
    <rect x="210" y="100" width="16" height="105" rx="4" transform="rotate(16 218 152)"/>
    <rect x="150" y="135" width="16" height="90" rx="4" transform="rotate(35 158 180)"/>
    <rect x="195" y="128" width="16" height="92" rx="4" transform="rotate(-32 203 174)"/>
  </g>
  <circle cx="248" cy="112" r="24" fill="#FFFFFF"/>
  <circle cx="248" cy="112" r="19" fill="#DC2626"/>
</svg>
`);

const DEFAULT_MENU_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#EDF2F0"/>
  <circle cx="200" cy="150" r="78" fill="#FFFFFF" stroke="#1B4332" stroke-width="4"/>
  <circle cx="200" cy="150" r="56" fill="#E7EBEA"/>
  <text x="200" y="160" text-anchor="middle" font-family="Inter, sans-serif" font-size="28" font-weight="700" fill="#1B4332">RasaKita</text>
</svg>
`);

export function getMenuImage(namaMenu = '') {
  const key = namaMenu.toLowerCase();
  if (key.includes('nasi goreng')) return NASI_GORENG_SVG;
  if (key.includes('mie goreng') || key.includes('mi goreng')) return MIE_GORENG_SVG;
  if (key.includes('es teh') || key.includes('teh')) return ES_TEH_SVG;
  if (key.includes('kentang')) return KENTANG_GORENG_SVG;
  return DEFAULT_MENU_SVG;
}
