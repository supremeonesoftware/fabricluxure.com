// Run: node client/scripts/gen-admin-theme.js
// Generates client/app/((withOutHeadFoot))/admin/admin-theme.css — the admin panel's light theme.
// Scans admin .tsx files (+ GlobalModal) for colour classes and remaps the dark-theme colours.
const fs = require('fs');
const path = require('path');

const CLIENT = path.join(__dirname, '..');
const ADMIN = path.join(CLIENT, 'app/((withOutHeadFoot))/admin');
const OUT = path.join(ADMIN, 'admin-theme.css');
const EXTRA = [path.join(CLIENT, 'components/GlobalModal.tsx')];

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) files.push(p);
  }
})(ADMIN);
files.push(...EXTRA);

const tokens = new Set();
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const t of src.split(/[\s"'`{}()$,;]+/)) if (t) tokens.add(t);
}

const S = 'html[data-admin-theme="light"] body';
const KEEP = ':not(.fl-theme-keep, .fl-theme-keep *)';
const NAVY = '#0F1B3D';

// ---- arbitrary hex remaps, per property kind ----
const H = (h) => h.toUpperCase();
const BG = {};
const set = (map, list, v) => list.forEach((h) => (map[H(h)] = v));
set(BG, ['#081A42'], '#EEF2F8');
set(BG, ['#102554', '#111A3A', '#050505', '#111', '#111111'], '#FFFFFF');
set(BG, ['#0A1D4A'], '#F5F7FB');
set(BG, ['#0A1128'], '#F8FAFD');
set(BG, ['#0B172A', '#0C1B40', '#08142C', '#081B46', '#05112B'], '#EEF2F8');
set(BG, ['#1A1A1A', '#1C1C1C'], '#F7F8FA');
set(BG, ['#222', '#222222', '#252525'], '#F1F3F6');
set(BG, ['#2C2C2C', '#333', '#333333', '#3C3C3C'], '#E8EBF0');
set(BG, ['#444'], '#DDE1E8');
set(BG, ['#1A3673', '#1A3675', '#1E3A78'], '#E3E9F4');
set(BG, ['#D3D3D3'], NAVY);
// Shared popup (components/GlobalModal.tsx)
set(BG, ['#0A1633'], '#FFFFFF');
set(BG, ['#16244A'], '#F1F3F6');
set(BG, ['#1C2E5D'], '#E8EBF0');
const DARK_SURFACES = new Set(Object.keys(BG).filter((h) => h !== '#D3D3D3'));

const TEXT = {};
set(TEXT, ['#D4AF37', '#E5C158'], '#8A6A16');
set(TEXT, ['#D3D3D3', '#E5E5E5', '#E6E6E6', '#F9F6EE'], '#1E293B');
set(TEXT, ['#A5A5A5'], '#64748B');

const BORDER = {};
set(BORDER, ['#102554', '#0A1D4A', '#333', '#2C2C2C', '#3C3C3C', '#444', '#16244A'], '#E2E7F0');
set(BORDER, ['#081A42', '#1E3A78'], '#C9D2E3');
set(BORDER, ['#D3D3D3'], '#94A3B8');
set(BORDER, ['#F9F6EE'], '#CBD5E1');

// ---- named palette remaps (CSS variables) ----
const VARS = {
  white: NAVY,
  light: NAVY,
  Pinball: '#334155',
  'gray-50': '#111827', 'gray-100': '#1F2937', 'gray-200': '#374151', 'gray-300': '#374151', 'gray-400': '#4B5563',
  'gray-600': '#D1D5DB', 'gray-700': '#E5E7EB', 'gray-800': '#E9ECF0', 'gray-900': '#F3F4F6', 'gray-950': '#F9FAFB',
  'slate-50': '#0F172A', 'slate-100': '#1E293B', 'slate-200': '#334155', 'slate-300': '#334155', 'slate-400': '#475569',
  'slate-600': '#CBD5E1', 'slate-700': '#E2E8F0', 'slate-800': '#EDF1F5', 'slate-900': '#F1F5F9', 'slate-950': '#F8FAFC',
};
const HUES = {
  red: ['#B91C1C', '#DC2626', '#FEE2E2', '#FEF2F2'],
  emerald: ['#047857', '#059669', '#D1FAE5', '#ECFDF5'],
  green: ['#15803D', '#16A34A', '#DCFCE7', '#F0FDF4'],
  yellow: ['#854D0E', '#A16207', '#FEF9C3', '#FEFCE8'],
  amber: ['#92400E', '#B45309', '#FEF3C7', '#FFFBEB'],
  blue: ['#1D4ED8', '#2563EB', '#DBEAFE', '#EFF6FF'],
  purple: ['#7E22CE', '#9333EA', '#F3E8FF', '#FAF5FF'],
  teal: ['#0F766E', '#0D9488', '#CCFBF1', '#F0FDFA'],
  rose: ['#BE123C', '#E11D48', '#FFE4E6', '#FFF1F2'],
  orange: ['#C2410C', '#EA580C', '#FFEDD5', '#FFF7ED'],
};
for (const [hue, [s300, s400, s900, s950]] of Object.entries(HUES)) {
  VARS[`${hue}-300`] = s300; VARS[`${hue}-400`] = s400; VARS[`${hue}-900`] = s900; VARS[`${hue}-950`] = s950;
}

// Saturated button backgrounds keep white text in the light theme.
const SATURATED = ['bg-bg-blue', 'bg-red-500', 'bg-red-600', 'bg-red-700', 'bg-emerald-500', 'bg-emerald-600', 'bg-green-500',
  'bg-green-600', 'bg-blue-500', 'bg-blue-600', 'bg-indigo-600', 'bg-orange-500', 'bg-purple-600', 'bg-primary', 'bg-tertiary'];

// ---- class parsing ----
const esc = (s) => s.replace(/[^a-zA-Z0-9_-]/g, (c) => '\\' + c);
const COLOR_RE = /^((?:[a-z-]+:)*)(bg|text|border(?:-[trblxy])?|divide|ring|placeholder)-(\[#[0-9A-Fa-f]{3,8}\]|[A-Za-z]+(?:-[a-z]+)*(?:-\d{2,3})?)(?:\/(\d+(?:\.\d+)?))?$/;
const NAMED_OK = /^(white|black|light|Pinball|bg-blue|primary|secondary|tertiary|charcoal|[a-z]+-\d{2,3})$/;
const SIDE = { t: 'top', r: 'right', b: 'bottom', l: 'left' };

function prop(util) {
  if (util === 'bg') return ['background-color'];
  if (util === 'text' || util === 'placeholder') return ['color'];
  if (util === 'ring') return ['--tw-ring-color'];
  if (util === 'divide') return ['border-color'];
  const side = util.split('-')[1];
  if (!side) return ['border-color'];
  if (side === 'x') return ['border-left-color', 'border-right-color'];
  if (side === 'y') return ['border-top-color', 'border-bottom-color'];
  return [`border-${SIDE[side]}-color`];
}
const kind = (util) => (util === 'bg' ? 'bg' : util === 'text' || util === 'placeholder' ? 'text' : 'border');
const withAlpha = (c, a) => (a ? `color-mix(in oklab, ${c} ${a}%, transparent)` : c);

// Returns [selector, declarations] or null.
function rule(token) {
  const m = token.match(COLOR_RE);
  if (!m) return null;
  const [, variantStr, util, colorRaw, alpha] = m;
  const variants = variantStr ? variantStr.slice(0, -1).split(':') : [];
  const isHex = colorRaw.startsWith('[');
  if (!isHex && !NAMED_OK.test(colorRaw)) return null;
  if (variants.some((v) => /^(sm|md|lg|xl|2xl|dark|print)$/.test(v))) return null;
  const pseudoEl = variants.find((v) => v === 'after' || v === 'before');

  let value;
  if (isHex) {
    const hex = H(colorRaw.slice(1, -1));
    const k = kind(util);
    const map = k === 'bg' ? BG : k === 'text' ? TEXT : BORDER;
    const mapped = map[hex];
    if (!variants.length && !mapped) return null; // unchanged colour, nothing to override
    if (pseudoEl && !mapped) return null;
    let c = mapped || hex;
    // Light-theme border colours are already soft; fading them further makes them vanish.
    let a = k === 'border' && mapped ? undefined : alpha;
    // Faint hover tints of dark surfaces become faint navy tints on the light theme.
    if (k === 'bg' && variants.length && DARK_SURFACES.has(hex) && alpha && Number(alpha) <= 30) {
      c = NAVY; a = String(Math.max(4, Math.round(Number(alpha) / 2)));
    }
    value = withAlpha(c, a);
  } else {
    if (!variants.length || pseudoEl) return null; // named colours follow the remapped variables
    value = withAlpha(`var(--color-${colorRaw})`, alpha);
  }

  let pre = '';
  let self = '.' + esc(token);
  let post = '';
  for (const v of variants) {
    if (v === 'hover' || v === 'focus' || v === 'active' || v === 'focus-within' || v === 'focus-visible' || v === 'disabled' || v === 'checked')
      self += ':' + v;
    else if (v.startsWith('group-')) pre += `.group:${v.slice(6)} `;
    else if (v.startsWith('peer-')) pre += `.peer:${v.slice(5)} ~ `;
    else if (v === 'placeholder') post = '::placeholder';
    else if (v === 'after' || v === 'before') post = '::' + v;
    else return null; // unknown variant
  }
  if (util === 'placeholder') post = '::placeholder';
  let sel = `${S} ${pre}${self}${KEEP}${post}`;
  if (util === 'divide') sel = `${S} ${pre}${self}${KEEP} > :not(:last-child)`;
  const decl = prop(util).map((p) => `${p}: ${value}`).join('; ');
  return [sel, decl];
}

const rules = [];
for (const t of [...tokens].sort()) {
  const r = rule(t);
  if (r) rules.push(r);
}
// Base overrides first, variants after (variants also carry higher specificity).
const isVariant = (sel) => /:(hover|focus|active|disabled|checked|focus-within|focus-visible)|\.group:|\.peer:/.test(sel);
rules.sort((a, b) => Number(isVariant(a[0])) - Number(isVariant(b[0])));

const varNames = Object.keys(VARS);
const out = [];
out.push(`/* Admin panel light theme — GENERATED by gen-admin-theme.js; regenerate instead of hand-editing.
   Active when <html data-admin-theme="light"> (set by admin/layout.tsx). The dark theme is the
   original styling, untouched. Elements inside .fl-theme-keep (public-site previews, pages that are
   already light) keep their own colours in both themes. */`);
out.push(`:root {\n${varNames.map((n) => `  --fl-o-${n}: var(--color-${n});`).join('\n')}\n}`);
out.push(`html[data-admin-theme="light"] { color-scheme: light; }`);
out.push(`/* Thin, quiet scrollbars across the admin (both themes) instead of the thick white default */
html[data-admin-theme] body * { scrollbar-width: thin; scrollbar-color: rgb(212 175 55 / 0.35) transparent; }
html[data-admin-theme="light"] body * { scrollbar-color: rgb(15 27 61 / 0.22) transparent; }`);
out.push(`${S} {\n${varNames.map((n) => `  --color-${n}: ${VARS[n]};`).join('\n')}\n}`);
out.push(`${S} .fl-theme-keep {\n${varNames.map((n) => `  --color-${n}: var(--fl-o-${n});`).join('\n')}\n}`);
out.push(`${S} :is(${SATURATED.map((c) => '.' + esc(c)).join(', ')})${KEEP},\n${S} :is(${SATURATED.map((c) => '.hover\\:' + esc(c) + ':hover').join(', ')})${KEEP} { --color-white: #FFFFFF; }`);
out.push(`/* Black: full-page backgrounds turn light; image frames, tooltips and round buttons over images stay dark with white text */
${S} .bg-black.min-h-screen${KEEP} { background-color: #EEF2F8; }
${S} .bg-black:not(.min-h-screen)${KEEP},
${S} .rounded-full:is([class*="bg-black/"], [class*="hover:bg-black"])${KEEP} { --color-white: #FFFFFF; }`);
out.push(`/* White logo on the dark theme -> dark logo on the light theme */\n${S} .brightness-0.invert${KEEP} { filter: brightness(0); opacity: 0.85; }`);
out.push(`${S} .shadow-2xl${KEEP}, ${S} .shadow-xl${KEEP} { --tw-shadow-color: rgb(15 27 61 / 0.12); }`);
for (const [sel, decl] of rules) out.push(`${sel} { ${decl}; }`);

fs.writeFileSync(OUT, out.join('\n') + '\n');
console.log(`files scanned: ${files.length}, rules: ${rules.length}, bytes: ${fs.statSync(OUT).size}`);
