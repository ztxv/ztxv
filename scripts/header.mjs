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
const wordmark = 'M0 -98.5H80.1V-66.1L11.4 -19.2V-17.4H80.1V0H0V-32.5L68.7 -79.4V-81.1H0ZM147.7 -124.2V-98.5H195.9V-81.1H147.7V-33Q147.7 -24.1 151.8 -19.5Q155.9 -14.8 163.9 -14.8Q171.6 -14.8 176.2 -19.8Q180.7 -24.7 182.8 -34.7H199.4Q198.4 -16.7 189 -7Q179.6 2.7 163.2 2.7Q146.8 2.7 138 -6.7Q129.1 -16 129.1 -33V-81.1H105.4V-98.5H129.1V-124.2ZM219.4 0 250.9 -46.8 217.4 -98.5H239.6L263.9 -61L265.7 -56.2H267.4L269.2 -61L294.7 -98.5H315.3L281.6 -48.5L313.3 0H290.9L268.5 -33.9L266.7 -38.7H265L263.2 -33.9L240.5 0ZM329.3 -98.5H349.4L379.3 -16H381.1L410.8 -98.5H429.8L394 0H365.1Z'
const mark = { x: 74, y: 280, top: -124.2 }

// Where a character fits fully inside the letters, so none get cut at an edge.
const cells = [
  '                      ##',
  '                      ##',
  '                      ##',
  '#############     ##############     ###         ##     ##           ##',
  '           ##         ###             ###       ##      ###         ##',
  '           ##         ##               ###     ##        ##        ###',
  '         ###          ##                ###   ##         ###       ##',
  '       ###            ##                 ### ##           ##      ###',
  '     ###              ##                  #####           ###     ##',
  '  ####                ##                  ## ##            ##    ###',
  '####                  ##       ##       ###   ##           ###   ##',
  '##                    ###     ##       ###     ##           ### ###',
  '#############          #### ####      ###       ##           #####',
  '                         ####',
  '',
]
const cellW = 6
const cellH = 9

// The characters stay put. A dark wave falls through them, at a few different
// speeds and offsets so neighbouring columns never move together.
let seed = 11
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const glyphs = '0123456789abcdefxzvt<>{}[]()$#*+=/|:;%&!?'
const WAVES = 14
const waves = Array.from({ length: WAVES }, (_, i) => {
  const length = 120 + rand() * 90
  const offset = rand() * length
  return `<linearGradient id="w${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${length.toFixed(0)}" spreadMethod="repeat"><stop offset="0" stop-color="#07090b" stop-opacity=".06"/><stop offset=".85" stop-color="#07090b" stop-opacity=".62"/><stop offset="1" stop-color="#07090b" stop-opacity=".06"/><animateTransform attributeName="gradientTransform" type="translate" from="0 ${offset.toFixed(0)}" to="0 ${(offset + length).toFixed(0)}" dur="${(3.5 + rand() * 3).toFixed(1)}s" repeatCount="indefinite"/></linearGradient>`
}).join('\n  ')
const columns = Math.max(...cells.map((r) => r.length))
const rain = Array.from({ length: columns }, (_, c) => {
  const rows = cells.flatMap((r, i) => (r[c] === '#' ? [i] : []))
  if (!rows.length) return ''
  const x = (mark.x + (c + 0.5) * cellW).toFixed(0)
  const at = (r) => (mark.y + mark.top + (r + 0.84) * cellH).toFixed(1)
  const chars = rows.map(() => glyphs[Math.floor(rand() * glyphs.length)]).join('')
  return `<text fill="url(#w${Math.floor(rand() * WAVES)})" x="${rows.map(() => x).join(' ')}" y="${rows.map(at).join(' ')}">${esc(chars)}</text>`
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
  @keyframes cursor{0%{transform:translate(0,0);animation-timing-function:step-end}${cursorFrames.join('')}100%{transform:${rest}}}
  @keyframes watch{${pupilFrames.join('')}100%{transform:translate(0,0)}}
  @keyframes blink{50%,100%{opacity:0}}
  @keyframes lids{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.06)}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}.rain text{fill:#07090b;fill-opacity:.3}}
</style>
${backdrop(W, H, 16)}
<defs>
  <linearGradient id="frost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink.white}" stop-opacity=".92"/><stop offset="1" stop-color="${ink.white}" stop-opacity=".42"/></linearGradient>
  ${waves}
  <clipPath id="iris"><path d="${almond}"/></clipPath>
  ${lines.filter((l) => l.n).map((l) => `<clipPath id="l${l.i}"><rect class="type" style="animation-duration:${l.dur.toFixed(2)}s;animation-delay:${l.at.toFixed(2)}s;animation-timing-function:steps(${l.n})" x="${codeX}" y="${codeY + l.i * lead - 18}" width="${(l.n * cw + 1).toFixed(1)}" height="${lead}"/></clipPath>`).join('\n  ')}
</defs>

<text x="74" y="120" font-size="21" fill="${ink.muted}">~ $ <tspan fill="${ink.text}">whoami</tspan></text>
<path d="${wordmark}" transform="translate(${mark.x} ${mark.y})" fill="url(#frost)"/>
<g class="rain" font-size="9" font-weight="700" text-anchor="middle">${rain}</g>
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
