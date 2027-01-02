// Draws assets/stats.svg and assets/languages.svg from live GitHub data.
// .github/workflows/stats.yml runs this daily. By hand:
//   GITHUB_TOKEN=... GITHUB_REPOSITORY_OWNER=ztxv node scripts/stats.mjs
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { backdrop, baseCss, CHAR, esc, ink, textFont } from './theme.mjs'

const W = 560
const H = 290

const card = (label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<style>${textFont}${baseCss}</style>
${backdrop(W, H, 12)}
${body}
</svg>
`
const heading = (s) => `<text x="30" y="46" font-size="20" font-weight="700" fill="${ink.white}">${esc(s)}</text>`

// With no data the cards say they are waiting, rather than showing zeros.
export function statsCard(d) {
  const rows = [
    ['contributions', d?.contributions],
    ['commits', d?.commits],
    ['pull requests', d?.pullRequests],
    ['issues', d?.issues],
    ['repos, total', d?.repos],
    ['stars, total', d?.stars],
  ]
  const list = rows
    .map(([name, n], i) => {
      const y = 88 + i * 32
      const value = n == null ? '–' : n.toLocaleString('en-US')
      return `<text x="30" y="${y}" font-size="17" fill="${ink.text}">${name}</text><text x="268" y="${y}" font-size="17" font-weight="700" text-anchor="end" fill="${ink.white}">${value}</text>`
    })
    .join('\n')

  const cx = 420
  const cy = 140
  const weeks = d?.weeks ?? Array(52).fill(0)
  const max = Math.max(...weeks, 1)
  const ring = weeks
    .map((n, i) => {
      const a = ((i + 0.5) / weeks.length) * Math.PI * 2 - Math.PI / 2
      const at = (r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`
      return `<path d="M${at(62)}L${at(65 + (n / max) * 31)}" stroke="${n ? ink.white : '#59616c'}"/>`
    })
    .join('')
  const mark = `<g stroke-width="3" stroke-linecap="round">${ring}</g>
<path d="M${cx - 38} ${cy}Q${cx} ${cy - 38} ${cx + 38} ${cy}Q${cx} ${cy + 38} ${cx - 38} ${cy}Z" fill="#050608" stroke="${ink.white}" stroke-width="3" stroke-linejoin="round"/>
<circle cx="${cx}" cy="${cy}" r="11" fill="${ink.white}"/><circle cx="${cx + 4}" cy="${cy - 4}" r="3" fill="#050608"/>
<text x="${cx}" y="262" font-size="13" text-anchor="middle" fill="${ink.muted}">${d ? 'one tick per week, clockwise' : 'waiting for first sync'}</text>`

  const label = d ? `the past year on github: ${rows.map(([k, v]) => `${v} ${k}`).join(', ')}` : 'github stats, waiting for first sync'
  return card(label, heading('the past year') + list + mark)
}

export function languagesCard(languages) {
  const title = heading('most used languages')
  if (!languages?.length) {
    return card('most used languages, waiting for first sync', `${title}<text x="30" y="88" font-size="17" fill="${ink.muted}">waiting for first sync</text>`)
  }
  const total = languages.reduce((sum, l) => sum + l.size, 0)
  // Anything under half a percent is noise, not a language you use.
  const top = languages
    .map((l) => ({ name: l.name, share: l.size / total }))
    .filter((l) => l.share >= 0.005)
    .slice(0, 6)
  const x = 190
  const full = 270
  const scale = full / top[0].share
  const rows = top
    .map(({ name, share }, i) => {
      const y = 88 + i * 32
      const room = Math.floor((x - 42) / (17 * CHAR))
      const short = name.length > room ? `${name.slice(0, room - 1)}.` : name
      return `<text x="30" y="${y}" font-size="17" fill="${ink.text}">${esc(short.toLowerCase())}</text>
<rect x="${x}" y="${y - 10}" width="${Math.max(3, share * scale).toFixed(1)}" height="8" rx="3" fill="${ink.white}"/>
<text x="530" y="${y}" font-size="16" font-weight="700" text-anchor="end" fill="${ink.white}">${(share * 100).toFixed(1)}%</text>`
    })
    .join('\n')
  return card(`most used languages: ${top.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(', ')}`, title + rows)
}

// Turns the GraphQL user object into the numbers the cards show.
export function summarize(user) {
  const c = user.contributionsCollection
  const sizes = new Map()
  for (const repo of user.repositories.nodes)
    for (const { size, node } of repo.languages.edges) sizes.set(node.name, (sizes.get(node.name) ?? 0) + size)
  return {
    contributions: c.contributionCalendar.totalContributions,
    commits: c.totalCommitContributions,
    pullRequests: c.totalPullRequestContributions,
    issues: c.totalIssueContributions,
    repos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
    weeks: c.contributionCalendar.weeks
      .slice(-52)
      .map((w) => w.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0)),
    languages: [...sizes].map(([name, size]) => ({ name, size })).sort((a, b) => b.size - a.size),
  }
}

const query = `query($login:String!){user(login:$login){
  contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions
    contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){
    totalCount nodes{stargazerCount languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
}}`

async function main() {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: process.env.GITHUB_REPOSITORY_OWNER } }),
  })
  const body = await res.json()
  if (!res.ok || body.errors || !body.data?.user) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(body.errors ?? body)}`)
  const data = summarize(body.data.user)
  writeFileSync(new URL('../assets/stats.svg', import.meta.url), statsCard(data))
  writeFileSync(new URL('../assets/languages.svg', import.meta.url), languagesCard(data.languages))
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
