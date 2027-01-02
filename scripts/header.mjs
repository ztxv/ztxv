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

// "ztxv" as outlines (Martian Mono, widest and heaviest cut), baseline at 0.
const wordmark = 'M19.5 -115.3H120V-62.5L47.2 -32.7V-29H120V0H19.5V-52.8L92.3 -82.6V-86.3H19.5ZM200.3 -145.1V-115.3H253.9V-85.6H200.3V-42.8Q200.3 -34.6 203.4 -30.3Q206.5 -26 212.6 -26Q219.1 -26 222.8 -30.7Q226.5 -35.3 229 -46.5H258.7Q257.4 -22.3 245.3 -9.3Q233.2 3.7 212.2 3.7Q190.5 3.7 178.7 -8.4Q166.8 -20.5 166.8 -42.8V-85.6H144.5V-115.3H166.8V-145.1ZM273.4 0 304.3 -55.4 271.2 -115.3H307.3L328.7 -76.6L330.9 -70.3H334.6L336.8 -76.6L358.6 -115.3H392.8L359.7 -56.7L390.6 0H353.8L335.2 -34.2L333.1 -40.5H329.4L327.4 -34.2L308.4 0ZM400.8 -115.3H434.7L462.2 -21.2H466.1L493.6 -115.3H525.5L491.2 0H435.1Z'
const mark = { x: 56, y: 304 }

// Code rain. Each column repeats every LOOP rows, so the fall never jumps.
// A seeded random keeps the file identical between runs.
const LOOP = 26
const rowH = 13
const colW = 9
let seed = 7
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const glyphs = '0123456789abcdefxzvt<>{}[]()$#*+=/|:;%&!?'
const rows = Math.ceil(330 / rowH)
const rain = Array.from({ length: 61 }, (_, c) => {
  const x = 52 + c * colW
  const head = Math.floor(rand() * LOOP)
  const chars = Array.from({ length: LOOP }, () => glyphs[Math.floor(rand() * glyphs.length)])
  // Brightest at the head of the drop, fading up the trail behind it.
  const shade = (r) => [1, 0.8, 0.55, 0.35, 0.2][Math.min(4, Math.floor(((head - r + LOOP) % LOOP) / 4))]
  let out = ''
  for (let r = 0, prev; r < LOOP + rows; r++) {
    const o = shade(r % LOOP)
    if (o !== prev) out += `${r ? '</tspan>' : ''}<tspan fill-opacity="${o}">`
    out += esc(chars[r % LOOP])
    prev = o
  }
  const n = LOOP + rows
  const xs = Array(n).fill(x).join(' ')
  const ys = Array.from({ length: n }, (_, r) => (r + 1) * rowH).join(' ')
  const dur = (LOOP * (0.07 + rand() * 0.09)).toFixed(2)
  return `<text class="rain" style="animation-duration:${dur}s;animation-timing-function:steps(${LOOP})" x="${xs}" y="${ys}" font-size="13" font-weight="700">${out}</tspan></text>`
}).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="ztxv. ${esc(role)}. ${esc(tagline)}">
<style>
  ${textFont}
  ${baseCss}
  .type{transform:scaleX(1);transform-origin:${codeX}px 0;animation-name:type;animation-fill-mode:backwards}
  @keyframes type{from{transform:scaleX(0)}}
  .cursor{transform:${rest};animation:cursor ${total.toFixed(2)}s backwards}
  .caret{animation:blink 1.1s ${total.toFixed(2)}s infinite steps(1)}
  .pupil{animation:watch ${total.toFixed(2)}s .0s ease-out backwards}
  .lids{transform-origin:${eye.x}px ${eye.y}px;animation:lids 7s ${(total + 1).toFixed(2)}s infinite}
  .rain{animation:rain linear infinite}
  @keyframes rain{from{transform:translateY(-${LOOP * rowH}px)}to{transform:translateY(0)}}
  @keyframes cursor{0%{transform:translate(0,0);animation-timing-function:step-end}${cursorFrames.join('')}100%{transform:${rest}}}
  @keyframes watch{${pupilFrames.join('')}100%{transform:translate(0,0)}}
  @keyframes blink{50%,100%{opacity:0}}
  @keyframes lids{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.06)}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${backdrop(W, H, 16)}
<defs>
  <filter id="glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="7" result="b"/><feComponentTransfer in="b" result="s"><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <clipPath id="word"><path d="${wordmark}" transform="translate(${mark.x} ${mark.y})"/></clipPath>
  <linearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset=".72" stop-color="#000"/></linearGradient>
  <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="1" y="1" width="${win.x - 20}" height="${H - 2}" fill="url(#fadeY)"/></mask>
  <clipPath id="iris"><path d="${almond}"/></clipPath>
  ${lines.filter((l) => l.n).map((l) => `<clipPath id="l${l.i}"><rect class="type" style="animation-duration:${l.dur.toFixed(2)}s;animation-delay:${l.at.toFixed(2)}s;animation-timing-function:steps(${l.n})" x="${codeX}" y="${codeY + l.i * lead - 18}" width="${(l.n * cw + 1).toFixed(1)}" height="${lead}"/></clipPath>`).join('\n  ')}
</defs>

<text x="74" y="112" font-size="21" fill="${ink.muted}">~ $ <tspan fill="${ink.text}">whoami</tspan></text>
<g fill="${ink.white}" opacity=".14" mask="url(#fade)">${rain}</g>
<path d="${wordmark}" transform="translate(${mark.x} ${mark.y})" fill="#22272e"/>
<g clip-path="url(#word)"><g fill="${ink.white}">${rain}</g></g>
<path d="${wordmark}" transform="translate(${mark.x} ${mark.y})" fill="none" stroke="${ink.white}" stroke-width="2.5" filter="url(#glow)"/>
<text x="74" y="364" font-size="25" fill="${ink.text}">${esc(role)}</text>
<text x="74" y="400" font-size="17" fill="${ink.muted}">${esc(tagline)}</text>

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
