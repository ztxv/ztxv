// Shared look for every generated SVG: palette, fonts, and the card frame.
import { readFileSync } from 'node:fs'

const font = (name) =>
  readFileSync(new URL(`./fonts/${name}.woff2`, import.meta.url)).toString('base64')

export const ink = {
  white: '#f2f2f2',
  text: '#d0d7de',
  muted: '#8b949e',
  line: '#30363d',
  panel: '#0d0f13',
}

// SVGs inside an <img> can't load web fonts, so they travel inline.
const face = (family, file, weight) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${font(file)}) format("woff2")}`

export const textFont = face('ztxv text', 'text', '400 700')
export const displayFont = face('ztxv display', 'display', '800')

export const baseCss = `
  text{font-family:"ztxv text",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}
  .display{font-family:"ztxv display",ui-monospace,Menlo,Consolas,monospace;font-weight:800}
`

// Width of one character in the text font, as a fraction of its size.
export const CHAR = 0.6

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const backdrop = (w, h, r) => `
  <defs>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity=".025"/></pattern>
    <radialGradient id="vignette" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#1a1d23"/><stop offset="1" stop-color="#050608"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" rx="${r}" fill="url(#vignette)"/>
  <rect width="${w}" height="${h}" rx="${r}" fill="url(#scan)"/>
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="none" stroke="${ink.line}"/>`
