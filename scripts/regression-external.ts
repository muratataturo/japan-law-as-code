import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { prompts } from './external-set.ts'
import { groupName, sections, type Attempt } from '../checks/external/report.ts'
import {
  afterCommit,
  joinReadings,
  regressionReport,
  type Advice,
  type Reading,
} from '../checks/external/regression.ts'
import { digest } from '../checks/external/sampling.ts'
import initial from '../checks/external/report.json' with { type: 'json' }

type Runtime = {
  observe: typeof import('../checks/external/score.ts').observe
  splitRequests: typeof import('../src/consult/plan/requests.ts').splitRequests
  guideLinks: typeof import('../src/consult/guides.ts').guideLinks
  guidesFor: typeof import('../src/consult/guides.ts').guidesFor
  articleIntent: typeof import('../src/consult/articles.ts').articleIntent
}
async function load(dir: string): Promise<Runtime> {
  const uri = (file: string) => pathToFileURL(resolve(dir, file)).href
  const { observe } = await import(uri('checks/external/score.ts'))
  const { splitRequests } = await import(uri('src/consult/plan/requests.ts'))
  const { guidesFor, guideLinks } = await import(uri('src/consult/guides.ts'))
  const { articleIntent } = await import(uri('src/consult/articles.ts'))
  return { observe, splitRequests, guidesFor, guideLinks, articleIntent }
}
const args = process.argv.slice(2)
const mode = args[0] ?? '--current'
assert.ok(
  args.length <= 1 && ['--record', '--replay', '--current'].includes(mode),
  '--current、--replay、--record のいずれかを指定してください。',
)
const folder = 'checks/external/'
const raw = readFileSync(folder + 'observed.jsonl', 'utf8')
assert.equal(digest(raw), initial.sha256)
const samples: Attempt[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const data = prompts()
assert.equal(data.length, samples.length)
mkdirSync('.local', { recursive: true })
const dir = mode === '--current' ? undefined : mkdtempSync('.local/after-')
try {
  if (dir) {
    // Only the known, reviewed commit. Do not execute refs from the user.
    const tar = resolve(dir, 'frozen.tar')
    execFileSync('git', ['archive', '--format=tar', '-o', tar, afterCommit, 'src', 'data', 'checks'])
    execFileSync('tar', ['-xf', tar, '-C', dir])
  }
  const { observe, splitRequests, guidesFor, guideLinks, articleIntent } = await load(dir ?? '.')
  const advice: Record<string, Advice> = {}
  const readings: Reading[] = data.map(({ id, section, expected, question }, i) => {
    const first = samples[i]
    assert.equal(first.id, id)
    assert.equal(first.section, section)
    assert.deepEqual(first.expected, expected)
    const observed = observe(question)
    const routes = splitRequests(question).map((part) => {
      const article = !!articleIntent(part)?.lookup
      const guides = article
        ? []
        : guidesFor(part).map((g) => {
            const { title, answer, limit, refs } = g
            advice[g.id] = {
              title,
              answer,
              limit,
              refs,
              sources: g.sources.map((k) => {
                const s = guideLinks[k]
                return { title: s.title, url: s.url, ...('locator' in s ? { locator: s.locator } : {}) }
              }),
            }
            return g.id
          })
      return { article, guides }
    })
    return { id, observed, routes }
  })
  const rows = joinReadings(samples, readings)
  const lines = readings.map((r) => JSON.stringify(r) + '\n').join('')
  const report = regressionReport(rows, initial.sha256, digest(lines), advice)
  const json = JSON.stringify(report, null, 2) + '\n'
  const file = folder + 'after.jsonl',
    stats = folder + 'after.json'
  console.log(dir ? '再測定版 ' + afterCommit : '作業中のコード。初回の期待値と比較します。')
  for (const k of sections) {
    const { after, parts, outside } = report.scores[k]
    const show = (v: { n: number; total: number }) => (v.total ? v.n + '/' + v.total : '該当なし')
    const results = [groupName[k], after.size + '問', '対象内一致 ' + show(after.inScopeExact)]
    if (outside.total)
      results.push(
        '誤開始 ' + show(after.outOfScopeOpened),
        '対象外の案内 ' + outside.guide,
        '条文 ' + outside.article,
        'どちらもなし ' + outside.neither,
      )
    if (parts.total) results.push('別件の割当一致 ' + show(parts))
    console.log(results.join('　'))
  }
  if (mode === '--record') {
    writeFileSync(file, lines)
    writeFileSync(stats, json)
  } else if (mode === '--replay') {
    assert.equal(digest(readFileSync(file)), digest(lines), '固定版の個別記録が一致しません。')
    assert.equal(digest(readFileSync(stats)), digest(json), '固定版の集計が一致しません。')
    console.log('固定版の再測定結果と一致しました。')
  } else {
    // A changed result needs review. A newly supported topic may invalidate
    // an older eligibility label, so never silently grant it a new label.
    const saved: Reading[] = readFileSync(file, 'utf8')
      .trimEnd()
      .split('\n')
      .map((line) => JSON.parse(line))
    const pairs = joinReadings(samples, saved)
    const recorded = JSON.parse(readFileSync(stats, 'utf8'))
    assert.equal(recorded.sha256, digest(readFileSync(file)))
    const changed = rows.filter((x, i) => JSON.stringify(x.reading) !== JSON.stringify(pairs[i].reading))
    const failed = rows.filter((x) => !x.row.exact || (x.parts && !x.partsExact))
    if (changed.length)
      console.log(
        '再測定版との経路差 ' +
          changed.length +
          '問。先頭20件　' +
          changed
            .slice(0, 20)
            .map((x) => x.sample.id)
            .join('、'),
      )
    console.log('固定した初回ラベルとの不一致 ' + failed.length + '件')
    for (const { sample, row, parts, partsExact } of failed.slice(0, 40)) {
      console.error(
        sample.section + '/' + sample.id,
        '期待',
        sample.expected,
        '選択',
        row.selected,
        parts && !partsExact ? '別件の割当が不一致' : '',
      )
    }
    if (failed.length) process.exitCode = 1
  }
  console.log('記録のSHA-256　' + report.sha256)
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true })
}
