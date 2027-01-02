// Draws assets/header.svg. Edit the words below, then run: node scripts/header.mjs
import { writeFileSync } from 'node:fs'
import { baseCss, backdrop, CHAR, esc, ink, textFont } from './theme.mjs'

const role = 'cybersecurity student'
const tagline = 'prompt philosophist. learning to fish.'
const fileName = 'philosophy.ts'

// *bold* marks keywords, _dim_ marks the quiet parts.
const code = [
  '*while* (true) {',
  '  *const* problem = mine.find(actuallyAnnoying)',
  '  *const* build = *await* design(problem)',
  '    .with(agents)',
  '    .fixedBy(me)',
  '',
  '  *if* (!build.secure) *continue*',
  '  ship(build)',
  '}',
]

const W = 1200
const H = 470
const win = { x: 636, y: 142, w: 500, h: 284 }
const size = 16
const lead = 24
const cw = size * CHAR
const codeX = win.x + 26
const codeY = win.y + 70
const eye = { x: win.x + win.w - 112, y: 86 }

const plain = code.map((l) => l.replace(/\*/g, ''))
const markup = (l) =>
  esc(l).replace(/\*(.+?)\*/g, `<tspan font-weight="700" fill="${ink.white}">$1</tspan>`)

// One timeline drives the typing, the cursor and the pupil.
const start = 0.8
const perChar = 0.032
const pause = 0.14
let t = start
const lines = plain.map((text, i) => {
  const line = { i, text, n: text.length, at: t, dur: text.length * perChar }
  t += line.dur + pause
  return line
})
const total = t
const pct = (s) => `${((s / total) * 100).toFixed(2)}%`

// The pupil looks toward a point, but never leaves the eye.
const look = (px, py) => {
  const dx = px - eye.x
  const dy = py - eye.y
  return `translate(${Math.max(-17, Math.min(17, dx / 16)).toFixed(1)}px,${Math.min(9, 4 + dy / 50).toFixed(1)}px)`
}

const cursorFrames = []
const pupilFrames = [`0%{transform:translate(0,0)}`]
for (const l of lines.filter((l) => l.n)) {
  const y = codeY + l.i * lead
  const indent = l.text.length - l.text.trimStart().length
  cursorFrames.push(
    `${pct(l.at)}{transform:translate(0,${l.i * lead}px);animation-timing-function:steps(${l.n},end)}`,
    `${pct(l.at + l.dur)}{transform:translate(${(l.n * cw).toFixed(1)}px,${l.i * lead}px);animation-timing-function:step-end}`,
  )
  pupilFrames.push(
    `${pct(l.at + 0.05)}{transform:${look(codeX + indent * cw, y)}}`,
    `${pct(l.at + l.dur)}{transform:${look(codeX + l.n * cw, y)}}`,
  )
}
const last = lines.at(-1)
const rest = `translate(${(last.n * cw).toFixed(1)}px,${last.i * lead}px)`

const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * Math.PI * 2
  const at = (r) => `${(eye.x + Math.cos(a) * r).toFixed(1)} ${(eye.y + Math.sin(a) * r).toFixed(1)}`
  return `M${at(68)}L${at(i % 5 ? 72 : 77)}`
}).join('')
const almond = `M${eye.x - 50} ${eye.y}Q${eye.x} ${eye.y - 50} ${eye.x + 50} ${eye.y}Q${eye.x} ${eye.y + 50} ${eye.x - 50} ${eye.y}Z`

// "ztxv" as outlines (Martian Mono, wide), baseline at 0.
const wordmark = 'M0 -109.7H92.2V-67L19.1 -25.9V-23.3H92.2V0H0V-42.8L73.1 -83.8V-86.5H0ZM169.5 -138.2V-109.7H221.9V-86.1H169.5V-38.6Q169.5 -29.7 173.3 -25Q177.1 -20.4 184.5 -20.4Q192 -20.4 196.4 -25.4Q200.7 -30.4 203.1 -41.3H226.1Q225 -19.8 214 -8.3Q203 3.2 184 3.2Q164.6 3.2 154.1 -7.7Q143.6 -18.6 143.6 -38.6V-86.1H119.6V-109.7H143.6V-138.2ZM246 0 278.4 -52.4 243.8 -109.7H273L296.9 -70.3L299 -64.6H301.7L303.7 -70.3L328.5 -109.7H356L321.3 -54L353.8 0H324.1L302.6 -35.3L300.6 -41H297.9L296 -35.3L274.1 0ZM369.3 -109.7H396.3L426.3 -18.9H429L458.9 -109.7H484.3L447.9 0H405.7Z'
const mark = { x: 74, y: 282, w: 484, top: -138 }

// Code rain, seen only through the letters. Each column repeats every LOOP
// rows, so the fall never jumps. A seeded random keeps the file identical
// between runs.
const LOOP = 22
const colW = 5.6
const rowH = 7.8
let seed = 7
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const glyphs = '0123456789ABCDEF0123456789XZVT<>{}[]$#*+=/%&?'
const rows = LOOP + Math.ceil((4 - mark.top) / rowH) + 1
const columns = Array.from({ length: Math.ceil(mark.w / colW) }, (_, c) => {
  const head = Math.floor(rand() * LOOP)
  const chars = Array.from({ length: LOOP }, () => glyphs[Math.floor(rand() * glyphs.length)])
  const x = ((c + 0.5) * colW).toFixed(1)
  return {
    chars: Array.from({ length: rows }, (_, r) => chars[r % LOOP]),
    // Brightest at the head of the drop, fading up the trail behind it.
    shade: (r) => [1, 0.85, 0.6, 0.42, 0.3, 0.22][Math.min(5, Math.floor(((head - r + LOOP * 2) % LOOP) / 3))],
    attrs: `class="rain" style="animation-duration:${(LOOP * (0.07 + rand() * 0.07)).toFixed(2)}s" x="${Array(rows).fill(x).join(' ')}" y="${Array.from({ length: rows }, (_, r) => (mark.top + (r + 0.9) * rowH).toFixed(1)).join(' ')}"`,
  }
})
const drops = columns.map(({ chars, shade, attrs }) => {
  const runs = []
  chars.forEach((ch, r) => {
    const o = shade(r)
    if (runs.at(-1)?.o === o) runs.at(-1).text += ch
    else runs.push({ o, text: ch })
  })
  return `<text ${attrs}>${runs.map((run) => `<tspan fill-opacity="${run.o}">${esc(run.text)}</tspan>`).join('')}</text>`
}).join('')
// The same rain at full brightness, shown only along the edge of each letter.
const edge = columns.map(({ chars, attrs }) => `<text ${attrs}>${esc(chars.join(''))}</text>`).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="ztxv. ${esc(role)}. ${esc(tagline)}">
<style>
  ${textFont}
  ${baseCss}
  .type{transform:scaleX(1);transform-origin:${codeX}px 0;animation-name:type;animation-fill-mode:backwards}
  @keyframes type{from{transform:scaleX(0)}}
  .cursor{transform:${rest};animation:cursor ${total.toFixed(2)}s backwards}
  .caret{animation:blink 1.1s ${total.toFixed(2)}s infinite steps(1)}
  .pupil{animation:watch ${total.toFixed(2)}s .0s ease-out backwards}
  .rain{animation:rain linear infinite;animation-timing-function:steps(${LOOP})}
  @keyframes rain{from{transform:translateY(${(-LOOP * rowH).toFixed(1)}px)}to{transform:translateY(0)}}
  .lids{transform-origin:${eye.x}px ${eye.y}px;animation:lids 7s ${(total + 1).toFixed(2)}s infinite}
  @keyframes cursor{0%{transform:translate(0,0);animation-timing-function:step-end}${cursorFrames.join('')}100%{transform:${rest}}}
  @keyframes watch{${pupilFrames.join('')}100%{transform:translate(0,0)}}
  @keyframes blink{50%,100%{opacity:0}}
  @keyframes lids{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.06)}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${backdrop(W, H, 16)}
<defs>
  <clipPath id="word"><path d="${wordmark}"/></clipPath>
  <filter id="soft" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <mask id="rim" maskUnits="userSpaceOnUse" x="-10" y="${mark.top - 10}" width="${mark.w + 20}" height="${24 - mark.top}"><path d="${wordmark}" fill="none" stroke="#fff" stroke-width="7" filter="url(#soft)"/></mask>
  <clipPath id="iris"><path d="${almond}"/></clipPath>
  ${lines.filter((l) => l.n).map((l) => `<clipPath id="l${l.i}"><rect class="type" style="animation-duration:${l.dur.toFixed(2)}s;animation-delay:${l.at.toFixed(2)}s;animation-timing-function:steps(${l.n})" x="${codeX}" y="${codeY + l.i * lead - 18}" width="${(l.n * cw + 1).toFixed(1)}" height="${lead}"/></clipPath>`).join('\n  ')}
</defs>

<text x="74" y="120" font-size="21" fill="${ink.muted}">~ $ <tspan fill="${ink.text}">whoami</tspan></text>
<g transform="translate(${mark.x} ${mark.y})" clip-path="url(#word)" fill="${ink.white}" font-size="9" font-weight="700" text-anchor="middle">
  <path d="${wordmark}" fill-opacity=".07"/>
  <g>${drops}</g>
  <g mask="url(#rim)"><path d="${wordmark}" fill-opacity=".22"/>${edge}</g>
</g>
<text x="74" y="338" font-size="25" fill="${ink.text}">${esc(role)}</text>
<text x="74" y="374" font-size="17" fill="${ink.muted}">${esc(tagline)}</text>

<path d="${ticks}" stroke="#59616c" stroke-width="1.5"/>
<g class="lids">
  <path d="${almond}" fill="#050608" stroke="${ink.white}" stroke-width="3.5" stroke-linejoin="round"/>
  <g clip-path="url(#iris)"><g class="pupil"><circle cx="${eye.x}" cy="${eye.y}" r="15" fill="${ink.white}"/><circle cx="${eye.x + 5}" cy="${eye.y - 5}" r="4" fill="#050608"/></g></g>
</g>

<rect x="${win.x + 8}" y="${win.y + 8}" width="${win.w}" height="${win.h}" rx="14" fill="#1d2127"/>
<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14" fill="${ink.panel}" stroke="#444c56" stroke-width="1.5"/>
<g fill="#59616c"><circle cx="${win.x + 28}" cy="${win.y + 26}" r="6"/><circle cx="${win.x + 48}" cy="${win.y + 26}" r="6"/><circle cx="${win.x + 68}" cy="${win.y + 26}" r="6"/></g>
<text x="${win.x + 90}" y="${win.y + 31}" font-size="15" fill="${ink.muted}">${fileName}</text>
${lines.filter((l) => l.n).map((l) => `<g clip-path="url(#l${l.i})"><text x="${codeX}" y="${codeY + l.i * lead}" font-size="${size}" fill="#aeb6bf">${markup(code[l.i])}</text></g>`).join('\n')}
<g class="cursor"><rect class="caret" x="${codeX + 3}" y="${codeY - 14}" width="9" height="18" fill="${ink.white}"/></g>
</svg>
`

writeFileSync(new URL('../assets/header.svg', import.meta.url), svg)
